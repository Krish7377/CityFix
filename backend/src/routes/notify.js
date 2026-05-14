// backend/src/routes/notify.js
// Optional standalone email trigger endpoints
// (complaints route already sends emails automatically – these are extras)

const express        = require('express');
const router         = express.Router();
const { sendEmail }  = require('../config/mailer');

// POST /api/notify/complaint-submitted
router.post('/complaint-submitted', async (req, res) => {
  const { email, name, complaintId, description, location } = req.body;
  try {
    await sendEmail(email, '✅ CityFix – Complaint Received', `
      <p>Hi ${name}, your complaint <b>${complaintId}</b> has been submitted.</p>
      <p><b>Description:</b> ${description}</p>
      <p><b>Location:</b> ${location}</p>
    `);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/notify/complaint-resolved
router.post('/complaint-resolved', async (req, res) => {
  const { email, name, complaintId, pointsAwarded } = req.body;
  try {
    await sendEmail(email, '🎉 CityFix – Complaint Resolved!', `
      <p>Hi ${name}, complaint <b>${complaintId}</b> has been resolved.</p>
      <p>You earned <b>+${pointsAwarded} reward points</b>!</p>
    `);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
