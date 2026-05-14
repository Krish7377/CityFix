const express = require("express");
const router = express.Router();
const { FieldValue } = require("firebase-admin/firestore");
const { upload } = require("../config/cloudinary");
const { sendEmail } = require("../config/mailer");
const { db } = require("../config/firebase");
const { authenticate, requireAdmin } = require("../middleware/auth");

// Collection references
const complaintsCollection = db.collection("complaints");
const rewardsCollection = db.collection("rewards");

// ── Utility: Format Firestore complaint document ─────────────────────────────
function formatComplaint(doc) {
  const data = doc.data();

  return {
    id: doc.id,
    ...data,
    createdAt: data.createdAt?.toDate().toISOString() || null,
    resolvedAt: data.resolvedAt ? data.resolvedAt.toDate().toISOString() : null,
  };
}

/* ─────────────────────────────────────────────
   GET /api/complaints
───────────────────────────────────────────── */
router.get("/", async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized request" });
    }

    const { role, email } = req.user;

    let snapshot;

    if (role === "admin") {
      // Admin gets all complaints
      snapshot = await complaintsCollection.get();
    } else {
      // Users get only their own complaints
      snapshot = await complaintsCollection
        .where("userEmail", "==", email)
        .get();
    }

    let complaints = snapshot.docs.map(formatComplaint);

    // Sort newest first
    complaints.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.json(complaints);
  } catch (err) {
    console.error("GET complaints error:", err);
    return res.status(500).json({ error: "Failed to fetch complaints." });
  }
});
/* ─────────────────────────────────────────────
   POST /api/complaints
───────────────────────────────────────────── */
router.post("/", (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      console.error("UPLOAD ERROR:", err);
      return res.status(400).json({
        error: err.message || "Upload failed",
      });
    }

    try {
      const { description, location } = req.body;

      const userName = req.user.email?.split("@")[0] || "Anonymous";
      const userEmail = req.user.email;

      if (!userName || !userEmail || !description || !location) {
        return res.status(400).json({ error: "All fields are required." });
      }

      if (!req.file) {
        return res.status(400).json({ error: "Image is required." });
      }

      const docRef = complaintsCollection.doc();

      const complaint = {
        userId: req.user.uid,
        userName,
        userEmail,
        description,
        location,
        imageUrl: req.file.path,
        status: "pending",
        assignedTo: "",
        createdAt: FieldValue.serverTimestamp(),
        resolvedAt: null,
      };

      await docRef.set(complaint);

      const savedDoc = await docRef.get();

      return res.status(201).json(formatComplaint(savedDoc));
    } catch (error) {
      console.error("POST ERROR:", error);
      return res.status(500).json({ error: error.message });
    }
  });
});

/* ─────────────────────────────────────────────
   PATCH /api/complaints/:id
───────────────────────────────────────────── */
router.patch("/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, assignedTo, assignedNgoId, assignedNgoName, assignedAt } = req.body;

    const docRef = complaintsCollection.doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Complaint not found." });
    }

    const complaint = doc.data();
    const updates = {};

    if (status) updates.status = status;
    if (assignedTo !== undefined) updates.assignedTo = assignedTo;
    if (assignedNgoId !== undefined) updates.assignedNgoId = assignedNgoId;
    if (assignedNgoName !== undefined) updates.assignedNgoName = assignedNgoName;
    if (assignedAt !== undefined) updates.assignedAt = assignedAt;
    if (status === "resolved") {
      updates.resolvedAt = FieldValue.serverTimestamp();
    }

    await docRef.update(updates);

    // If resolved → add reward + send email
    if (status === "resolved") {
      const rewardRef = rewardsCollection.doc();

      const reward = {
        userName: complaint.userName,
        userEmail: complaint.userEmail,
        pointsAdded: 50,
        reason: `Complaint resolved: ${complaint.description.slice(0, 60)}`,
        createdAt: FieldValue.serverTimestamp(),
      };

      await rewardRef.set(reward);

      sendEmail(
        complaint.userEmail,
        "🎉 CityFix – Your Complaint Has Been Resolved",
        `
  <div style="font-family: Arial, sans-serif; background:#f4f6f8; padding:30px;">
    
    <div style="max-width:600px; margin:auto; background:#ffffff; border-radius:10px; overflow:hidden; box-shadow:0 4px 12px rgba(0,0,0,0.08);">
      
      <div style="background:#16a34a; color:white; padding:20px; text-align:center;">
        <h2 style="margin:0;">CityFix</h2>
        <p style="margin:0; font-size:14px;">Civic Issue Resolution Platform</p>
      </div>

      <div style="padding:25px;">
        <h3 style="margin-top:0;">Hello ${complaint.userName},</h3>

        <p>
          Good news! The issue you reported has been successfully resolved by the assigned authority.
        </p>

        <hr style="margin:20px 0;">

        <h4 style="margin-bottom:10px;">Complaint Summary</h4>

        <p><b>Location:</b> ${complaint.location}</p>
        <p><b>Description:</b> ${complaint.description}</p>

        <div style="margin-top:20px; padding:15px; background:#ecfdf5; border-left:5px solid #16a34a;">
          <b>Reward Earned</b><br>
          You have received <b>+50 reward points</b> for helping improve your city.
        </div>

        <p style="margin-top:25px;">
          Thank you for contributing to a cleaner and better community.
        </p>

        <p>
          — <b>The CityFix Team</b>
        </p>
      </div>

      <div style="background:#f1f5f9; padding:15px; text-align:center; font-size:12px; color:#64748b;">
        This is an automated notification from CityFix.
      </div>

    </div>
  </div>
  `,
      ).catch((err) => console.warn("Email skipped:", err.message));
    }

    const updatedDoc = await docRef.get();

    return res.json(formatComplaint(updatedDoc));
  } catch (err) {
    console.error("PATCH error:", err);
    return res.status(500).json({ error: "Failed to update complaint." });
  }
});

/* ─────────────────────────────────────────────
   DELETE /api/complaints/:id
───────────────────────────────────────────── */
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const docRef = complaintsCollection.doc(id);
    const doc = await docRef.get();

    if (!doc.exists) {
      return res.status(404).json({ error: "Not found." });
    }

    await docRef.delete();

    return res.json({ success: true });
  } catch (err) {
    console.error("DELETE error:", err);
    return res.status(500).json({ error: "Failed to delete complaint." });
  }
});

module.exports = router;
