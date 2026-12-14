import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { PUBLIC_PROFILE_FIELDS } from "@/lib/auth";
import {
  DEFAULT_TEAM_PROFILES,
  buildMergedProfileUpdates,
  type PublicProfileDto,
  type TeamDirectoryResponse,
  type TeamGroupsDto,
} from "@/lib/teamDefaults";
import { Author } from "@/models/Author";
import { Conference } from "@/models/Conference";
import { DirectorCalendarEvent } from "@/models/DirectorCalendarEvent";
import { Publication } from "@/models/Publication";
import { User, type TeamGroup, type UserRole } from "@/models/User";

export interface AuthorDirectoryItem {
  key: string;
  source: "user" | "author";
  userId?: string;
  authorId?: string;
  name: string;
  affiliation: string;
  designation: string;
  bio?: string;
  photoUrl?: string;
  scholarLink: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
}

export interface ParsedAuthorEntry {
  name: string;
  scholarLink: string;
  userId?: string;
  authorId?: string;
  profileId?: string;
}

export function resolveTeamGroup(user: {
  teamGroup?: TeamGroup;
  role?: UserRole;
}): TeamGroup {
  if (user.teamGroup && user.teamGroup !== "none") {
    return user.teamGroup;
  }
  switch (user.role) {
    case "director":
      return "director";
    case "advisor":
      return "advisor";
    case "lead":
      return "lead";
    case "member":
      return "member";
    default:
      return "none";
  }
}

export function serializePublicUser(
  user: Record<string, unknown>
): PublicProfileDto {
  const rawLead = user.lead as Record<string, unknown> | null | undefined;
  return {
    _id: String(user._id),
    displayName:
      typeof user.displayName === "string" && user.displayName.trim()
        ? user.displayName
        : "NEDAAS Researcher",
    designation: typeof user.designation === "string" ? user.designation : "",
    teamGroup: resolveTeamGroup({
      teamGroup: user.teamGroup as TeamGroup | undefined,
      role: user.role as UserRole | undefined,
    }),
    displayOrder:
      typeof user.displayOrder === "number" ? user.displayOrder : 100,
    showOnHomepage: user.showOnHomepage !== false,
    isFoundingMember: Boolean(user.isFoundingMember),
    affiliation: typeof user.affiliation === "string" ? user.affiliation : "",
    bio: typeof user.bio === "string" ? user.bio : "",
    researchInterests: Array.isArray(user.researchInterests)
      ? (user.researchInterests as string[])
      : [],
    photoUrl: typeof user.photoUrl === "string" ? user.photoUrl : "",
    scholarLink: typeof user.scholarLink === "string" ? user.scholarLink : "",
    linkedinUrl: typeof user.linkedinUrl === "string" ? user.linkedinUrl : "",
    researchGateUrl:
      typeof user.researchGateUrl === "string" ? user.researchGateUrl : "",
    orcidUrl: typeof user.orcidUrl === "string" ? user.orcidUrl : "",
    websiteUrl: typeof user.websiteUrl === "string" ? user.websiteUrl : "",
    publicEmail: typeof user.publicEmail === "string" ? user.publicEmail : "",
    role: user.role as UserRole | undefined,
    lead:
      rawLead && typeof rawLead === "object" && rawLead._id
        ? {
            _id: String(rawLead._id),
            displayName:
              typeof rawLead.displayName === "string"
                ? rawLead.displayName
                : undefined,
            designation:
              typeof rawLead.designation === "string"
                ? rawLead.designation
                : undefined,
            photoUrl:
              typeof rawLead.photoUrl === "string" ? rawLead.photoUrl : undefined,
            scholarLink:
              typeof rawLead.scholarLink === "string"
                ? rawLead.scholarLink
                : undefined,
          }
        : null,
  };
}

export function groupHomepageUsers(
  users: Array<Record<string, unknown>>
): TeamGroupsDto {
  const groups: TeamGroupsDto = {
    director: [],
    deputyDirectors: [],
    advisors: [],
    leads: [],
    associates: [],
    members: [],
    hrm: [],
    designer: [],
    it: [],
  };

  const sorted = [...users].sort((a, b) => {
    const oa = typeof a.displayOrder === "number" ? a.displayOrder : 100;
    const ob = typeof b.displayOrder === "number" ? b.displayOrder : 100;
    if (oa !== ob) return oa - ob;
    return String(a.displayName || "").localeCompare(String(b.displayName || ""));
  });

  for (const raw of sorted) {
    if (raw.showOnHomepage === false) continue;
    const u = serializePublicUser(raw);
    switch (u.teamGroup) {
      case "director":
        groups.director.push(u);
        break;
      case "deputy_director":
        groups.deputyDirectors.push(u);
        break;
      case "advisor":
        groups.advisors.push(u);
        break;
      case "lead":
        groups.leads.push(u);
        break;
      case "associate":
        groups.associates.push(u);
        break;
      case "member":
        groups.members.push(u);
        break;
      case "hrm":
        groups.hrm.push(u);
        break;
      case "pr":
        groups.designer.push(u);
        break;
      case "it":
        groups.it.push(u);
        break;
      default:
        break;
    }
  }

  return groups;
}

function normalizeNameKey(name: unknown): string {
  return String(name || "")
    .replace(/\./g, " ")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function parseStoredAuthors(authorsStr: unknown): ParsedAuthorEntry[] {
  if (!authorsStr || typeof authorsStr !== "string") return [];
  const trimmed = authorsStr.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter(
            (a): a is Record<string, unknown> =>
              Boolean(
                a &&
                  typeof a === "object" &&
                  typeof (a as { name?: unknown }).name === "string" &&
                  (a as { name: string }).name.trim()
              )
          )
          .map((a) => ({
            name: String(a.name).trim(),
            scholarLink:
              typeof a.scholarLink === "string" ? a.scholarLink.trim() : "",
            userId: a.userId ? String(a.userId) : undefined,
            authorId: a.authorId ? String(a.authorId) : undefined,
          }));
      }
    } catch {
      // fall through
    }
  }
  return trimmed
    .split(",")
    .map((n) => n.trim())
    .filter(Boolean)
    .map((name) => ({ name, scholarLink: "" }));
}

export function enrichAuthorsString(
  authorsStr: string,
  users: Array<{ _id: unknown; displayName?: string | null; scholarLink?: string }>,
  authors: Array<{ _id: unknown; name: string; scholarLink?: string }>
): string {
  const userById = new Map<string, { _id: unknown; scholarLink?: string }>();
  const userByName = new Map<string, { _id: unknown; scholarLink?: string }>();
  for (const u of users) {
    userById.set(String(u._id), u);
    const key = normalizeNameKey(u.displayName);
    if (key) userByName.set(key, u);
  }

  const authorById = new Map<string, { _id: unknown; scholarLink?: string }>();
  const authorByName = new Map<string, { _id: unknown; scholarLink?: string }>();
  for (const a of authors) {
    authorById.set(String(a._id), a);
    const key = normalizeNameKey(a.name);
    if (key) authorByName.set(key, a);
  }

  const rawAuthors = parseStoredAuthors(authorsStr);
  const enriched = rawAuthors.map((entry) => {
    const key = normalizeNameKey(entry.name);
    const matchedUser =
      (entry.userId ? userById.get(entry.userId) : undefined) ||
      userByName.get(key) ||
      null;
    const matchedAuthor =
      (entry.authorId ? authorById.get(entry.authorId) : undefined) ||
      authorByName.get(key) ||
      null;

    const liveScholar =
      matchedUser?.scholarLink ||
      matchedAuthor?.scholarLink ||
      entry.scholarLink ||
      "";

    return {
      name: entry.name,
      scholarLink: liveScholar,
      ...(matchedUser
        ? { profileId: String(matchedUser._id), userId: String(matchedUser._id) }
        : matchedAuthor
          ? { profileId: String(matchedAuthor._id) }
          : {}),
      ...(matchedAuthor ? { authorId: String(matchedAuthor._id) } : {}),
    };
  });

  return JSON.stringify(enriched);
}

export function serializePublicAuthor(
  author: Record<string, unknown>
): PublicProfileDto {
  const rawLead = author.lead as Record<string, unknown> | null | undefined;
  return {
    _id: String(author._id),
    displayName:
      typeof author.name === "string" && author.name ? author.name : "Research Author",
    designation: "Research Author",
    teamGroup: "none",
    displayOrder: 999,
    showOnHomepage: false,
    isFoundingMember: false,
    affiliation: typeof author.affiliation === "string" ? author.affiliation : "",
    bio: typeof author.bio === "string" ? author.bio : "",
    researchInterests: [],
    photoUrl: typeof author.photoUrl === "string" ? author.photoUrl : "",
    scholarLink: typeof author.scholarLink === "string" ? author.scholarLink : "",
    linkedinUrl: typeof author.linkedinUrl === "string" ? author.linkedinUrl : "",
    researchGateUrl:
      typeof author.researchGateUrl === "string" ? author.researchGateUrl : "",
    orcidUrl: typeof author.orcidUrl === "string" ? author.orcidUrl : "",
    websiteUrl: typeof author.websiteUrl === "string" ? author.websiteUrl : "",
    publicEmail: "",
    role: "member",
    lead:
      rawLead && typeof rawLead === "object" && rawLead._id
        ? {
            _id: String(rawLead._id),
            displayName:
              typeof rawLead.displayName === "string"
                ? rawLead.displayName
                : undefined,
            designation:
              typeof rawLead.designation === "string"
                ? rawLead.designation
                : undefined,
            photoUrl:
              typeof rawLead.photoUrl === "string" ? rawLead.photoUrl : undefined,
            scholarLink:
              typeof rawLead.scholarLink === "string"
                ? rawLead.scholarLink
                : undefined,
          }
        : null,
  };
}

export function doesPublicationMatchUser(
  authorsStr: string,
  subject: {
    _id: unknown;
    displayName?: string | null;
    name?: string | null;
    scholarLink?: string;
  }
): boolean {
  const subjectId = String(subject._id);
  const subjectNameKey = normalizeNameKey(subject.displayName ?? subject.name);
  const subjectScholar = (subject.scholarLink || "").trim().toLowerCase();
  const authors = parseStoredAuthors(authorsStr);

  return authors.some((a) => {
    if (a.userId && String(a.userId) === subjectId) return true;
    if (a.authorId && String(a.authorId) === subjectId) return true;
    if (
      subjectScholar &&
      a.scholarLink &&
      a.scholarLink.trim().toLowerCase() === subjectScholar
    ) {
      return true;
    }
    return Boolean(subjectNameKey && normalizeNameKey(a.name) === subjectNameKey);
  });
}

export async function getPublicTeam(): Promise<TeamDirectoryResponse> {
  await connectDB();
  const users = await User.find({}, PUBLIC_PROFILE_FIELDS)
    .sort({ displayOrder: 1, displayName: 1 })
    .lean();

  const groups = groupHomepageUsers(
    users as unknown as Array<Record<string, unknown>>
  );
  const foundingMembers = (users as unknown as Array<Record<string, unknown>>)
    .filter((u) => Boolean(u.isFoundingMember))
    .sort(
      (a, b) =>
        (typeof a.displayOrder === "number" ? a.displayOrder : 100) -
        (typeof b.displayOrder === "number" ? b.displayOrder : 100)
    )
    .map(serializePublicUser);

  return {
    groups,
    foundingMembers,
    totalProfiles: Object.values(groups).reduce((sum, list) => sum + list.length, 0),
    totalUsers: users.length,
  };
}

export async function getPublicProfileById(id: string) {
  await connectDB();
  const user = await User.findById(id)
    .select(PUBLIC_PROFILE_FIELDS)
    .populate("lead", "_id displayName designation photoUrl scholarLink")
    .lean();

  const author = !user
    ? await Author.findById(id)
        .select(
          "_id name affiliation bio photoUrl scholarLink linkedinUrl researchGateUrl orcidUrl websiteUrl lead"
        )
        .populate("lead", "_id displayName designation photoUrl scholarLink")
        .lean()
    : null;

  if (!user && !author) return null;

  const subject = (user || author) as unknown as {
    _id: unknown;
    displayName?: string | null;
    name?: string | null;
    scholarLink?: string;
  };

  const [pubs, allUsers, allAuthors, teamMembers] = await Promise.all([
    Publication.find({ status: "approved" })
      .select("-createdBy")
      .sort({ createdAt: -1 })
      .lean(),
    User.find({}, "_id displayName scholarLink").lean(),
    Author.find({}, "_id name scholarLink").lean(),
    user
      ? User.find({ lead: user._id }, "_id displayName designation photoUrl scholarLink")
          .sort({ displayOrder: 1, displayName: 1 })
          .lean()
      : Promise.resolve([]),
  ]);

  const matchedPubs = pubs
    .filter((pub) => doesPublicationMatchUser(pub.authors, subject))
    .map((doc) => ({
      _id: String(doc._id),
      meta: doc.meta || "",
      title: doc.title,
      authors: enrichAuthorsString(doc.authors, allUsers, allAuthors),
      description: doc.description || "",
      tag: doc.tag || "",
      link: doc.link || "",
      linkLabel: doc.linkLabel || "",
      quarter: doc.quarter || "Other",
      publisher: doc.publisher || "Other",
      scopusIndexed: Boolean(doc.scopusIndexed),
      status: doc.status || "approved",
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : String(doc.createdAt || ""),
    }));

  return {
    profile: user
      ? serializePublicUser(user as unknown as Record<string, unknown>)
      : serializePublicAuthor(author as unknown as Record<string, unknown>),
    publications: matchedPubs,
    teamMembers: teamMembers.map((m) => ({
      _id: String(m._id),
      displayName: m.displayName || "Member",
      designation: m.designation || "Lab Member",
      photoUrl: m.photoUrl || "",
      scholarLink: m.scholarLink || "",
    })),
  };
}

export async function getAuthorDirectoryEntries(): Promise<AuthorDirectoryItem[]> {
  await connectDB();
  const [users, authors] = await Promise.all([
    User.find(
      {},
      "_id displayName designation affiliation bio photoUrl scholarLink linkedinUrl researchGateUrl role teamGroup"
    )
      .sort({ displayName: 1, email: 1 })
      .lean(),
    Author.find(
      {},
      "_id name affiliation bio photoUrl scholarLink linkedinUrl researchGateUrl"
    )
      .sort({ name: 1 })
      .lean(),
  ]);

  const entries: AuthorDirectoryItem[] = [];
  for (const u of users) {
    const name = (u.displayName || "").trim();
    if (!name) continue;
    entries.push({
      key: `user:${String(u._id)}`,
      source: "user",
      userId: String(u._id),
      name,
      affiliation: u.affiliation || "",
      designation: u.designation || u.role || "",
      bio: u.bio || "",
      photoUrl: u.photoUrl || "",
      scholarLink: u.scholarLink || "",
      linkedinUrl: u.linkedinUrl || "",
      researchGateUrl: u.researchGateUrl || "",
    });
  }
  for (const a of authors) {
    const name = (a.name || "").trim();
    if (!name) continue;
    entries.push({
      key: `author:${String(a._id)}`,
      source: "author",
      authorId: String(a._id),
      name,
      affiliation: a.affiliation || "",
      designation: "External Author",
      bio: a.bio || "",
      photoUrl: a.photoUrl || "",
      scholarLink: a.scholarLink || "",
      linkedinUrl: a.linkedinUrl || "",
      researchGateUrl: a.researchGateUrl || "",
    });
  }
  return entries;
}

async function resolveAuthorsWithStats(
  authorsValue: string,
  ownerLeadId: unknown = null
): Promise<{ serialized: string; authorsCreated: number }> {
  const parsed = parseStoredAuthors(authorsValue);
  if (parsed.length === 0) {
    return { serialized: authorsValue, authorsCreated: 0 };
  }

  const [users, authors] = await Promise.all([
    User.find({}, "_id displayName scholarLink").lean(),
    Author.find({}, "_id name scholarLink").lean(),
  ]);

  const userById = new Map<string, { _id: unknown; scholarLink?: string }>();
  const userByName = new Map<string, { _id: unknown; scholarLink?: string }>();
  const userByScholar = new Map<string, { _id: unknown; scholarLink?: string }>();
  for (const u of users) {
    userById.set(String(u._id), u);
    const key = normalizeNameKey(u.displayName);
    if (key) userByName.set(key, u);
    const sch = (u.scholarLink || "").trim().toLowerCase();
    if (sch) userByScholar.set(sch, u);
  }

  const authorById = new Map<string, { _id: unknown; scholarLink?: string }>();
  const authorByName = new Map<string, { _id: unknown; scholarLink?: string }>();
  const authorByScholar = new Map<string, { _id: unknown; scholarLink?: string }>();
  for (const a of authors) {
    authorById.set(String(a._id), a);
    const key = normalizeNameKey(a.name);
    if (key) authorByName.set(key, a);
    const sch = (a.scholarLink || "").trim().toLowerCase();
    if (sch) authorByScholar.set(sch, a);
  }

  let authorsCreated = 0;
  const updated: ParsedAuthorEntry[] = [];

  for (const entry of parsed) {
    const key = normalizeNameKey(entry.name);
    const schKey = (entry.scholarLink || "").trim().toLowerCase();

    const existingUser =
      (entry.userId ? userById.get(entry.userId) : undefined) ||
      userByName.get(key) ||
      (schKey ? userByScholar.get(schKey) : undefined) ||
      null;

    if (existingUser) {
      if (!existingUser.scholarLink && entry.scholarLink) {
        await User.findByIdAndUpdate(existingUser._id, {
          scholarLink: entry.scholarLink,
        });
        existingUser.scholarLink = entry.scholarLink;
      }
      updated.push({
        name: entry.name,
        scholarLink: existingUser.scholarLink || entry.scholarLink || "",
        profileId: String(existingUser._id),
        userId: String(existingUser._id),
      });
      continue;
    }

    const existingAuthor =
      (entry.authorId ? authorById.get(entry.authorId) : undefined) ||
      authorByName.get(key) ||
      (schKey ? authorByScholar.get(schKey) : undefined) ||
      null;

    if (existingAuthor) {
      if (!existingAuthor.scholarLink && entry.scholarLink) {
        await Author.findByIdAndUpdate(existingAuthor._id, {
          scholarLink: entry.scholarLink,
        });
        existingAuthor.scholarLink = entry.scholarLink;
      }
      updated.push({
        name: entry.name,
        scholarLink: existingAuthor.scholarLink || entry.scholarLink || "",
        profileId: String(existingAuthor._id),
        authorId: String(existingAuthor._id),
      });
      continue;
    }

    const created = await Author.create({
      lead: ownerLeadId ? String(ownerLeadId) : null,
      name: entry.name,
      scholarLink: entry.scholarLink || "",
    });
    authorsCreated += 1;
    authorById.set(String(created._id), created);
    if (key) authorByName.set(key, created);
    if (schKey) authorByScholar.set(schKey, created);

    updated.push({
      name: entry.name,
      scholarLink: created.scholarLink || entry.scholarLink || "",
      profileId: String(created._id),
      authorId: String(created._id),
    });
  }

  return {
    serialized: JSON.stringify(updated),
    authorsCreated,
  };
}

export async function syncAuthorsFromPublicationPayload(
  authorsValue: string,
  ownerLeadId: unknown = null
): Promise<string> {
  const res = await resolveAuthorsWithStats(authorsValue, ownerLeadId);
  return res.serialized;
}

export async function syncAllExistingPublicationsToProfiles() {
  await connectDB();
  const pubs = await Publication.find({});
  let publicationsScanned = 0;
  let publicationsUpdated = 0;
  let authorsCreated = 0;

  for (const pub of pubs) {
    publicationsScanned += 1;
    const { serialized, authorsCreated: createdNow } =
      await resolveAuthorsWithStats(pub.authors, pub.createdBy || null);
    authorsCreated += createdNow;
    if (serialized && serialized !== pub.authors) {
      pub.authors = serialized;
      await pub.save();
      publicationsUpdated += 1;
    }
  }

  return { publicationsScanned, publicationsUpdated, authorsCreated };
}

export async function mergeExistingUserIntoProfile({
  sourceUser,
  targetUser,
  updates,
  requestUserId,
  rootAdminEmail,
}: {
  sourceUser: Record<string, unknown>;
  targetUser: Record<string, unknown>;
  updates: Record<string, unknown>;
  requestUserId?: unknown;
  rootAdminEmail: string;
}): Promise<
  | { error: { status: number; message: string } }
  | {
      updates: Record<string, unknown>;
      mergedFrom: { _id: string; email?: string; displayName?: string };
    }
> {
  const sourceEmail =
    typeof sourceUser.email === "string"
      ? sourceUser.email.trim().toLowerCase()
      : "";
  if (sourceEmail === rootAdminEmail) {
    return {
      error: {
        status: 403,
        message:
          "Cannot merge or delete the protected root admin account. Edit that profile directly.",
      },
    };
  }
  if (requestUserId && String(sourceUser._id) === String(requestUserId)) {
    return {
      error: {
        status: 403,
        message: "Cannot merge or delete your own signed-in account.",
      },
    };
  }

  const sourceIdStr = String(sourceUser._id);
  const targetIdStr = String(targetUser._id);
  const sourceId = new Types.ObjectId(sourceIdStr);
  const targetId = new Types.ObjectId(targetIdStr);

  const mergedUpdates = buildMergedProfileUpdates(sourceUser, targetUser, updates);

  await Promise.all([
    User.updateMany({ lead: sourceId }, { $set: { lead: targetId } }),
    Author.updateMany({ lead: sourceId }, { $set: { lead: targetId } }),
    Publication.updateMany(
      { createdBy: sourceId },
      { $set: { createdBy: targetId } }
    ),
    DirectorCalendarEvent.updateMany(
      { createdBy: sourceId },
      { $set: { createdBy: targetId } }
    ),
    Conference.updateMany({ lead: sourceId }, { $set: { lead: targetId } }),
    Conference.updateMany(
      { authors: sourceId },
      { $addToSet: { authors: targetId } }
    ),
  ]);

  await Conference.updateMany(
    { authors: sourceId },
    { $pull: { authors: sourceId } }
  );

  const pubsWithAuthor = await Publication.find({
    authors: { $regex: sourceIdStr },
  });
  for (const pub of pubsWithAuthor) {
    const parsed = parseStoredAuthors(pub.authors);
    if (parsed.length === 0) continue;
    let changed = false;
    const remapped = parsed.map((entry) => {
      if (entry.userId === sourceIdStr) {
        changed = true;
        return { ...entry, userId: targetIdStr };
      }
      return entry;
    });
    if (changed) {
      pub.authors = JSON.stringify(remapped);
      await pub.save();
    }
  }

  await User.findByIdAndDelete(sourceId);

  return {
    updates: mergedUpdates,
    mergedFrom: {
      _id: sourceIdStr,
      email: typeof sourceUser.email === "string" ? sourceUser.email : undefined,
      displayName:
        typeof sourceUser.displayName === "string"
          ? sourceUser.displayName
          : undefined,
    },
  };
}

export async function syncDefaultTeamProfiles() {
  await connectDB();
  let created = 0;
  let updated = 0;

  for (const item of DEFAULT_TEAM_PROFILES) {
    const targetEmail = (item.email || item.placeholderEmail).toLowerCase();
    const escapedName = item.displayName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    let user = await User.findOne({ email: targetEmail });
    if (!user) {
      user = await User.findOne({
        displayName: { $regex: new RegExp(`^${escapedName}$`, "i") },
      });
    }

    if (user) {
      let dirty = false;
      if (!user.displayName) {
        user.displayName = item.displayName;
        dirty = true;
      }
      if (!user.designation) {
        user.designation = item.designation;
        dirty = true;
      }
      if (!user.teamGroup || user.teamGroup === "none") {
        user.teamGroup = item.teamGroup;
        dirty = true;
      }
      if (user.displayOrder === undefined || user.displayOrder === 100) {
        user.displayOrder = item.displayOrder;
        dirty = true;
      }
      if (!user.isFoundingMember && item.isFoundingMember) {
        user.isFoundingMember = true;
        dirty = true;
      }
      if (!user.affiliation && item.affiliation) {
        user.affiliation = item.affiliation;
        dirty = true;
      }
      if (!user.photoUrl && item.photoUrl) {
        user.photoUrl = item.photoUrl;
        dirty = true;
      }
      if (dirty) {
        await user.save();
        updated += 1;
      }
    } else {
      await User.create({
        email: targetEmail,
        displayName: item.displayName,
        designation: item.designation,
        role: item.role,
        teamGroup: item.teamGroup,
        displayOrder: item.displayOrder,
        showOnHomepage: item.showOnHomepage,
        isFoundingMember: item.isFoundingMember,
        affiliation: item.affiliation || "",
        photoUrl: item.photoUrl || "",
        uid: `manual-seed-${item.teamGroup}-${item.displayOrder}`,
      });
      created += 1;
    }
  }

  const total = await User.countDocuments({ showOnHomepage: true });
  const pubSync = await syncAllExistingPublicationsToProfiles();
  return { created, updated, total, ...pubSync };
}
