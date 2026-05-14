// backend/src/server.js
// CityFix Express API server – no auth, pure REST
require("dotenv").config();
const rateLimit = require("express-rate-limit");
const { authenticate } = require("./middleware/auth");
require("dotenv").config();
const express = require("express");
const cors = require("cors");

const complaintsRouter = require("./routes/complaints");
const rewardsRouter = require("./routes/rewards");
const statsRouter = require("./routes/stats");
const subscriptionRouter = require("./routes/subscription");
const notifyRouter = require("./routes/notify");

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 requests per IP
  message: {
    error: "Too many requests. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);
// ── Routes ────────────────────────────────────────────────────────────────────
// Public route (complaint submission allowed without login if you want)
app.use("/api/health", (_req, res) =>
  res.json({ status: "OK", service: "CityFix API" }),
);

// Protected routes (require login)
app.use("/api/complaints", authenticate, complaintsRouter);
app.use("/api/rewards", authenticate, rewardsRouter);
app.use("/api/subscription", authenticate, subscriptionRouter);
app.use("/api/notify", authenticate, notifyRouter);
app.use("/api/stats", authenticate, statsRouter);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ CityFix backend running on http://localhost:${PORT}`);
});
