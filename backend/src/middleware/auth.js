const { admin, db } = require("../config/firebase");

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split("Bearer ")[1];

    const decodedToken = await admin.auth().verifyIdToken(token);
    const uid = decodedToken.uid;

    // Fetch user role from Firestore
    const userDoc = await db.collection("users").doc(uid).get();

    if (!userDoc.exists) {
      // Create default user if not exists
      await db.collection("users").doc(uid).set({
        email: decodedToken.email,
        role: "user",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      req.user = { uid, email: decodedToken.email, role: "user" };
    } else {
      const userData = userDoc.data();
      req.user = {
        uid,
        email: userData.email,
        role: userData.role,
      };
    }

    next();
  } catch (error) {
    console.error("Auth error:", error);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

module.exports = { authenticate, requireAdmin };
