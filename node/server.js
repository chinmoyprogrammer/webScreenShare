const fs = require("fs");
const path = require("path");
const express = require("express");
const WebSocket = require("ws");

const app = express();
const certDir = path.join(__dirname, "certs");
const keyPath = path.join(certDir, "key.pem");
const certPath = path.join(certDir, "cert.pem");

let server;

// Choose HTTPS if certs exist, otherwise HTTP
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  const https = require("https");
  const key = fs.readFileSync(keyPath);
  const cert = fs.readFileSync(certPath);
  server = https.createServer({ key, cert }, app);
  console.log("✅ HTTPS enabled");
} else {
  const http = require("http");
  server = http.createServer(app);
  console.log("⚠️ No certs found — running over HTTP");
}

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// WebSocket server for signaling
const wss = new WebSocket.Server({ server });

const users = new Map();

function send(ws, obj) {
  try {
    ws.send(JSON.stringify(obj));
  } catch (err) {
    console.error("send error:", err);
  }
}

wss.on("connection", (ws) => {
  ws.on("message", (msg) => {
    let data;
    try {
      data = JSON.parse(msg);
    } catch (err) {
      return;
    }

    const { type, to } = data;
    if (type === "register") {
      users.set(data.username, ws);
      ws.username = data.username;
      return send(ws, { type: "registered", username: data.username });
    }

    if (!to || !users.has(to)) {
      return send(ws, { type: "user-offline", to });
    }

    const target = users.get(to);
    data.from = ws.username;
    send(target, data);
  });

  ws.on("close", () => {
    if (ws.username) users.delete(ws.username);
  });
});

// ✅ Here’s where you define the port
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`✅ Server running on ${fs.existsSync(keyPath) ? "https" : "http"}://localhost:${PORT}`);
});
