import express from "express";
import auth from "./routes/auth.js";
import users from "./routes/users.js";

const app = express();

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

if (process.env.FRONTEND_URL) {
  allowedOrigins.add(new URL(process.env.FRONTEND_URL).origin);
}

app.use((req, res, next) => {
  const origin = req.get("origin");

  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader(
      "Access-Control-Allow-Methods",
      "GET, POST, DELETE, PATCH, OPTIONS",
    );
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization",
    );
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());
app.use("/api/auth", auth);
app.use("/api/users", users);

app.get("/", (_req, res) => {
  res.send("API is running");
});

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from server");
}

app.listen(3000, () => {
  console.log("API listening at http://localhost:3000");
});
