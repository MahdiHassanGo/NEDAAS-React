import admin from "../firebaseAdmin.js";
import User from "../models/User.js";

const ROOT_ADMIN_EMAIL = (
  process.env.ROOT_ADMIN_EMAIL || "mahdiasif78@gmail.com"
)
  .trim()
  .toLowerCase();

async function resolveAndSyncUser(decoded) {
  const { uid, email, name, email_verified } = decoded;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!uid || !normalizedEmail || email_verified !== true) {
    return { status: 401, message: "Invalid or unverified token payload" };
  }

  let user = await User.findOne({ uid });
  if (!user) {
    user = await User.findOne({ email: normalizedEmail });
  }

  if (!user) {
    return {
      status: 403,
      message:
        "Your email is not authorized yet. Please contact admin to add you first.",
    };
  }

  // Reject if account is already bound to a different real Firebase UID
  if (user.uid && !user.uid.startsWith("manual-") && user.uid !== uid) {
    return { status: 403, message: "Account identity mismatch" };
  }

  let changed = false;

  if (!user.uid || user.uid.startsWith("manual-")) {
    user.uid = uid;
    changed = true;
  }

  if (typeof name === "string" && name.trim() && user.displayName !== name.trim()) {
    user.displayName = name.trim().slice(0, 100);
    changed = true;
  }

  if (normalizedEmail === ROOT_ADMIN_EMAIL && user.role !== "admin") {
    user.role = "admin";
    changed = true;
  }

  if (changed) {
    await user.save();
  }

  return { user };
}

async function verifyFirebaseToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ message: "Authorization token missing" });
  }

  try {
    const decoded = await admin.auth().verifyIdToken(token, true);
    const result = await resolveAndSyncUser(decoded);
    if (!result.user) {
      return res.status(result.status).json({ message: result.message });
    }

    req.user = result.user;
    next();
  } catch (err) {
    console.error("Token verification error:", err.message);
    return res.status(401).json({ message: "Invalid token" });
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
}

function requireLead(req, res, next) {
  if (!req.user || !["lead", "admin"].includes(req.user.role)) {
    return res.status(403).json({ message: "Lead access required" });
  }
  next();
}

function requireDirector(req, res, next) {
  if (!req.user || !["director", "admin"].includes(req.user.role)) {
    return res.status(403).json({ message: "Director access required" });
  }
  next();
}

function requireAdminOrDirector(req, res, next) {
  if (!req.user || !["admin", "director"].includes(req.user.role)) {
    return res
      .status(403)
      .json({ message: "Admin or director access required" });
  }
  next();
}

export {
  verifyFirebaseToken,
  resolveAndSyncUser,
  requireAdmin,
  requireLead,
  requireDirector,
  requireAdminOrDirector,
};