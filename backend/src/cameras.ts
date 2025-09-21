import { Hono } from "hono";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const app = new Hono();

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

// Middleware to check JWT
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

// CRUD Cameras
app.post("/", async (c) => {
  const { name, rtspUrl, location, fps } = await c.req.json();
  const camera = await prisma.camera.create({
    data: {
      name,
      rtspUrl,
      location,
      fps,
      ownerId: c.get("userId"),
    },
  });
  return c.json(camera);
});

app.get("/", async (c) => {
  const userId = c.get("userId");
  const cameras = await prisma.camera.findMany({ where: { ownerId: userId } });
  return c.json(cameras);
});

app.post("/:id/start", async (c) => {
  const id = Number(c.req.param("id"));
  // Normally call Worker API to start processing
  return c.json({ message: `Camera ${id} started.` });
});

app.post("/:id/stop", async (c) => {
  const id = Number(c.req.param("id"));
  return c.json({ message: `Camera ${id} stopped.` });
});

export default app;
