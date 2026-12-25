import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";

const auth = Router();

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

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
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

    return res.status(201).json({ message: "Account created", user, token });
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

    const passwordMatches =
      user && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return res.status(401).json({ error: "Invalide email or password" });
    }

    const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    return res.status(200).json({
      message: "Sign in",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        status: user.status,
      },
      token,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not sign in" });
  }
});

async function checkAuth(req, res, next) {
  const [structure, token] = (req.get("authorization") ?? "").split(/\s+/);

  if (structure?.toLowerCase() !== "bearer" || !token) {
    return res.status(401).json({ error: "Authetnication required" });
  }

  let payload;

  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    return res.status(401).json({ error: "Invalid token" });
  }

  req.userId = payload.sub;

  next();
}

auth.get("/me", checkAuth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: "User no longer exists" });
    }

    if (user.status === "blocked") {
      return res
        .status(403)
        .json({ error: "User with blocked status cannot access home page" });
    }

    return res.json({ user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not load user" });
  }
});

export default auth;
