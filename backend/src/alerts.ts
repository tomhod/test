import { Hono } from "hono";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const app = new Hono();

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// Auth middleware
app.use("*", async (c, next) => {
  const auth = c.req.header("Authorization");
  if (!auth) return c.json({ error: "Unauthorized" }, 401);

  try {
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    c.set("userId", decoded.userId);
    await next();
  } catch {
    return c.json({ error: "Invalid token" }, 401);
  }
});

// Create alert (worker posts here)
app.post("/", async (c) => {
  const { cameraId, message, snapshot } = await c.req.json();
  const alert = await prisma.alert.create({
    data: { cameraId, message, snapshot },
  });
  return c.json(alert);
});

// List alerts
app.get("/", async (c) => {
  const alerts = await prisma.alert.findMany({ orderBy: { createdAt: "desc" }, take: 20 });
  return c.json(alerts);
});

export default app;
