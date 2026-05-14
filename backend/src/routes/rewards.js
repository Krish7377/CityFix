// backend/src/routes/rewards.js
// GET /api/rewards – return reward entries for the logged-in user

const express = require("express");
const router = express.Router();
const { db } = require("../config/firebase");

const rewardsCollection = db.collection("rewards");

router.get("/", async (req, res) => {
  try {
    const { email, role } = req.user; // Use both email and role

    let snapshot;
    if (role === "admin") {
      snapshot = await rewardsCollection.orderBy("createdAt", "desc").get();
    } else {
      snapshot = await rewardsCollection
        .where("userEmail", "==", email)
        .orderBy("createdAt", "desc")
        .get();
    }

    const rewards = snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate().toISOString() : null,
      };
    });

    const totalPoints = rewards.reduce(
      (sum, r) => sum + (r.pointsAdded || 0),
      0,
    );

    return res.json({
      rewards,
      totalPoints,
    });
  } catch (err) {
    console.error("Rewards fetch error:", err);
    return res.status(500).json({ error: "Failed to fetch rewards." });
  }
});

module.exports = router;
