const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app    = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || "http://localhost:3000", methods: ["GET","POST"] },
});

// ── Middleware ──
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limit auth routes
app.use("/api/auth", rateLimit({ windowMs: 15*60*1000, max: 30, message: { error: "Too many requests" } }));

// Attach io to req
app.use((_req, _res, next) => { _req.io = io; next(); });

// ── Routes ──
app.use("/api/auth",       require("./routes/auth"));
app.use("/api/alerts",     require("./routes/alerts"));
app.use("/api/contacts",   require("./routes/contacts"));
app.use("/api/recordings", require("./routes/recordings"));
app.use("/api/zones",      require("./routes/zones"));
app.use("/api/reports",    require("./routes/reports"));

// Health check (Render pings this)
app.get("/api/health", (_req, res) =>
  res.json({ ok: true, ts: new Date(), service: "suraksha-api" })
);

// 404 fallback
app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

// ── Socket.IO ──
io.on("connection", socket => {
  socket.on("join-room",     alertId            => socket.join(alertId));
  socket.on("location-ping", ({ alertId, lat, lng }) =>
    io.to(alertId).emit("location-update", { lat, lng, ts: Date.now() })
  );
});

// ── Connect DB + Start ──
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`🚀 SURAKSHA API running on :${PORT}`));
  })
  .catch(err => { console.error("❌ MongoDB error:", err.message); process.exit(1); });
