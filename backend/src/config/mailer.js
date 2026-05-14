const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error("❌ Email server connection failed:", error);
  } else {
    console.log("✅ Email server ready");
  }
});

const sendEmail = async (to, subject, html) => {
  return transporter.sendMail({
    from: `"CityFix" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
};

module.exports = { sendEmail };
