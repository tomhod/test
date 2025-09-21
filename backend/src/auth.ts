

import { Hono } from "hono";
import { PrismaClient } from "@prisma/client";
import * as argon2 from "argon2";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();
const app = new Hono();

const JWT_SECRET = process.env.JWT_SECRET || "secret123";

app.post("/register", async (c) => {
  const { username, password } = await c.req.json();
  const hashed = await argon2.hash(password);
  const user = await prisma.user.create({ data: { username, password: hashed } });
  return c.json(user);
});

app.post("/login", async (c) => {
  const { username, password } = await c.req.json();
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await argon2.verify(user.password, password))) {
    return c.json({ error: "Invalid credentials" }, 401);
  }
  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "1h" });
  return c.json({ token });
});

export default app;
