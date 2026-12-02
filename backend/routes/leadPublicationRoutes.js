// backend/routes/leadPublicationRoutes.js
import express from "express";
import Publication from "../models/Publication.js";
import {
  verifyFirebaseToken,
  requireLead,
} from "../middleware/authMiddleware.js";
import {
  asString,
  isHttpUrl,
  validateAuthorsPayload,
} from "../utils/validators.js";

const router = express.Router();
const VALID_QUARTERS = ["Q1", "Q2", "Q3", "Q4", "Other"];

router.use(verifyFirebaseToken);

// POST /api/lead/publications
router.post("/", requireLead, async (req, res) => {
  try {
    const {
      meta,
      title,
      authors,
      description,
      tag,
      link,
      linkLabel,
      quarter,
      publisher,
      scopusIndexed,
    } = req.body;

    const cleanMeta = asString(meta, 100);
    const cleanTitle = asString(title, 500);
    const cleanDesc = asString(description, 5000);
    const cleanTag = asString(tag, 100);
    const cleanLink = asString(link, 500);

    if (!cleanMeta || !cleanTitle || !cleanDesc || !cleanTag || !cleanLink) {
      return res.status(400).json({ message: "All required fields must be valid non-empty strings" });
    }
    if (!isHttpUrl(cleanLink)) {
      return res.status(400).json({ message: "link must be a valid http(s) URL" });
    }

    const authorsCheck = validateAuthorsPayload(authors);
    if (!authorsCheck.valid) {
      return res.status(400).json({ message: authorsCheck.message });
    }

    const safeQuarter = VALID_QUARTERS.includes(quarter) ? quarter : "Other";
    const safePublisher = asString(publisher, 100) || "Other";

    const pub = await Publication.create({
      meta: cleanMeta,
      title: cleanTitle,
      authors: authorsCheck.value,
      description: cleanDesc,
      tag: cleanTag,
      link: cleanLink,
      linkLabel: asString(linkLabel, 50) || "View article",
      quarter: safeQuarter,
      publisher: safePublisher,
      scopusIndexed: Boolean(scopusIndexed),
      status: "pending", // always pending for lead submissions
      createdBy: req.user._id,
    });

    res.status(201).json(pub);
  } catch (err) {
    console.error("Error creating lead publication:", err.message);
    res.status(500).json({ message: "Failed to submit publication" });
  }
});

export default router;
