import { Router } from "express";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";
import { checkAuth } from "../middleware/checkAuth.js";

const auth = Router();
const verificationTokenLifetimeMs = 24 * 60 * 60 * 1000;

async function sendVerificationEmail(email, token) {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL, FRONTEND_URL } = process.env;

  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL || !FRONTEND_URL) {
    throw new Error(
      "RESEND_API_KEY, RESEND_FROM_EMAIL, and FRONTEND_URL must be configured",
    );
  }

  const from = RESEND_FROM_EMAIL.replace(/^(['"])(.*)\1$/, "$2");
  const verificationUrl = new URL("/verify", FRONTEND_URL);
  if (!["http:", "https:"].includes(verificationUrl.protocol)) {
    throw new Error("FRONTEND_URL must use HTTP or HTTPS");
  }
  verificationUrl.searchParams.set("token", token);
  const escapedVerificationUrl = verificationUrl
    .toString()
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Verify your email address",
      html: `<p>Confirm your email address:</p><p><a href="${escapedVerificationUrl}">Verify email</a></p><p>This link expires in 24 hours.</p>`,
      text: `Verify your email address by visiting: ${verificationUrl.toString()}\n\nThis link expires in 24 hours.`,
    }),
  });

  if (!response.ok) {
    const details = await response.json();
    const message =
      typeof details.message === "string"
        ? details.message
        : JSON.stringify(details);
    throw new Error(`Resend email request failed (${response.status}): ${message}`);
  }
}

auth.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name || !email || !password) {
    return res.status(400).json({
      error: "Name, email, and password are required",
    });
  }

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Name is requried" });
  }

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }

  if (typeof password !== "string" || password.length < 1) {
    return res.status(400).json({
      error: "Password must not be empty",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const verificationToken = randomBytes(32).toString("hex");
    const verificationTokenHash = createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        verificationToken: verificationTokenHash,
        verificationTokenExpiresAt: new Date(
          Date.now() + verificationTokenLifetimeMs,
        ),
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
      },
    });

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    let emailError;
    try {
      await sendVerificationEmail(user.email, verificationToken);
    } catch (error) {
      console.error("Could not send verification email:", error);
      emailError =
        error instanceof Error ? error.message : "Could not send verification email";
    }

    return res.status(201).json({
      message: "Account created",
      user,
      token,
      ...(emailError ? { emailError } : {}),
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        error: "An account with this email already exists",
      });
    }

    console.error(error);
    return res.status(500).json({ error: "Could not create account" });
  }
});

auth.post("/verify", async (req, res) => {
  const { token } = req.body ?? {};

  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) {
    return res
      .status(400)
      .json({ error: "A valid verification token is required" });
  }

  try {
    const verificationTokenHash = createHash("sha256")
      .update(token)
      .digest("hex");
    const result = await prisma.user.updateMany({
      where: {
        verificationToken: verificationTokenHash,
        verificationTokenExpiresAt: { gt: new Date() },
        status: "unverified",
      },
      data: {
        status: "verified",
        verificationToken: null,
        verificationTokenExpiresAt: null,
      },
    });

    if (result.count === 0) {
      return res.status(400).json({
        error: "This verification link is invalid, expired, or already used",
      });
    }

    return res.json({ message: "Email verified successfully" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not verify email" });
  }
});

auth.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({
      error: "Email and password are required",
    });
  }

  if (
    typeof email !== "string" ||
    email.trim() === "" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }

  if (typeof password !== "string" || password.length < 1) {
    return res.status(400).json({
      error: "Password must not be empty",
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.isBlocked === true) {
      return res
        .status(403)
        .json({ error: "User with blocked status cannot access home page" });
    }

    const loggedInUser = await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return res.status(200).json({
      message: "Sign in",
      user: loggedInUser,
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not sign in" });
  }
});

auth.get("/me", checkAuth, async (req, res) => {
  res.json({ user: req.user });
});

export default auth;
