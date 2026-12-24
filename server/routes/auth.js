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

export default auth;
