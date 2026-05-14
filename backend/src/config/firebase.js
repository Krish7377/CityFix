const admin = require("firebase-admin");
const path = require("path");

// Load service account key
const serviceAccount = require(
  path.join(__dirname, "../../firebase-service-account.json"),
);

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

// Firestore database instance
const db = admin.firestore();

module.exports = { admin, db };
