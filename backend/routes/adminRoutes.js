// backend/routes/adminRoutes.js
import express from "express";
import {
  verifyFirebaseToken,
  requireAdmin,
} from "../middleware/authMiddleware.js";
import Conference from "../models/Conference.js";
import Publication from "../models/Publication.js";
import Author from "../models/Author.js";
import User from "../models/User.js";
import {
  isValidObjectId,
  asString,
  isValidEmail,
  isHttpUrl,
  validateIdArray,
  validateAuthorsPayload,
} from "../utils/validators.js";

const router = express.Router();

// ---------- CONFIG ----------
const ROOT_ADMIN_EMAIL = (
  process.env.ROOT_ADMIN_EMAIL || "mahdiasif78@gmail.com"
)
  .trim()
  .toLowerCase();
const ALLOWED_ROLES = ["member", "lead", "advisor", "director", "admin"];
const VALID_QUARTERS = ["Q1", "Q2", "Q3", "Q4", "Other"];
const VALID_CONF_STATUSES = ["submitted", "accepted", "presented", "published"];
const USER_PUBLIC_FIELDS = "email displayName role mobile studentId studentEmail lead";

// All routes require authentication + admin role
router.use(verifyFirebaseToken, requireAdmin);

function badId(res) {
  return res.status(400).json({ message: "Invalid ID format" });
}

// ========== USERS ==========

// GET /api/admin/users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find(
      {},
      "email displayName role mobile studentId studentEmail"
    ).sort({ email: 1 });
    res.json(users);
  } catch (err) {
    console.error("Get users error:", err.message);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// PATCH /api/admin/users/:id/role
router.patch("/users/:id/role", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  const { role } = req.body;

  if (!role || !ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.email === ROOT_ADMIN_EMAIL && role !== "admin") {
      return res.status(403).json({ message: "Root admin role is locked" });
    }

    user.role = role;
    await user.save();
    res.json({ _id: user._id, email: user.email, role: user.role });
  } catch (err) {
    console.error("Patch role error:", err.message);
    res.status(500).json({ message: "Failed to update role" });
  }
});

// PUT /api/admin/users/:id
router.put("/users/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  // Destructure only the fields we expect; ignore anything else
  const { displayName, role, email, mobile, studentId, studentEmail } = req.body;

  if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }
  for (const [k, v] of Object.entries({ displayName, email, mobile, studentId, studentEmail })) {
    if (v !== undefined && typeof v !== "string") {
      return res.status(400).json({ message: `${k} must be a string` });
    }
  }
  if (email !== undefined && !isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid email format" });
  }

  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const normalizedNewEmail = email ? email.trim().toLowerCase() : undefined;

    // Root admin protections
    if (user.email === ROOT_ADMIN_EMAIL) {
      if (role && role !== "admin") {
        return res.status(403).json({ message: "Root admin role is locked to 'admin'" });
      }
      if (normalizedNewEmail && normalizedNewEmail !== ROOT_ADMIN_EMAIL) {
        return res.status(403).json({ message: "Root admin email is locked" });
      }
    }

    // Prevent email hijacking by another existing user
    if (normalizedNewEmail && normalizedNewEmail !== user.email) {
      const conflict = await User.findOne({ email: normalizedNewEmail });
      if (conflict) return res.status(400).json({ message: "Email already in use" });
      user.email = normalizedNewEmail;
    }

    if (displayName !== undefined) user.displayName = displayName.trim().slice(0, 100);
    if (role !== undefined) user.role = user.email === ROOT_ADMIN_EMAIL ? "admin" : role;
    if (mobile !== undefined) user.mobile = mobile.trim().slice(0, 20);
    if (studentId !== undefined) user.studentId = studentId.trim().slice(0, 50);
    if (studentEmail !== undefined) user.studentEmail = studentEmail.trim().slice(0, 200);

    await user.save();
    const safeUser = await User.findById(user._id).select(USER_PUBLIC_FIELDS);
    res.json(safeUser);
  } catch (err) {
    console.error("Put user error:", err.message);
    res.status(500).json({ message: "Failed to update user" });
  }
});

// POST /api/admin/users/manual
router.post("/users/manual", async (req, res) => {
  const { email, displayName, role } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Valid email is required" });
  }
  if (!role || !ALLOWED_ROLES.includes(role)) {
    return res.status(400).json({ message: "Valid role is required" });
  }
  if (displayName !== undefined && typeof displayName !== "string") {
    return res.status(400).json({ message: "displayName must be a string" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const finalRole = normalizedEmail === ROOT_ADMIN_EMAIL ? "admin" : role;

  try {
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      user.role = normalizedEmail === ROOT_ADMIN_EMAIL ? "admin" : finalRole;
      if (displayName) user.displayName = displayName.trim().slice(0, 100);
      await user.save();
    } else {
      user = await User.create({
        email: normalizedEmail,
        displayName: displayName ? displayName.trim().slice(0, 100) : null,
        role: finalRole,
        uid: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    }

    const safeUser = await User.findById(user._id).select(USER_PUBLIC_FIELDS);
    res.status(201).json(safeUser);
  } catch (err) {
    console.error("Manual user error:", err.message);
    res.status(500).json({ message: "Failed to create/update user" });
  }
});

// ========== TEAMS ==========

// GET /api/admin/teams
router.get("/teams", async (req, res) => {
  try {
    const leads = await User.find({ role: "lead" }, "_id displayName email");
    const leadIds = leads.map((l) => l._id);
    const members = await User.find({ lead: { $in: leadIds } }).select(USER_PUBLIC_FIELDS);

    const grouped = leads.map((lead) => ({
      lead,
      members: members.filter(
        (m) => m.lead && m.lead.toString() === lead._id.toString()
      ),
    }));

    res.json(grouped);
  } catch (err) {
    console.error("Get teams error:", err.message);
    res.status(500).json({ message: "Failed to fetch teams" });
  }
});

// POST /api/admin/teams/assign-member
router.post("/teams/assign-member", async (req, res) => {
  const { memberId, leadId } = req.body;

  if (!isValidObjectId(memberId) || !isValidObjectId(leadId)) {
    return res.status(400).json({ message: "Valid memberId and leadId are required" });
  }
  if (memberId === leadId) {
    return res.status(400).json({ message: "User cannot be assigned as their own lead" });
  }

  try {
    const [member, lead] = await Promise.all([
      User.findById(memberId),
      User.findById(leadId),
    ]);

    if (!member || !lead) {
      return res.status(404).json({ message: "Member or Lead not found" });
    }
    if (lead.role !== "lead") {
      return res.status(400).json({ message: "Target user is not a lead" });
    }

    member.lead = lead._id;
    await member.save();
    const safeMember = await User.findById(member._id).select(USER_PUBLIC_FIELDS);
    res.json(safeMember);
  } catch (err) {
    console.error("Assign member error:", err.message);
    res.status(500).json({ message: "Failed to assign member" });
  }
});

// PUT /api/admin/teams/members/:memberId
router.put("/teams/members/:memberId", async (req, res) => {
  if (!isValidObjectId(req.params.memberId)) return badId(res);

  const { displayName, mobile, studentId, studentEmail } = req.body;
  for (const [k, v] of Object.entries({ displayName, mobile, studentId, studentEmail })) {
    if (v !== undefined && typeof v !== "string") {
      return res.status(400).json({ message: `${k} must be a string` });
    }
  }

  try {
    const member = await User.findByIdAndUpdate(
      req.params.memberId,
      {
        ...(displayName !== undefined && { displayName: displayName.trim().slice(0, 100) }),
        ...(mobile !== undefined && { mobile: mobile.trim().slice(0, 20) }),
        ...(studentId !== undefined && { studentId: studentId.trim().slice(0, 50) }),
        ...(studentEmail !== undefined && { studentEmail: studentEmail.trim().slice(0, 200) }),
      },
      { new: true, runValidators: true }
    ).select(USER_PUBLIC_FIELDS);

    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json(member);
  } catch (err) {
    console.error("Update team member error:", err.message);
    res.status(500).json({ message: "Failed to update member" });
  }
});

// DELETE /api/admin/teams/members/:memberId (unassign from lead)
router.delete("/teams/members/:memberId", async (req, res) => {
  if (!isValidObjectId(req.params.memberId)) return badId(res);

  try {
    const member = await User.findByIdAndUpdate(
      req.params.memberId,
      { lead: null },
      { new: true }
    ).select(USER_PUBLIC_FIELDS);

    if (!member) return res.status(404).json({ message: "Member not found" });
    res.json({ message: "Member removed from lead", member });
  } catch (err) {
    console.error("Remove team member error:", err.message);
    res.status(500).json({ message: "Failed to remove member from lead" });
  }
});

// ========== PUBLICATIONS ==========

// GET /api/admin/publications
router.get("/publications", async (req, res) => {
  try {
    const publications = await Publication.find()
      .populate("createdBy", "email displayName")
      .sort({ createdAt: -1 });
    res.json(publications);
  } catch (err) {
    console.error("Get publications error:", err.message);
    res.status(500).json({ message: "Failed to fetch publications" });
  }
});

// POST /api/admin/publications
router.post("/publications", async (req, res) => {
  try {
    const { meta, title, authors, description, tag, link, linkLabel, quarter, publisher, scopusIndexed } = req.body;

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

    const pub = await Publication.create({
      meta: cleanMeta,
      title: cleanTitle,
      authors: authorsCheck.value,
      description: cleanDesc,
      tag: cleanTag,
      link: cleanLink,
      linkLabel: asString(linkLabel, 50) || "View article",
      quarter: VALID_QUARTERS.includes(quarter) ? quarter : "Other",
      publisher: asString(publisher, 100) || "Other",
      scopusIndexed: Boolean(scopusIndexed),
      status: "approved",
      createdBy: req.user._id,
    });

    res.status(201).json(pub);
  } catch (err) {
    console.error("Create publication error:", err.message);
    res.status(400).json({ message: "Invalid publication data" });
  }
});

// PATCH /api/admin/publications/:id/status
router.patch("/publications/:id/status", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  const { status } = req.body;
  const ALLOWED_STATUSES = ["pending", "approved", "rejected"];

  if (!status || !ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  try {
    const pub = await Publication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("createdBy", "email displayName");

    if (!pub) return res.status(404).json({ message: "Publication not found" });
    res.json(pub);
  } catch (err) {
    console.error("Update publication status error:", err.message);
    res.status(500).json({ message: "Failed to update status" });
  }
});

// PUT /api/admin/publications/:id
router.put("/publications/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  const { meta, title, authors, description, tag, link, linkLabel, quarter, publisher, scopusIndexed } = req.body;
  const updates = {};

  if (meta !== undefined) {
    const v = asString(meta, 100);
    if (!v) return res.status(400).json({ message: "meta must be a non-empty string" });
    updates.meta = v;
  }
  if (title !== undefined) {
    const v = asString(title, 500);
    if (!v) return res.status(400).json({ message: "title must be a non-empty string" });
    updates.title = v;
  }
  if (authors !== undefined) {
    const authorsCheck = validateAuthorsPayload(authors);
    if (!authorsCheck.valid) return res.status(400).json({ message: authorsCheck.message });
    updates.authors = authorsCheck.value;
  }
  if (description !== undefined) {
    const v = asString(description, 5000);
    if (!v) return res.status(400).json({ message: "description must be a non-empty string" });
    updates.description = v;
  }
  if (tag !== undefined) {
    const v = asString(tag, 100);
    if (!v) return res.status(400).json({ message: "tag must be a non-empty string" });
    updates.tag = v;
  }
  if (link !== undefined) {
    const v = asString(link, 500);
    if (!v || !isHttpUrl(v)) return res.status(400).json({ message: "link must be a valid http(s) URL" });
    updates.link = v;
  }
  if (linkLabel !== undefined) {
    updates.linkLabel = asString(linkLabel, 50) || "View article";
  }
  if (quarter !== undefined) {
    updates.quarter = VALID_QUARTERS.includes(quarter) ? quarter : "Other";
  }
  if (publisher !== undefined) {
    updates.publisher = asString(publisher, 100) || "Other";
  }
  if (scopusIndexed !== undefined) {
    updates.scopusIndexed = Boolean(scopusIndexed);
  }

  try {
    const pub = await Publication.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate("createdBy", "email displayName");

    if (!pub) return res.status(404).json({ message: "Publication not found" });
    res.json(pub);
  } catch (err) {
    console.error("Update publication error:", err.message);
    res.status(400).json({ message: "Invalid publication data" });
  }
});

// ========== CONFERENCES ==========

// GET /api/admin/conferences
router.get("/conferences", async (req, res) => {
  try {
    const confs = await Conference.find()
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");
    res.json(confs);
  } catch (err) {
    console.error("Get conferences error:", err.message);
    res.status(500).json({ message: "Failed to fetch conferences" });
  }
});

// POST /api/admin/conferences
router.post("/conferences", async (req, res) => {
  const { name, title, date, link, status, leadId, authorIds, extraAuthorIds } = req.body;
  const cleanName = asString(name, 100);
  const cleanTitle = asString(title, 300);

  if (!cleanName || !cleanTitle || !isValidObjectId(leadId)) {
    return res.status(400).json({ message: "name, title and valid leadId are required" });
  }
  if (status !== undefined && !VALID_CONF_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid conference status" });
  }
  if (link !== undefined && link !== "" && !isHttpUrl(link)) {
    return res.status(400).json({ message: "link must be a valid http(s) URL" });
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
      return res.status(400).json({ message: "Invalid date format" });
    }
  }

  try {
    const lead = await User.findById(leadId);
    if (!lead || lead.role !== "lead") {
      return res.status(400).json({ message: "Lead not found or not a lead user" });
    }

    const conf = await Conference.create({
      name: cleanName,
      title: cleanTitle,
      date: parsedDate,
      link: typeof link === "string" ? link.trim().slice(0, 500) : "",
      lead: lead._id,
      authors: authorIds || [],
      extraAuthors: extraAuthorIds || [],
      status: status || "submitted",
    });

    const populated = await Conference.findById(conf._id)
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");

    res.status(201).json(populated);
  } catch (err) {
    console.error("Admin create conference error:", err.message);
    res.status(500).json({ message: "Failed to create conference" });
  }
});

// PUT /api/admin/conferences/:id
router.put("/conferences/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  const { name, title, date, link, status, leadId, authorIds, extraAuthorIds } = req.body;

  if (name !== undefined && !asString(name, 100)) {
    return res.status(400).json({ message: "name must be a non-empty string" });
  }
  if (title !== undefined && !asString(title, 300)) {
    return res.status(400).json({ message: "title must be a non-empty string" });
  }
  if (link !== undefined && link !== "" && !isHttpUrl(link)) {
    return res.status(400).json({ message: "link must be a valid http(s) URL" });
  }
  if (status !== undefined && !VALID_CONF_STATUSES.includes(status)) {
    return res.status(400).json({ message: "Invalid conference status" });
  }
  if (leadId !== undefined && leadId !== "" && !isValidObjectId(leadId)) {
    return res.status(400).json({ message: "Invalid leadId" });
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
      return res.status(400).json({ message: "Invalid date format" });
    }
  }

  try {
    const conf = await Conference.findById(req.params.id);
    if (!conf) return res.status(404).json({ message: "Conference not found" });

    if (leadId) {
      const lead = await User.findById(leadId);
      if (!lead || lead.role !== "lead") {
        return res.status(400).json({ message: "Lead not found or not a lead user" });
      }
      conf.lead = lead._id;
    }

    if (name !== undefined) conf.name = name.trim().slice(0, 100);
    if (title !== undefined) conf.title = title.trim().slice(0, 300);
    if (date !== undefined) conf.date = date === "" ? null : parsedDate;
    if (link !== undefined) conf.link = typeof link === "string" ? link.trim().slice(0, 500) : "";
    if (status !== undefined) conf.status = status;
    if (authorIds !== undefined) conf.authors = authorIds;
    if (extraAuthorIds !== undefined) conf.extraAuthors = extraAuthorIds;

    await conf.save();

    const populated = await Conference.findById(conf._id)
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");

    res.json(populated);
  } catch (err) {
    console.error("Admin update conference error:", err.message);
    res.status(500).json({ message: "Failed to update conference" });
  }
});

// DELETE /api/admin/conferences/:id
router.delete("/conferences/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  try {
    const conf = await Conference.findByIdAndDelete(req.params.id);
    if (!conf) return res.status(404).json({ message: "Conference not found" });
    res.json({ message: "Conference deleted" });
  } catch (err) {
    console.error("Admin delete conference error:", err.message);
    res.status(500).json({ message: "Failed to delete conference" });
  }
});

// ========== AUTHORS ==========

// GET /api/admin/authors
router.get("/authors", async (req, res) => {
  try {
    const authors = await Author.find()
      .populate("lead", "displayName email")
      .sort({ name: 1 });
    res.json(authors);
  } catch (err) {
    console.error("Get authors error:", err.message);
    res.status(500).json({ message: "Failed to fetch authors" });
  }
});

// POST /api/admin/authors
router.post("/authors", async (req, res) => {
  const { name, email, affiliation, leadId } = req.body;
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
  if (leadId !== undefined && leadId !== "" && !isValidObjectId(leadId)) {
    return res.status(400).json({ message: "Invalid leadId" });
  }

  try {
    let resolvedLead = null;
    if (leadId) {
      const lead = await User.findById(leadId);
      if (!lead || lead.role !== "lead") {
        return res.status(400).json({ message: "Lead not found or not a lead user" });
      }
      resolvedLead = lead._id;
    }

    const author = await Author.create({
      name: cleanName,
      email: typeof email === "string" ? email.trim().slice(0, 200) : "",
      affiliation: affiliation ? affiliation.trim().slice(0, 200) : "",
      lead: resolvedLead,
    });
    const populated = await Author.findById(author._id).populate("lead", "displayName email");
    res.status(201).json(populated);
  } catch (err) {
    console.error("Error creating author:", err.message);
    res.status(500).json({ message: "Failed to create author" });
  }
});

// PUT /api/admin/authors/:id
router.put("/authors/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  const { name, email, affiliation, leadId } = req.body;
  if (name !== undefined && !asString(name, 100)) {
    return res.status(400).json({ message: "Author name must be a non-empty string" });
  }
  if (email !== undefined && email !== "" && !isValidEmail(email)) {
    return res.status(400).json({ message: "Invalid author email" });
  }
  if (affiliation !== undefined && typeof affiliation !== "string") {
    return res.status(400).json({ message: "Affiliation must be a string" });
  }
  if (leadId !== undefined && leadId !== "" && leadId !== null && !isValidObjectId(leadId)) {
    return res.status(400).json({ message: "Invalid leadId" });
  }

  try {
    const updates = {
      ...(name !== undefined && { name: name.trim().slice(0, 100) }),
      ...(email !== undefined && { email: typeof email === "string" ? email.trim().slice(0, 200) : "" }),
      ...(affiliation !== undefined && { affiliation: affiliation.trim().slice(0, 200) }),
    };

    if (leadId !== undefined) {
      if (!leadId) {
        updates.lead = null;
      } else {
        const lead = await User.findById(leadId);
        if (!lead || lead.role !== "lead") {
          return res.status(400).json({ message: "Lead not found or not a lead user" });
        }
        updates.lead = lead._id;
      }
    }

    const author = await Author.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).populate("lead", "displayName email");

    if (!author) return res.status(404).json({ message: "Author not found" });
    res.json(author);
  } catch (err) {
    console.error("Error updating author:", err.message);
    res.status(500).json({ message: "Failed to update author" });
  }
});

// DELETE /api/admin/authors/:id
router.delete("/authors/:id", async (req, res) => {
  if (!isValidObjectId(req.params.id)) return badId(res);

  try {
    const author = await Author.findByIdAndDelete(req.params.id);
    if (!author) return res.status(404).json({ message: "Author not found" });
    res.json({ message: "Author deleted" });
  } catch (err) {
    console.error("Error deleting author:", err.message);
    res.status(500).json({ message: "Failed to delete author" });
  }
});

export default router;
