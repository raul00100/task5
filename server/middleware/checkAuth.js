import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

export async function checkAuth(req, res, next) {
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

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      isBlocked: true,
    },
  });

  if (!user) {
    return res.status(401).json({ error: "User no longer exists" });
  }

  if (user.isBlocked === true) {
    return res
      .status(403)
      .json({ error: "User with blocked status cannot access home page" });
  }

  req.user = user;
  req.userId = user.id;
  return next();
}
