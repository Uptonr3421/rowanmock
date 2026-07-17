import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parsing middleware
  app.use(express.json());

  // SSE clients registry
  let sseClients: { id: number; res: express.Response }[] = [];

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", clientsConnected: sseClients.length });
  });

  // API Route to receive triggers from any local/background daemon
  app.post("/api/daemon/trigger", (req, res) => {
    const payload = req.body;
    console.log("[Daemon Server] Received event trigger:", payload);
    
    // Broadcast event to all connected SSE clients (React apps)
    sseClients.forEach((client) => {
      try {
        client.res.write(`data: ${JSON.stringify(payload)}\n\n`);
      } catch (err) {
        console.error("Error writing to client SSE connection:", err);
      }
    });
    
    res.json({ success: true, clientsConnected: sseClients.length });
  });

  // API Route for React client to stream daemon events
  app.get("/api/daemon/stream", (req, res) => {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("Access-Control-Allow-Origin", "*");
    
    // Send initial handshake
    res.write(`data: ${JSON.stringify({ type: "handshake", status: "connected" })}\n\n`);
    
    const clientId = Date.now();
    const newClient = { id: clientId, res };
    sseClients.push(newClient);
    
    req.on("close", () => {
      sseClients = sseClients.filter((client) => client.id !== clientId);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
