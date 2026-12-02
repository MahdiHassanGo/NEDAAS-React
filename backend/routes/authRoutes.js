import express from "express";
import mongoose from "mongoose";
import admin from "../firebaseAdmin.js";
import User from "../models/User.js";
import {
  verifyFirebaseToken,
  resolveAndSyncUser,
} from "../middleware/authMiddleware.js";

const router = express.Router();

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

router.post("/login", async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken || typeof idToken !== "string") {
      return res.status(400).json({ message: "Valid ID token is required" });
    }

    if (!admin.apps.length) {
      return res.status(500).json({ message: "Auth service unavailable" });
    }

    if (!isMongoConnected()) {
      return res.status(500).json({ message: "Database unavailable" });
    }

    const decoded = await admin.auth().verifyIdToken(idToken, true);
    const result = await resolveAndSyncUser(decoded);

    if (!result.user) {
      return res.status(result.status).json({ message: result.message });
    }

    const { user } = result;
    return res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Auth login error:", error.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
});

router.get("/me", verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("email displayName role mobile studentId studentEmail lead")
      .populate("lead", "displayName email mobile");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (err) {
    console.error("/api/auth/me error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;