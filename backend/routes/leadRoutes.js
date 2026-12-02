// backend/routes/leadRoutes.js
import express from "express";
import User from "../models/User.js";
import Conference from "../models/Conference.js";
import Author from "../models/Author.js";
import Publication from "../models/Publication.js";
import {
  verifyFirebaseToken,
  requireLead,
} from "../middleware/authMiddleware.js";
import {
  isValidObjectId,
  asString,
  isValidEmail,
  isHttpUrl,
  validateIdArray,
  validateAuthorsPayload,
} from "../utils/validators.js";

const router = express.Router();
const VALID_CONF_STATUSES = ["submitted", "accepted", "presented", "published"];

router.use(verifyFirebaseToken);

/* ============================
 * TEAM
 * ==========================*/

// GET /api/lead/team
router.get("/team", requireLead, async (req, res) => {
  try {
    const lead = await User.findById(req.user._id).select(
      "_id displayName email"
    );
    const members = await User.find({ lead: lead._id }).select(
      "displayName email mobile studentId studentEmail"
    );
    res.json({ lead, members });
  } catch (err) {
    console.error("Error loading team:", err.message);
    res.status(500).json({ message: "Failed to load team" });
  }
});

// POST /api/lead/members
router.post("/members", requireLead, async (req, res) => {
  const { displayName, email, mobile, studentId, studentEmail } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  for (const [k, v] of Object.entries({ displayName, mobile, studentId, studentEmail })) {
    if (v !== undefined && typeof v !== "string") {
      return res.status(400).json({ message: `${k} must be a string` });
    }
  }

  const normalizedEmail = email.trim().toLowerCase();

  try {
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      if (user._id.equals(req.user._id) || user.role !== "member") {
        return res
          .status(403)
          .json({ message: "Cannot assign non-member accounts under a lead" });
      }
      if (user.lead && !user.lead.equals(req.user._id)) {
        return res
          .status(400)
          .json({ message: "User already assigned under another lead" });
      }
      user.lead = req.user._id;
      if (displayName) user.displayName = displayName.trim().slice(0, 100);
      if (mobile) user.mobile = mobile.trim().slice(0, 20);
      if (studentId) user.studentId = studentId.trim().slice(0, 50);
      if (studentEmail) user.studentEmail = studentEmail.trim().slice(0, 200);
      await user.save();
    } else {
      user = await User.create({
        email: normalizedEmail,
        displayName: displayName ? displayName.trim().slice(0, 100) : normalizedEmail,
        mobile: mobile ? mobile.trim().slice(0, 20) : "",
        studentId: studentId ? studentId.trim().slice(0, 50) : "",
        studentEmail: studentEmail ? studentEmail.trim().slice(0, 200) : "",
        lead: req.user._id,
        role: "member",
      });
    }

    res.status(201).json({
      _id: user._id,
      displayName: user.displayName,
      email: user.email,
      mobile: user.mobile,
      studentId: user.studentId,
      studentEmail: user.studentEmail,
    });
  } catch (err) {
    console.error("Error creating member:", err.message);
    res.status(500).json({ message: "Failed to create member" });
  }
});

// PUT /api/lead/members/:memberId
router.put("/members/:memberId", requireLead, async (req, res) => {
  const { memberId } = req.params;
  if (!isValidObjectId(memberId)) {
    return res.status(400).json({ message: "Invalid member ID" });
  }

  const { displayName, mobile, studentId, studentEmail } = req.body;
  for (const [k, v] of Object.entries({ displayName, mobile, studentId, studentEmail })) {
    if (v !== undefined && typeof v !== "string") {
      return res.status(400).json({ message: `${k} must be a string` });
    }
  }

  try {
    const member = await User.findOneAndUpdate(
      { _id: memberId, lead: req.user._id }, // ownership check
      {
        ...(displayName !== undefined && { displayName: displayName.trim().slice(0, 100) }),
        ...(mobile !== undefined && { mobile: mobile.trim().slice(0, 20) }),
        ...(studentId !== undefined && { studentId: studentId.trim().slice(0, 50) }),
        ...(studentEmail !== undefined && { studentEmail: studentEmail.trim().slice(0, 200) }),
      },
      { new: true }
    ).select("displayName email mobile studentId studentEmail");

    if (!member) {
      return res.status(404).json({ message: "Member not found or not under this lead" });
    }
    res.json(member);
  } catch (err) {
    console.error("Error updating member:", err.message);
    res.status(500).json({ message: "Failed to update member" });
  }
});

/* ============================
 * AUTHORS
 * ==========================*/

// GET /api/lead/authors
router.get("/authors", requireLead, async (req, res) => {
  try {
    const authors = await Author.find({ lead: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(authors);
  } catch (err) {
    console.error("Error loading authors:", err.message);
    res.status(500).json({ message: "Failed to load authors" });
  }
});

// POST /api/lead/authors
router.post("/authors", requireLead, async (req, res) => {
  const { name, email, affiliation } = req.body;
  const cleanName = asString(name, 100);

  if (!cleanName) {
    return res.status(400).json({ message: "Author name is required" });
  }
  if (email !== undefined && email !== "" && !isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid author email" });
  }
  if (affiliation !== undefined && typeof affiliation !== "string") {
    return res.status(400).json({ message: "Affiliation must be a string" });
  }

  try {
    const author = await Author.create({
      lead: req.user._id,
      name: cleanName,
      email: typeof email === "string" ? email.trim().slice(0, 200) : "",
      affiliation: affiliation ? affiliation.trim().slice(0, 200) : "",
    });
    res.status(201).json(author);
  } catch (err) {
    console.error("Error creating author:", err.message);
    res.status(500).json({ message: "Failed to create author" });
  }
});

// PUT /api/lead/authors/:id
router.put("/authors/:id", requireLead, async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid author ID" });
  }

  const { name, email, affiliation } = req.body;
  if (name !== undefined && !asString(name, 100)) {
    return res.status(400).json({ message: "Author name must be a non-empty string" });
  }
  if (email !== undefined && email !== "" && !isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid author email" });
  }
  if (affiliation !== undefined && typeof affiliation !== "string") {
    return res.status(400).json({ message: "Affiliation must be a string" });
  }

  try {
    const author = await Author.findOneAndUpdate(
      { _id: id, lead: req.user._id }, // ownership check
      {
        ...(name !== undefined && { name: name.trim().slice(0, 100) }),
        ...(email !== undefined && { email: typeof email === "string" ? email.trim().slice(0, 200) : "" }),
        ...(affiliation !== undefined && { affiliation: affiliation.trim().slice(0, 200) }),
      },
      { new: true }
    );

    if (!author) {
      return res.status(404).json({ message: "Author not found for this lead" });
    }
    res.json(author);
  } catch (err) {
    console.error("Error updating author:", err.message);
    res.status(500).json({ message: "Failed to update author" });
  }
});

/* ============================
 * CONFERENCES
 * ==========================*/

// GET /api/lead/conferences
router.get("/conferences", requireLead, async (req, res) => {
  try {
    // Leads can see ALL conferences from all leads
    const confs = await Conference.find({})
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .populate("lead", "displayName email") // Include lead info
      .sort({ createdAt: -1 });
    res.json(confs);
  } catch (err) {
    console.error("Error loading conferences:", err.message);
    res.status(500).json({ message: "Failed to load conferences" });
  }
});

// POST /api/lead/conferences
router.post("/conferences", requireLead, async (req, res) => {
  const { name, title, date, link, authorIds, extraAuthorIds } = req.body;
  const cleanName = asString(name, 100);
  const cleanTitle = asString(title, 300);

  if (!cleanName) {
    return res.status(400).json({ message: "Conference name is required" });
  }
  if (!cleanTitle) {
    return res.status(400).json({ message: "Conference title is required" });
  }
  if (link !== undefined && link !== "" && !isHttpUrl(link)) {
    return res.status(400).json({ message: "Conference link must be a valid http(s) URL" });
  }
  if (authorIds !== undefined && !validateIdArray(authorIds)) {
    return res.status(400).json({ message: "authorIds must be an array of valid IDs" });
  }
  if (extraAuthorIds !== undefined && !validateIdArray(extraAuthorIds)) {
    return res.status(400).json({ message: "extraAuthorIds must be an array of valid IDs" });
  }

  let parsedDate;
  if (date) {
    parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid conference date" });
    }
  }

  try {
    const conf = await Conference.create({
      name: cleanName,
      title: cleanTitle,
      date: parsedDate,
      link: typeof link === "string" ? link.trim().slice(0, 500) : "",
      lead: req.user._id,
      authors: authorIds || [],
      extraAuthors: extraAuthorIds || [],
      status: "submitted",
    });

    const populated = await Conference.findById(conf._id)
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .populate("lead", "displayName email");

    res.status(201).json(populated);
  } catch (err) {
    console.error("Error creating conference:", err.message);
    res.status(500).json({ message: "Failed to create conference" });
  }
});

// PUT /api/lead/conferences/:id
router.put("/conferences/:id", requireLead, async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid conference ID" });
  }

  const { name, title, date, link, authorIds, extraAuthorIds, status } = req.body;

  if (name !== undefined && !asString(name, 100)) {
    return res.status(400).json({ message: "Conference name must be a non-empty string" });
  }
  if (title !== undefined && !asString(title, 300)) {
    return res.status(400).json({ message: "Conference title must be a non-empty string" });
  }
  if (link !== undefined && link !== "" && !isHttpUrl(link)) {
    return res.status(400).json({ message: "Conference link must be a valid http(s) URL" });
  }
  if (status !== undefined && !VALID_CONF_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid conference status" });
  }
  if (authorIds !== undefined && !validateIdArray(authorIds)) {
    return res.status(400).json({ message: "authorIds must be an array of valid IDs" });
  }
  if (extraAuthorIds !== undefined && !validateIdArray(extraAuthorIds)) {
    return res.status(400).json({ message: "extraAuthorIds must be an array of valid IDs" });
  }

  let parsedDate;
  if (date !== undefined && date !== "") {
    parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({ message: "Invalid conference date" });
    }
  }

  try {
    const conf = await Conference.findOneAndUpdate(
      { _id: id, lead: req.user._id }, // ownership check
      {
        ...(name !== undefined && { name: name.trim().slice(0, 100) }),
        ...(title !== undefined && { title: title.trim().slice(0, 300) }),
        ...(date !== undefined && { date: date === "" ? null : parsedDate }),
        ...(link !== undefined && { link: typeof link === "string" ? link.trim().slice(0, 500) : "" }),
        ...(authorIds !== undefined && { authors: authorIds }),
        ...(extraAuthorIds !== undefined && { extraAuthors: extraAuthorIds }),
        ...(status !== undefined && { status }),
      },
      { new: true }
    )
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .populate("lead", "displayName email");

    if (!conf) {
      return res.status(404).json({ message: "Conference not found or not owned by this lead" });
    }
    res.json(conf);
  } catch (err) {
    console.error("Error updating conference:", err.message);
    res.status(500).json({ message: "Failed to update conference" });
  }
});

// PATCH /api/lead/conferences/:id/status
router.patch("/conferences/:id/status", requireLead, async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid conference ID" });
  }
  const { status } = req.body;
  if (!status || !VALID_CONF_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid conference status" });
  }

  try {
    const conf = await Conference.findOneAndUpdate(
      { _id: id, lead: req.user._id },
      { status },
      { new: true }
    )
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .populate("lead", "displayName email");

    if (!conf) {
      return res.status(404).json({ message: "Conference not found or not owned by this lead" });
    }
    res.json(conf);
  } catch (err) {
    console.error("Error updating conference status:", err.message);
    res.status(500).json({ message: "Failed to update conference status" });
  }
});

// POST /api/lead/conferences/:id/publish-paper
// Submit a conference paper to the publication database
router.post("/conferences/:id/publish-paper", requireLead, async (req, res) => {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ message: "Invalid conference ID" });
  }

  const { title, authors, description, doi, meta, tag, link, linkLabel } = req.body;
  const cleanTitle = asString(title, 500);
  const cleanDesc = asString(description, 2000);

  if (!cleanTitle || !cleanDesc) {
    return res.status(400).json({ message: "Title, authors, and description are required" });
  }

  const authorsCheck = validateAuthorsPayload(authors);
  if (!authorsCheck.valid) {
    return res.status(400).json({ message: authorsCheck.message });
  }

  const cleanLink = typeof link === "string" ? link.trim().slice(0, 500) : "";
  const cleanDoi = typeof doi === "string" ? doi.trim().slice(0, 200) : "";
  if (cleanLink && !isHttpUrl(cleanLink)) {
    return res.status(400).json({ message: "Paper link must be a valid http(s) URL" });
  }
  if (cleanDoi && !isHttpUrl(cleanDoi) && !/^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(cleanDoi)) {
    return res.status(400).json({ message: "Invalid DOI or DOI URL" });
  }

  const resolvedLink =
    cleanLink ||
    (cleanDoi ? (isHttpUrl(cleanDoi) ? cleanDoi : `https://doi.org/${cleanDoi}`) : "");

  if (!resolvedLink) {
    return res.status(400).json({ message: "Either Paper Link or DOI Link is required" });
  }

  try {
    const conf = await Conference.findOne({ _id: id, lead: req.user._id });
    if (!conf) {
      return res.status(404).json({ message: "Conference not found or not owned by this lead" });
    }
    if (conf.paper?.title) {
      return res.status(409).json({ message: "Paper has already been submitted for this conference" });
    }

    const cleanMeta = asString(meta, 100) || "Conference Paper";
    const cleanTag = asString(tag, 100) || "Conference";
    const cleanLinkLabel = asString(linkLabel, 50) || "View article";

    // Create publication first so conf.paper is never persisted if publication fails
    const publication = await Publication.create({
      meta: cleanMeta,
      title: cleanTitle,
      authors: authorsCheck.value,
      description: cleanDesc,
      tag: cleanTag,
      link: resolvedLink,
      linkLabel: cleanLinkLabel,
      status: "pending", // Admin will review before approving
      createdBy: req.user._id,
    });

    conf.paper = {
      title: cleanTitle,
      authors: authorsCheck.value,
      description: cleanDesc,
      doi: cleanDoi,
      meta: cleanMeta,
      tag: cleanTag,
      link: resolvedLink,
      linkLabel: cleanLinkLabel,
    };
    await conf.save();

    res.status(201).json({
      message: "Paper submitted for publication review",
      conference: conf,
      publication,
    });
  } catch (err) {
    console.error("Error publishing paper:", err.message);
    res.status(500).json({ message: "Failed to publish paper" });
  }
});

export default router;
