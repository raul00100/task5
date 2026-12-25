import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { checkAuth } from "../middleware/checkAuth.js";

const users = Router();

users.get("/", checkAuth, async (_, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        lastLoginAt: true,
        createdAt: true,
      },
    });

    res.json({ users });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not load users" });
  }
});

export default users;
