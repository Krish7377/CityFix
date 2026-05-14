// backend/src/routes/subscription.js
// GET  /api/subscription
// POST /api/subscription/upgrade
// POST /api/subscription/downgrade

const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

const subscriptionDoc = db.collection("subscription").doc("global");

/* ─────────────────────────────────────────────
   GET /api/subscription
───────────────────────────────────────────── */
router.get("/", async (req, res) => {
  try {
    const doc = await subscriptionDoc.get();

    if (!doc.exists) {
      const defaultPlan = { type: "basic", expiryDate: null };
      await subscriptionDoc.set(defaultPlan);
      return res.json(defaultPlan);
    }

    return res.json(doc.data());
  } catch (err) {
    console.error("Subscription fetch error:", err);
    return res.status(500).json({ error: "Failed to fetch subscription." });
  }
});

/* ─────────────────────────────────────────────
   POST /api/subscription/upgrade
───────────────────────────────────────────── */
router.post("/upgrade", async (req, res) => {
  try {
    const expiry = new Date();
    expiry.setFullYear(expiry.getFullYear() + 1);

    const newPlan = {
      type: "premium",
      expiryDate: expiry.toISOString(),
    };

    await subscriptionDoc.set(newPlan);

    return res.json({ success: true, subscription: newPlan });
  } catch (err) {
    console.error("Upgrade error:", err);
    return res.status(500).json({ error: "Failed to upgrade." });
  }
});

/* ─────────────────────────────────────────────
   POST /api/subscription/downgrade
───────────────────────────────────────────── */
router.post("/downgrade", async (req, res) => {
  try {
    const basicPlan = {
      type: "basic",
      expiryDate: null,
    };

    await subscriptionDoc.set(basicPlan);

    return res.json({ success: true, subscription: basicPlan });
  } catch (err) {
    console.error("Downgrade error:", err);
    return res.status(500).json({ error: "Failed to downgrade." });
  }
});

module.exports = router;