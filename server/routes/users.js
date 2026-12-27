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
        isBlocked: true,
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

users.delete("/delete/unverified", checkAuth, async (req, res) => {
  try {
    await prisma.user.deleteMany({
      where: { status: "unverified" },
    });
    return res.json({
      currentUserDeleted: req.user.status === "unverified",
    });
  } catch (error) {
    console.error(error);
    return res
      .status(500)
      .json({ error: "Could not delete unverified user(s)" });
  }
});

users.patch("/block", checkAuth, async (req, res) => {
  const { ids } = req.body ?? {};

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((id) => typeof id === "string")
  ) {
    return res.status(400).json({ error: "Select at least one user to block" });
  }

  try {
    await prisma.user.updateMany({
      where: { id: { in: ids } },
      data: { isBlocked: true },
    });

    return res.sendStatus(204);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not block user(s)" });
  }
});

users.patch("/unblock", checkAuth, async (req, res) => {
  const { ids } = req.body ?? {};

  if (
    !Array.isArray(ids) ||
    ids.length === 0 ||
    !ids.every((id) => typeof id === "string")
  ) {
    return res
      .status(400)
      .json({ error: "Select at least one user to unblock" });
  }

  try {
    const result = await prisma.user.updateMany({
      where: { id: { in: ids }, isBlocked: true },
      data: { isBlocked: false },
    });

    return res.json({
      unblockedCount: result.count,
      message:
        result.count === 0
          ? "None of the selected users were blocked."
          : `${result.count} user(s) unblocked.`,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Could not unblock user(s)" });
  }
});

export default users;
