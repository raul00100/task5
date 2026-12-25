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

users.delete("/delete", checkAuth, async (req, res) => {
  const { ids } = req.body ?? {};

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((id) => typeof id === "string")
  ) {
    return res
      .status(400)
      .json({ error: "Select at least one user to delete" });
  }

  try {
    await prisma.user.deleteMany({
      where: { id: { in: ids } },
    });
    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not delete user(s)" });
  }
});

users.delete("/unverified", checkAuth, async (req, res) => {
  try {
    await prisma.user.deleteMany({
      where: { status: "unverified" },
    });
    res.json({
      currentUserDeleted: req.user.status === "unverified",
    });
    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Could not delete unverified user(s)" });
  }
});

export default users;
