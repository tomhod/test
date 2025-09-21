import { Server } from "ws";

let wss: Server;

export function initWSS(server: any) {
  wss = new Server({ server });
  wss.on("connection", (ws) => {
    console.log("Client connected");
  });
}

export function broadcastAlert(alert: any) {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(alert));
    }
  });
}
