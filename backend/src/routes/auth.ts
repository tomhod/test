import { Hono } from "hono";
import prisma from "../utils/prisma.js";
import argon2 from "argon2";
import { generateToken } from "../utils/auth.js";

const auth = new Hono();

auth.post("/login", async (c) => {
  const { username, password } = await c.req.json();

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return c.json({ error: "User not found" }, 404);

  const valid = await argon2.verify(user.password, password);
  if (!valid) return c.json({ error: "Invalid credentials" }, 401);

  const token = generateToken({ id: user.id, username: user.username });
  return c.json({ token });
});

auth.post("/register", async (c) => {
  const { username, password } = await c.req.json();

  const hashed = await argon2.hash(password);
  const user = await prisma.user.create({
    data: { username, password: hashed },
  });

  return c.json(user);
});

export default auth;
