import { Hono } from "hono";
import { serve } from "@hono/node-server";
import auth from "./routes/auth";
import cameras from "./routes/cameras";
import alerts from "./routes/alerts";
import { cors } from "hono/cors";

const app = new Hono();

app.use("*", cors()); // enable CORS
app.route("/auth", auth);
app.route("/cameras", cameras);
app.route("/alerts", alerts);

serve(app, (info) => {
  console.log(`🚀 Backend running on http://localhost:${info.port}`);
});
