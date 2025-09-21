import { Hono } from "hono";
import prisma from "../utils/prisma.js";

const alerts = new Hono();

alerts.get("/", async (c) => {
  const { cameraId } = c.req.query();
  const where = cameraId ? { cameraId: Number(cameraId) } : {};
  const list = await prisma.alert.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return c.json(list);
});

export default alerts;
