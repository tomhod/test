import { Hono } from "hono";
import prisma from "../utils/prisma.js";

const cameras = new Hono();

cameras.get("/", async (c) => {
  const list = await prisma.camera.findMany();
  return c.json(list);
});

cameras.post("/", async (c) => {
  const body = await c.req.json();
  const camera = await prisma.camera.create({ data: body });
  return c.json(camera);
});

cameras.put("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const camera = await prisma.camera.update({ where: { id }, data: body });
  return c.json(camera);
});

cameras.delete("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  await prisma.camera.delete({ where: { id } });
  return c.json({ success: true });
});

export default cameras;
