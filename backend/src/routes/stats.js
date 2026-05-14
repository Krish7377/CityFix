// backend/src/routes/stats.js
// GET /api/stats – dashboard statistics

const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

const complaintsCollection = db.collection("complaints");
const rewardsCollection = db.collection("rewards");

router.get("/", async (req, res) => {
  try {
    const complaintsSnapshot = await complaintsCollection.get();
    const rewardsSnapshot = await rewardsCollection.get();

    const complaints = complaintsSnapshot.docs.map((doc) => doc.data());
    const rewards = rewardsSnapshot.docs.map((doc) => doc.data());

    const stats = {
      total: complaints.length,
      pending: complaints.filter((c) => c.status === "pending").length,
      inProgress: complaints.filter((c) => c.status === "in-progress").length,
      resolved: complaints.filter((c) => c.status === "resolved").length,
      totalPoints: rewards.reduce((sum, r) => sum + (r.pointsAdded || 0), 0),
      rewardEntries: rewards.length,
      premiumUsers: 0, // placeholder until subscription is moved to Firestore
    };

    return res.json(stats);
  } catch (err) {
    console.error("Stats fetch error:", err);
    return res.status(500).json({ error: "Failed to fetch stats." });
  }
});

module.exports = router;
