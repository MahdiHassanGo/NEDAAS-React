"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  BookUser,
  Calendar,
  ClipboardCheck,
  Eye,
  EyeOff,
  FilePlus2,
  GraduationCap,
  RefreshCw,
  Trash2,
  Upload,
  UserCheck,
  UserCircle,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import Layout from "@/components/Layout";
import { ProfileEditor } from "@/components/ProfileEditor";
import {
  PublicationAuthorsEditor,
  parseAuthorsToRows,
  serializeAuthorRows,
  type AuthorRowInput,
} from "@/components/PublicationAuthorsEditor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AuthorsList } from "@/components/AuthorsList";
import { ResearcherSocialLogos } from "@/components/SocialBrandIcons";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import {
  getAllUsers,
  updateUserRole,
  createManualUser,
  deleteUser,
  createPublication,
  getAllPublications,
  updatePublicationStatus,
  updatePublication,
  updateUser,
  getAllTeams,
  assignMemberToLead,
  updateMemberInfo,
  getAllConferences,
  removeMemberFromLead,
  createConferenceForLead,
  updateConferenceByAdmin,
  deleteConferenceByAdmin,
  getAllAuthors,
  createAuthorByAdmin,
  updateAuthorByAdmin,
  deleteAuthorByAdmin,
  getAdminAuthorDirectory,
  syncAuthorsFromPublications,
  syncDefaultTeamProfiles,
  type AuthorDirectoryDto,
  type AuthorDto,
  type ConferenceDto,
  type PublicationDto,
  type TeamGroup,
  type TeamGroupDto,
  type UserDto,
  type UserRole,
} from "@/lib/api";
import { resizePhotoFileToDataUrl } from "@/lib/photoUpload";
import { TEAM_GROUPS } from "@/lib/teamDefaults";
import { safePhotoUrl, safeUrl } from "@/lib/safeUrl";

const ROLES: UserRole[] = ["member", "lead", "advisor", "director", "admin"];
const ROOT_ADMIN_EMAIL = "mahdiasif78@gmail.com";

const TEAM_GROUP_LABELS: Record<TeamGroup, string> = {
  director: "Lab Director",
  deputy_director: "Deputy Director",
  advisor: "Senior Researcher / Advisor",
  lead: "Research Lead",
  associate: "Research Associate",
  hrm: "Operations — HRM & Events",
  pr: "Operations — Public Relations",
  it: "Operations — IT",
  member: "Lab Member",
  none: "Auto (by Role)",
};

const EMPTY_USER_FORM = {
  displayName: "",
  email: "",
  mobile: "",
  studentId: "",
  studentEmail: "",
  role: "member" as UserRole,
  designation: "",
  teamGroup: "none" as TeamGroup,
  displayOrder: 100,
  showOnHomepage: false,
  isFoundingMember: false,
  affiliation: "",
  bio: "",
  researchInterests: "",
  photoUrl: "",
  scholarLink: "",
  linkedinUrl: "",
  researchGateUrl: "",
  orcidUrl: "",
  websiteUrl: "",
  publicEmail: "",
};

const EMPTY_AUTHOR_FORM = {
  name: "",
  email: "",
  affiliation: "",
  bio: "",
  photoUrl: "",
  scholarLink: "",
  linkedinUrl: "",
  researchGateUrl: "",
  orcidUrl: "",
  websiteUrl: "",
  leadId: "",
};

interface ConfEditState {
  name?: string;
  title: string;
  date: string;
  link: string;
  status: ConferenceDto["status"];
  leadId?: string;
  authorIds?: string[];
  extraAuthorIds?: string[];
}

export default function AdminDashboardPage() {
  const { firebaseUser } = useAuth();
  const [activeSection, setActiveSection] = useState("addUser");

  const [users, setUsers] = useState<UserDto[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [userActionMessage, setUserActionMessage] = useState<string | null>(null);

  const [manualEmail, setManualEmail] = useState("");
  const [manualName, setManualName] = useState("");
  const [manualRole, setManualRole] = useState<UserRole>("member");
  const [manualDesignation, setManualDesignation] = useState("");
  const [manualTeamGroup, setManualTeamGroup] = useState<TeamGroup>("none");
  const [manualScholarLink, setManualScholarLink] = useState("");
  const [syncingDefaults, setSyncingDefaults] = useState(false);
  const [teamVisibilityFilter, setTeamVisibilityFilter] = useState<
    "all" | "shown" | "hidden"
  >("all");
  const [teamSearchQuery, setTeamSearchQuery] = useState("");
  const [togglingTeamUserId, setTogglingTeamUserId] = useState<string | null>(
    null
  );

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingUserForm, setEditingUserForm] = useState(EMPTY_USER_FORM);
  const [userModalError, setUserModalError] = useState<string | null>(null);
  const [syncingPublications, setSyncingPublications] = useState(false);
  const [userEditLoading, setUserEditLoading] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const [pubForm, setPubForm] = useState({
    meta: "",
    title: "",
    authors: "",
    description: "",
    tag: "",
    quarter: "Other",
    publisher: "Other",
    scopusIndexed: false,
    link: "",
    linkLabel: "View article",
  });
  const [pubMessage, setPubMessage] = useState<string | null>(null);
  const [pubError, setPubError] = useState<string | null>(null);
  const [pubLoading, setPubLoading] = useState(false);

  const [pubAuthors, setPubAuthors] = useState<AuthorRowInput[]>([
    { name: "", scholarLink: "" },
  ]);
  const [editAuthors, setEditAuthors] = useState<AuthorRowInput[]>([]);
  const [authorDirectory, setAuthorDirectory] = useState<AuthorDirectoryDto[]>([]);

  const [publications, setPublications] = useState<PublicationDto[]>([]);
  const [publicationsLoading, setPublicationsLoading] = useState(true);
  const [publicationsError, setPublicationsError] = useState<string | null>(null);
  const [reviewMessage, setReviewMessage] = useState<string | null>(null);
  const [editingPub, setEditingPub] = useState<PublicationDto | null>(null);
  const [editForm, setEditForm] = useState({
    meta: "",
    title: "",
    authors: "",
    description: "",
    tag: "",
    quarter: "Other",
    publisher: "Other",
    scopusIndexed: false,
    link: "",
    linkLabel: "View article",
  });
  const [editLoading, setEditLoading] = useState(false);

  const [teams, setTeams] = useState<TeamGroupDto[]>([]);
  const [teamsLoading, setTeamsLoading] = useState(true);
  const [teamsError, setTeamsError] = useState<string | null>(null);

  const [allConfs, setAllConfs] = useState<ConferenceDto[]>([]);
  const [allConfsLoading, setAllConfsLoading] = useState(true);
  const [allConfsError, setAllConfsError] = useState<string | null>(null);

  const [memberForm, setMemberForm] = useState({
    leadId: "",
    name: "",
    email: "",
    mobile: "",
    studentId: "",
    studentEmail: "",
  });
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberMessage, setMemberMessage] = useState<string | null>(null);
  const [memberError, setMemberError] = useState<string | null>(null);

  const [memberEdits, setMemberEdits] = useState<
    Record<
      string,
      { displayName: string; mobile: string; studentId: string; studentEmail: string }
    >
  >({});
  const [memberEditSaving, setMemberEditSaving] = useState(false);
  const [openLeadForMemberForm, setOpenLeadForMemberForm] = useState<string | null>(null);

  const [openLeadForNewConf, setOpenLeadForNewConf] = useState<string | null>(null);
  const [newConfForm, setNewConfForm] = useState({
    leadId: "",
    title: "",
    date: "",
    link: "",
    status: "submitted" as ConferenceDto["status"],
  });
  const [newConfSaving, setNewConfSaving] = useState(false);
  const [newConfError, setNewConfError] = useState<string | null>(null);
  const [newConfMessage, setNewConfMessage] = useState<string | null>(null);

  const [confEdits, setConfEdits] = useState<Record<string, ConfEditState>>({});
  const [confEditSaving, setConfEditSaving] = useState(false);
  const [confEditError, setConfEditError] = useState<string | null>(null);

  const [allAuthors, setAllAuthors] = useState<AuthorDto[]>([]);
  const [allAuthorsLoading, setAllAuthorsLoading] = useState(true);
  const [allAuthorsError, setAllAuthorsError] = useState<string | null>(null);

  const [authorForm, setAuthorForm] = useState(EMPTY_AUTHOR_FORM);
  const [authorSaving, setAuthorSaving] = useState(false);
  const [authorMessage, setAuthorMessage] = useState<string | null>(null);
  const [authorError, setAuthorError] = useState<string | null>(null);
  const [showAuthorForm, setShowAuthorForm] = useState(false);
  const [editingAuthorId, setEditingAuthorId] = useState<string | null>(null);

  const refreshUsers = async () => {
    if (!firebaseUser) return;
    try {
      setUsersLoading(true);
      setUsersError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getAllUsers(idToken);
      setUsers(data);
    } catch (err) {
      console.error("Failed to load users:", err);
      setUsersError(err instanceof Error ? err.message : "Failed to load users");
    } finally {
      setUsersLoading(false);
    }
  };

  const refreshPublications = async () => {
    if (!firebaseUser) return;
    try {
      setPublicationsLoading(true);
      setPublicationsError(null);
      setReviewMessage(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getAllPublications(idToken);
      setPublications(data);
    } catch (err) {
      console.error("Failed to load publications:", err);
      setPublicationsError(
        err instanceof Error ? err.message : "Failed to load publications"
      );
    } finally {
      setPublicationsLoading(false);
    }
  };

  const refreshTeams = async () => {
    if (!firebaseUser) return;
    try {
      setTeamsLoading(true);
      setTeamsError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getAllTeams(idToken);
      setTeams(data);
    } catch (err) {
      console.error("Failed to load teams:", err);
      setTeamsError(err instanceof Error ? err.message : "Failed to load teams");
    } finally {
      setTeamsLoading(false);
    }
  };

  const refreshAllConferences = async () => {
    if (!firebaseUser) return;
    try {
      setAllConfsLoading(true);
      setAllConfsError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getAllConferences(idToken);
      setAllConfs(data);
    } catch (err) {
      console.error("Failed to load conferences:", err);
      setAllConfsError(
        err instanceof Error ? err.message : "Failed to load conferences"
      );
    } finally {
      setAllConfsLoading(false);
    }
  };

  const refreshAllAuthors = async () => {
    if (!firebaseUser) return;
    try {
      setAllAuthorsLoading(true);
      setAllAuthorsError(null);
      const idToken = await firebaseUser.getIdToken();
      const [data, dir] = await Promise.all([
        getAllAuthors(idToken),
        getAdminAuthorDirectory(idToken).catch(() => []),
      ]);
      setAllAuthors(data);
      setAuthorDirectory(dir);
    } catch (err) {
      console.error("Failed to load authors:", err);
      setAllAuthorsError(
        err instanceof Error ? err.message : "Failed to load authors"
      );
    } finally {
      setAllAuthorsLoading(false);
    }
  };

  const refreshAuthorDirectory = async () => {
    if (!firebaseUser) return;
    try {
      const idToken = await firebaseUser.getIdToken();
      const dir = await getAdminAuthorDirectory(idToken);
      setAuthorDirectory(dir);
    } catch {
      // ignore non-fatal directory fetch
    }
  };

  useEffect(() => {
    if (!firebaseUser) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      if (activeSection === "addUser" || activeSection === "meetTeam") {
        refreshUsers();
      }
      if (activeSection === "addPublication") refreshAuthorDirectory();
      if (activeSection === "reviewPublication") {
        refreshPublications();
        refreshAuthorDirectory();
      }
      if (activeSection === "manageConferences") {
        refreshTeams();
        refreshAllConferences();
      }
      if (activeSection === "manageAuthors") {
        refreshTeams();
        refreshAllAuthors();
      }
      if (activeSection === "reviewInformation") {
        refreshTeams();
        refreshAllConferences();
        refreshAllAuthors();
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection, firebaseUser]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (!firebaseUser) return;
    try {
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      await updateUserRole(idToken, userId, newRole);
      setUserActionMessage(`Role updated to ${newRole}`);
      await refreshUsers();
    } catch (err) {
      console.error("Failed to update role:", err);
      setUserActionMessage(
        "Failed to update role: " + (err instanceof Error ? err.message : "")
      );
    }
  };

  const handleManualUserSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !manualEmail.trim()) return;

    try {
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      await createManualUser(idToken, {
        email: manualEmail.trim(),
        displayName: manualName.trim() || undefined,
        role: manualRole,
        designation: manualDesignation.trim() || undefined,
        teamGroup: manualTeamGroup,
        scholarLink: manualScholarLink.trim() || undefined,
      });
      setUserActionMessage(
        "User saved. New profiles stay hidden on Meet the Team until you click Show."
      );
      setManualEmail("");
      setManualName("");
      setManualRole("member");
      setManualDesignation("");
      setManualTeamGroup("none");
      setManualScholarLink("");
      await refreshUsers();
    } catch (err) {
      console.error("Failed to add user:", err);
      setUserActionMessage(
        "Failed to add user: " + (err instanceof Error ? err.message : "")
      );
    }
  };

  const handleSyncDefaults = async () => {
    if (!firebaseUser) return;
    try {
      setSyncingDefaults(true);
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      const res = await syncDefaultTeamProfiles(idToken);
      const pubPart =
        res.publicationsScanned !== undefined
          ? ` Mapped ${res.publicationsUpdated || 0}/${res.publicationsScanned} publications (${res.authorsCreated || 0} author profiles created).`
          : "";
      setUserActionMessage(
        `Team sync complete: ${res.created} created, ${res.updated} updated (${res.total} homepage profiles active).${pubPart}`
      );
      await Promise.all([
        refreshUsers(),
        refreshAllAuthors(),
        refreshAuthorDirectory(),
        refreshPublications(),
      ]);
    } catch (err) {
      setUserActionMessage(
        "Failed to sync default team: " + (err instanceof Error ? err.message : "")
      );
    } finally {
      setSyncingDefaults(false);
    }
  };

  const handleSyncPublicationsToAuthors = async () => {
    if (!firebaseUser) return;
    try {
      setSyncingPublications(true);
      setAuthorError(null);
      setAuthorMessage(null);
      const idToken = await firebaseUser.getIdToken();
      const res = await syncAuthorsFromPublications(idToken);
      setAuthorMessage(
        `Mapped ${res.publicationsUpdated} of ${res.publicationsScanned} existing publications and created ${res.authorsCreated} author profile(s).`
      );
      await Promise.all([
        refreshAllAuthors(),
        refreshAuthorDirectory(),
        refreshPublications(),
        refreshUsers(),
      ]);
    } catch (err) {
      setAuthorError(
        err instanceof Error ? err.message : "Failed to map existing publications"
      );
    } finally {
      setSyncingPublications(false);
    }
  };

  const startCreateTeamMember = (defaultGroup: TeamGroup = "member") => {
    setEditingUserId(null);
    setEditingUserForm({
      ...EMPTY_USER_FORM,
      teamGroup: defaultGroup,
      role:
        defaultGroup === "director" || defaultGroup === "deputy_director"
          ? "director"
          : defaultGroup === "advisor"
            ? "advisor"
            : defaultGroup === "lead"
              ? "lead"
              : "member",
      showOnHomepage: false,
    });
    setUserModalError(null);
    setUserActionMessage(null);
    setIsUserModalOpen(true);
  };

  const startEditUser = (u: UserDto) => {
    setEditingUserId(u._id);
    setEditingUserForm({
      displayName: u.displayName || "",
      email: u.email || "",
      mobile: u.mobile || "",
      studentId: u.studentId || "",
      studentEmail: u.studentEmail || "",
      role: ROLES.includes(u.role) ? u.role : "member",
      designation: u.designation || "",
      teamGroup: u.teamGroup || "none",
      displayOrder: typeof u.displayOrder === "number" ? u.displayOrder : 100,
      showOnHomepage: u.showOnHomepage !== false,
      isFoundingMember: Boolean(u.isFoundingMember),
      affiliation: u.affiliation || "",
      bio: u.bio || "",
      researchInterests: (u.researchInterests || []).join(", "),
      photoUrl: u.photoUrl || "",
      scholarLink: u.scholarLink || "",
      linkedinUrl: u.linkedinUrl || "",
      researchGateUrl: u.researchGateUrl || "",
      orcidUrl: u.orcidUrl || "",
      websiteUrl: u.websiteUrl || "",
      publicEmail: u.publicEmail || "",
    });
    setUserModalError(null);
    setUserActionMessage(null);
    setIsUserModalOpen(true);
  };

  const cancelEditUser = () => {
    setEditingUserId(null);
    setUserModalError(null);
    setIsUserModalOpen(false);
    setEditingUserForm(EMPTY_USER_FORM);
  };

  const handleEditUserChange = (
    field: keyof typeof EMPTY_USER_FORM,
    value: string | number | boolean
  ) => {
    setEditingUserForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUserModalPhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUserModalError(null);
      const dataUrl = await resizePhotoFileToDataUrl(file);
      handleEditUserChange("photoUrl", dataUrl);
    } catch (err) {
      setUserModalError(
        err instanceof Error ? err.message : "Failed to process image"
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSaveUserModal = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    try {
      setUserEditLoading(true);
      setUserModalError(null);
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();

      const trimmedPhoto = editingUserForm.photoUrl.trim();
      const normalizedPhoto = trimmedPhoto ? safePhotoUrl(trimmedPhoto) : "";
      if (trimmedPhoto && !normalizedPhoto) {
        throw new Error(
          "Photo must be an uploaded image, /Images/... path, or http(s) URL"
        );
      }

      const payload = {
        displayName: editingUserForm.displayName.trim(),
        email: editingUserForm.email.trim() || undefined,
        role: editingUserForm.role,
        designation: editingUserForm.designation,
        teamGroup: editingUserForm.teamGroup,
        displayOrder: Number.isFinite(Number(editingUserForm.displayOrder))
          ? Number(editingUserForm.displayOrder)
          : 100,
        showOnHomepage: editingUserForm.showOnHomepage,
        isFoundingMember: editingUserForm.isFoundingMember,
        affiliation: editingUserForm.affiliation,
        bio: editingUserForm.bio,
        researchInterests: editingUserForm.researchInterests,
        photoUrl: normalizedPhoto || "",
        scholarLink: editingUserForm.scholarLink,
        linkedinUrl: editingUserForm.linkedinUrl,
        researchGateUrl: editingUserForm.researchGateUrl,
        orcidUrl: editingUserForm.orcidUrl,
        websiteUrl: editingUserForm.websiteUrl,
        publicEmail: editingUserForm.publicEmail,
      };

      if (editingUserId) {
        const saved = await updateUser(idToken, editingUserId, {
          ...payload,
          mobile: editingUserForm.mobile,
          studentId: editingUserForm.studentId,
          studentEmail: editingUserForm.studentEmail,
        });
        setUserActionMessage(
          saved._mergedFrom
            ? `Profile updated, mapped "${saved.email}" onto this profile, and deleted duplicate account "${saved._mergedFrom.displayName || saved._mergedFrom.email}".`
            : "Profile updated successfully."
        );
      } else {
        if (!payload.displayName && !payload.email) {
          throw new Error("Please enter at least a Name or Email.");
        }
        await createManualUser(idToken, payload);
        setUserActionMessage("Team member added successfully.");
      }

      setEditingUserId(null);
      setIsUserModalOpen(false);
      await Promise.all([
        refreshUsers(),
        refreshAuthorDirectory(),
        refreshPublications(),
        refreshTeams(),
      ]);
    } catch (err) {
      console.error("Failed to save user/team member:", err);
      setUserModalError(
        err instanceof Error ? err.message : "Failed to save profile"
      );
    } finally {
      setUserEditLoading(false);
    }
  };

  const handleToggleMeetTeamVisibility = async (u: UserDto) => {
    if (!firebaseUser || togglingTeamUserId) return;
    const nextShow = u.showOnHomepage === false;
    const needsGroupAssign =
      nextShow &&
      (!u.teamGroup || u.teamGroup === "none") &&
      (u.role === "admin" || !ROLES.includes(u.role));
    const payload: Partial<{ showOnHomepage: boolean; teamGroup: TeamGroup }> =
      needsGroupAssign
        ? { showOnHomepage: true, teamGroup: "member" }
        : { showOnHomepage: nextShow };

    try {
      setTogglingTeamUserId(u._id);
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      const updated = await updateUser(idToken, u._id, payload);
      setUsers((prev) =>
        prev.map((item) => (item._id === u._id ? { ...item, ...updated } : item))
      );
      setUserActionMessage(
        `${u.displayName || u.email} will ${nextShow ? "now be shown" : "no longer appear"} on Meet the Team.`
      );
    } catch (err) {
      setUserActionMessage(
        "Failed to update Meet the Team visibility: " +
          (err instanceof Error ? err.message : "")
      );
    } finally {
      setTogglingTeamUserId(null);
    }
  };

  const handleQuickTeamGroupChange = async (
    u: UserDto,
    nextGroup: TeamGroup
  ) => {
    if (!firebaseUser || togglingTeamUserId) return;
    try {
      setTogglingTeamUserId(u._id);
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      const updated = await updateUser(idToken, u._id, { teamGroup: nextGroup });
      setUsers((prev) =>
        prev.map((item) => (item._id === u._id ? { ...item, ...updated } : item))
      );
      setUserActionMessage(
        `Updated section for "${u.displayName || u.email}" to ${TEAM_GROUP_LABELS[nextGroup] || nextGroup}.`
      );
    } catch (err) {
      setUserActionMessage(
        "Failed to update section: " + (err instanceof Error ? err.message : "")
      );
    } finally {
      setTogglingTeamUserId(null);
    }
  };

  const handleDeleteUser = async (u: UserDto) => {
    if (!firebaseUser) return;
    try {
      setUserActionMessage(null);
      const idToken = await firebaseUser.getIdToken();
      await deleteUser(idToken, u._id);
      setUserActionMessage(
        `Removed "${u.displayName || u.email}" from database.`
      );
      await Promise.all([refreshUsers(), refreshAuthorDirectory()]);
    } catch (err) {
      setUserActionMessage(
        "Failed to remove profile: " +
          (err instanceof Error ? err.message : "")
      );
    }
  };

  const handlePubChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPubForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePubSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setPubMessage(null);
    setPubError(null);

    try {
      setPubLoading(true);
      const idToken = await firebaseUser.getIdToken();

      const activeAuthors = pubAuthors.filter((a) => a.name.trim() !== "");
      if (activeAuthors.length === 0) {
        throw new Error("At least one author name is required.");
      }

      await createPublication(idToken, {
        ...pubForm,
        authors: serializeAuthorRows(activeAuthors),
      });

      setPubMessage("Publication added and approved successfully.");
      setPubForm({
        meta: "",
        title: "",
        authors: "",
        description: "",
        tag: "",
        link: "",
        linkLabel: "View article",
        quarter: "Other",
        publisher: "Other",
        scopusIndexed: false,
      });
      setPubAuthors([{ name: "", scholarLink: "" }]);
      await Promise.all([refreshAuthorDirectory(), refreshAllAuthors()]);
    } catch (err) {
      console.error("Failed to add publication:", err);
      setPubError(err instanceof Error ? err.message : "Failed to add publication");
    } finally {
      setPubLoading(false);
    }
  };

  const handleStatusChange = async (
    pubId: string,
    status: "pending" | "approved" | "rejected"
  ) => {
    if (!firebaseUser) return;
    try {
      setReviewMessage(null);
      setPublicationsError(null);
      const idToken = await firebaseUser.getIdToken();
      await updatePublicationStatus(idToken, pubId, status);
      setReviewMessage(`Publication marked as ${status}.`);
      await refreshPublications();
    } catch (err) {
      console.error("Failed to update publication status:", err);
      setPublicationsError(
        err instanceof Error ? err.message : "Failed to update status"
      );
    }
  };

  const handleEditClick = (pub: PublicationDto) => {
    setEditingPub(pub);
    setEditForm({
      meta: pub.meta || "",
      title: pub.title || "",
      authors: pub.authors || "",
      description: pub.description || "",
      tag: pub.tag || "",
      quarter: pub.quarter || "Other",
      publisher: pub.publisher || "Other",
      scopusIndexed: Boolean(pub.scopusIndexed),
      link: pub.link || "",
      linkLabel: pub.linkLabel || "View article",
    });

    setEditAuthors(parseAuthorsToRows(pub.authors));
    setReviewMessage(null);
    setPublicationsError(null);
  };

  const handleEditChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !editingPub) return;

    try {
      setEditLoading(true);
      setPublicationsError(null);
      const idToken = await firebaseUser.getIdToken();

      const activeAuthors = editAuthors.filter((a) => a.name.trim() !== "");
      if (activeAuthors.length === 0) {
        throw new Error("At least one author name is required.");
      }

      await updatePublication(idToken, editingPub._id, {
        ...editForm,
        authors: serializeAuthorRows(activeAuthors),
      });

      setReviewMessage("Publication updated successfully.");
      setEditingPub(null);
      await Promise.all([
        refreshPublications(),
        refreshAuthorDirectory(),
        refreshAllAuthors(),
      ]);
    } catch (err) {
      console.error("Failed to update publication:", err);
      setPublicationsError(
        err instanceof Error ? err.message : "Failed to update publication"
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleMemberFormChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMemberForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateMemberUnderLead = async (e: FormEvent) => {
    e.preventDefault();
    setMemberMessage(null);
    setMemberError(null);

    if (!firebaseUser) return;
    if (!memberForm.leadId || !memberForm.email.trim()) {
      setMemberError("Lead and email are required.");
      return;
    }

    try {
      setMemberSaving(true);
      const idToken = await firebaseUser.getIdToken();

      const createdUser = await createManualUser(idToken, {
        email: memberForm.email.trim(),
        displayName: memberForm.name.trim() || undefined,
        role: "member",
      });

      await updateMemberInfo(idToken, createdUser._id, {
        mobile: memberForm.mobile || undefined,
        studentId: memberForm.studentId || undefined,
        studentEmail:
          memberForm.studentEmail || memberForm.email.trim() || undefined,
      });

      await assignMemberToLead(idToken, {
        memberId: createdUser._id,
        leadId: memberForm.leadId,
      });

      setMemberMessage("Member created and assigned under the lead.");
      setMemberForm({
        leadId: "",
        name: "",
        email: "",
        mobile: "",
        studentId: "",
        studentEmail: "",
      });
      setOpenLeadForMemberForm(null);
      await refreshTeams();
    } catch (err) {
      console.error("Failed to create member under lead:", err);
      setMemberError(
        err instanceof Error ? err.message : "Failed to create member under lead."
      );
    } finally {
      setMemberSaving(false);
    }
  };

  const startEditMember = (m: TeamGroupDto["members"][number]) => {
    setMemberEdits((prev) => ({
      ...prev,
      [m._id]: {
        displayName: m.displayName || m.name || "",
        mobile: m.mobile || "",
        studentId: m.studentId || "",
        studentEmail: m.studentEmail || "",
      },
    }));
  };

  const handleMemberEditChange = (
    memberId: string,
    field: "displayName" | "mobile" | "studentId" | "studentEmail",
    value: string
  ) => {
    setMemberEdits((prev) => ({
      ...prev,
      [memberId]: {
        ...(prev[memberId] || {
          displayName: "",
          mobile: "",
          studentId: "",
          studentEmail: "",
        }),
        [field]: value,
      },
    }));
  };

  const handleSaveMemberEdit = async (memberId: string) => {
    if (!firebaseUser) return;
    const data = memberEdits[memberId];
    if (!data) return;

    setMemberEditSaving(true);
    setMemberError(null);
    setMemberMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await updateMemberInfo(idToken, memberId, data);
      setMemberMessage("Member details updated.");
      await refreshTeams();
      setMemberEdits((prev) => {
        const copy = { ...prev };
        delete copy[memberId];
        return copy;
      });
    } catch (err) {
      console.error("Failed to update member:", err);
      setMemberError(
        err instanceof Error ? err.message : "Failed to update member."
      );
    } finally {
      setMemberEditSaving(false);
    }
  };

  const handleAssignMemberClick = (leadId: string) => {
    setMemberForm((prev) => ({ ...prev, leadId }));
    setOpenLeadForMemberForm((prev) => (prev === leadId ? null : leadId));
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!firebaseUser) return;
    setMemberError(null);
    setMemberMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await removeMemberFromLead(idToken, memberId);
      setMemberMessage("Member removed from this lead.");
      await refreshTeams();
    } catch (err) {
      console.error("Failed to remove member:", err);
      setMemberError(
        err instanceof Error ? err.message : "Failed to remove member."
      );
    }
  };

  const handleNewConfChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setNewConfForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateConferenceForLead = async (
    e: FormEvent,
    leadId: string,
    team?: TeamGroupDto
  ) => {
    e.preventDefault();
    if (!firebaseUser) return;

    setNewConfError(null);
    setNewConfMessage(null);

    try {
      setNewConfSaving(true);
      const idToken = await firebaseUser.getIdToken();
      const authorIds =
        team?.members && team.members.length > 0
          ? team.members.map((m) => m._id)
          : [];

      await createConferenceForLead(idToken, {
        name: newConfForm.title,
        title: newConfForm.title,
        date: newConfForm.date,
        link: newConfForm.link,
        status: newConfForm.status,
        leadId,
        authorIds,
      });

      setNewConfMessage("Conference created for this lead.");
      setNewConfForm({
        leadId: "",
        title: "",
        date: "",
        link: "",
        status: "submitted",
      });
      setOpenLeadForNewConf(null);
      await refreshAllConferences();
    } catch (err) {
      console.error("Failed to create conference:", err);
      setNewConfError(
        err instanceof Error ? err.message : "Failed to create conference"
      );
    } finally {
      setNewConfSaving(false);
    }
  };

  const startEditConference = (conf: ConferenceDto) => {
    setConfEdits((prev) => ({
      ...prev,
      [conf._id]: {
        title: conf.title || "",
        date: conf.date ? conf.date.slice(0, 10) : "",
        link: conf.link || "",
        status: conf.status || "submitted",
      },
    }));
  };

  const handleConfEditChange = (
    confId: string,
    field: keyof ConfEditState,
    value: string
  ) => {
    setConfEdits((prev) => ({
      ...prev,
      [confId]: {
        ...(prev[confId] || {
          title: "",
          date: "",
          link: "",
          status: "submitted" as const,
        }),
        [field]: value,
      },
    }));
  };

  const handleSaveConfEdit = async (confId: string) => {
    if (!firebaseUser) return;
    const data = confEdits[confId];
    if (!data) return;

    setConfEditSaving(true);
    setConfEditError(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await updateConferenceByAdmin(
        idToken,
        confId,
        data as unknown as Record<string, unknown>
      );
      await refreshAllConferences();
      setConfEdits((prev) => {
        const copy = { ...prev };
        delete copy[confId];
        return copy;
      });
    } catch (err) {
      console.error("Failed to update conference:", err);
      setConfEditError(
        err instanceof Error ? err.message : "Failed to update conference"
      );
    } finally {
      setConfEditSaving(false);
    }
  };

  const handleSaveConferenceEdit = async (e: FormEvent | null, confId: string) => {
    if (e) e.preventDefault();
    await handleSaveConfEdit(confId);
  };

  const handleDeleteConference = async (confId: string) => {
    if (!firebaseUser) return;
    setConfEditError(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await deleteConferenceByAdmin(idToken, confId);
      await refreshAllConferences();
    } catch (err) {
      console.error("Failed to delete conference:", err);
      setConfEditError(
        err instanceof Error ? err.message : "Failed to delete conference"
      );
    }
  };

  const handleCreateAuthor = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setAuthorSaving(true);
    setAuthorError(null);
    setAuthorMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await createAuthorByAdmin(idToken, authorForm);
      setAuthorMessage("Author created successfully!");
      setAuthorForm(EMPTY_AUTHOR_FORM);
      setShowAuthorForm(false);
      await Promise.all([refreshAllAuthors(), refreshAuthorDirectory()]);
    } catch (err) {
      console.error("Failed to create author:", err);
      setAuthorError(err instanceof Error ? err.message : "Failed to create author");
    } finally {
      setAuthorSaving(false);
    }
  };

  const handleUpdateAuthor = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !editingAuthorId) return;
    setAuthorSaving(true);
    setAuthorError(null);
    setAuthorMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await updateAuthorByAdmin(idToken, editingAuthorId, authorForm);
      setAuthorMessage("Author updated successfully!");
      setAuthorForm(EMPTY_AUTHOR_FORM);
      setEditingAuthorId(null);
      setShowAuthorForm(false);
      await Promise.all([
        refreshAllAuthors(),
        refreshAuthorDirectory(),
        refreshPublications(),
      ]);
    } catch (err) {
      console.error("Failed to update author:", err);
      setAuthorError(err instanceof Error ? err.message : "Failed to update author");
    } finally {
      setAuthorSaving(false);
    }
  };

  const handleDeleteAuthor = async (authorId: string) => {
    if (!firebaseUser) return;
    setAuthorError(null);
    setAuthorMessage(null);

    try {
      const idToken = await firebaseUser.getIdToken();
      await deleteAuthorByAdmin(idToken, authorId);
      setAuthorMessage("Author deleted successfully!");
      await refreshAllAuthors();
    } catch (err) {
      console.error("Failed to delete author:", err);
      setAuthorError(err instanceof Error ? err.message : "Failed to delete author");
    }
  };

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <Layout>
        <DashboardShell
          title="Admin Panel"
          items={[
            { id: "addUser", label: "Add User", icon: UserPlus },
            { id: "meetTeam", label: "Meet the Team", icon: UserCheck },
            { id: "addPublication", label: "Add Publication", icon: FilePlus2 },
            { id: "reviewPublication", label: "Review Publication", icon: ClipboardCheck },
            { id: "manageConferences", label: "Manage Conferences", icon: Calendar },
            { id: "manageAuthors", label: "Manage Authors", icon: BookUser },
            { id: "reviewInformation", label: "Manage Team", icon: Users },
            { id: "profile", label: "My Profile", icon: UserCircle },
          ]}
          activeSection={activeSection}
          onSelect={setActiveSection}
        >
          {activeSection === "profile" && <ProfileEditor />}

          {activeSection === "meetTeam" && (
            <section>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Meet the Team
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    Select which profiles appear on the homepage Meet the Team directory, choose their section, or add and edit researcher details. Changes also feed the central author picker across publications.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    pill
                    onClick={handleSyncDefaults}
                    disabled={syncingDefaults}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncingDefaults ? "animate-spin" : ""}`}
                      strokeWidth={1.75}
                    />
                    {syncingDefaults ? "Syncing..." : "Sync Default Team & Map Papers"}
                  </Button>
                  <Button
                    size="sm"
                    pill
                    onClick={() => startCreateTeamMember("member")}
                  >
                    <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    Add Team Member
                  </Button>
                </div>
              </div>

              {userActionMessage && (
                <Alert tone="info" className="mb-4">
                  {userActionMessage}
                </Alert>
              )}

              {usersLoading && (
                <div className="text-sm text-inkMuted">Loading team members...</div>
              )}

              {!usersLoading && (() => {
                const shownCount = users.filter((u) => u.showOnHomepage !== false).length;
                const hiddenCount = users.length - shownCount;
                const query = teamSearchQuery.trim().toLowerCase();
                const filteredTeamUsers = [...users]
                  .filter((u) => {
                    const isShown = u.showOnHomepage !== false;
                    if (teamVisibilityFilter === "shown" && !isShown) return false;
                    if (teamVisibilityFilter === "hidden" && isShown) return false;
                    if (!query) return true;
                    const groupLabel = TEAM_GROUP_LABELS[u.teamGroup || "none"] || "";
                    return (
                      (u.displayName || "").toLowerCase().includes(query) ||
                      (u.email || "").toLowerCase().includes(query) ||
                      (u.designation || "").toLowerCase().includes(query) ||
                      groupLabel.toLowerCase().includes(query)
                    );
                  })
                  .sort((a, b) => {
                    const oa = typeof a.displayOrder === "number" ? a.displayOrder : 100;
                    const ob = typeof b.displayOrder === "number" ? b.displayOrder : 100;
                    if (oa !== ob) return oa - ob;
                    return (a.displayName || a.email || "").localeCompare(
                      b.displayName || b.email || ""
                    );
                  });

                return (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-surface p-3">
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { id: "all", label: `All (${users.length})` },
                            { id: "shown", label: `Shown (${shownCount})` },
                            { id: "hidden", label: `Hidden (${hiddenCount})` },
                          ] as const
                        ).map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setTeamVisibilityFilter(tab.id)}
                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                              teamVisibilityFilter === tab.id
                                ? "border-midTeal bg-midTeal text-white"
                                : "border-hairline bg-surfaceSubtle text-inkSecondary hover:text-ink"
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                      <Input
                        type="search"
                        value={teamSearchQuery}
                        onChange={(e) => setTeamSearchQuery(e.target.value)}
                        placeholder="Filter by name, email, or section..."
                        className="w-full sm:max-w-xs"
                      />
                    </div>

                    {filteredTeamUsers.length === 0 ? (
                      <Card className="p-6 text-center text-sm text-inkMuted">
                        No profiles match your current filter.
                      </Card>
                    ) : (
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {filteredTeamUsers.map((u) => {
                          const isRootAdmin = u.email === ROOT_ADMIN_EMAIL;
                          const groupKey: TeamGroup = u.teamGroup || "none";
                          const label = u.displayName || u.email || "Unnamed Member";
                          const isShown = u.showOnHomepage !== false;
                          const isBusy = togglingTeamUserId === u._id;
                          return (
                            <Card
                              key={u._id}
                              className={`flex flex-col gap-3 p-4 ${
                                isShown ? "" : "opacity-80"
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <Avatar
                                  src={u.photoUrl}
                                  name={label}
                                  size="sm"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Link
                                      href={`/profile/${u._id}`}
                                      className="truncate text-sm font-semibold text-ink hover:text-midTeal dark:hover:text-accentTeal"
                                    >
                                      {label}
                                    </Link>
                                    {u.isFoundingMember && (
                                      <Badge tone="info">Founding</Badge>
                                    )}
                                  </div>
                                  <div className="text-xs font-medium text-midTeal dark:text-accentTeal">
                                    {u.designation || u.role || "member"}
                                  </div>
                                  <div className="truncate text-[11px] text-inkMuted">
                                    {u.email}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={isShown}
                                  disabled={isBusy}
                                  onClick={() => handleToggleMeetTeamVisibility(u)}
                                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                                    isShown
                                      ? "border-midTeal/40 bg-midTeal/10 text-midTeal hover:bg-midTeal/15 dark:border-accentTeal/40 dark:bg-accentTeal/15 dark:text-accentTeal"
                                      : "border-hairline bg-surfaceSubtle text-inkMuted hover:border-midTeal/35 hover:text-ink"
                                  }`}
                                >
                                  {isShown ? (
                                    <>
                                      <Eye className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                                      <span>Shown on Meet the Team</span>
                                    </>
                                  ) : (
                                    <>
                                      <EyeOff className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                                      <span>Hidden — Click to Show</span>
                                    </>
                                  )}
                                </button>
                              </div>

                              <div>
                                <Select
                                  aria-label={`Homepage section for ${label}`}
                                  value={groupKey}
                                  disabled={isBusy}
                                  onChange={(e) =>
                                    handleQuickTeamGroupChange(
                                      u,
                                      e.target.value as TeamGroup
                                    )
                                  }
                                  className="text-xs"
                                >
                                  {TEAM_GROUPS.map((group) => (
                                    <option key={group} value={group}>
                                      {TEAM_GROUP_LABELS[group]}
                                    </option>
                                  ))}
                                </Select>
                              </div>

                              {u.affiliation && (
                                <p className="line-clamp-2 text-xs text-inkMuted">
                                  {u.affiliation}
                                </p>
                              )}

                              {u.bio && (
                                <p className="line-clamp-2 text-xs text-inkSecondary">
                                  {u.bio}
                                </p>
                              )}

                              <ResearcherSocialLogos
                                links={{
                                  scholarLink: u.scholarLink,
                                  linkedinUrl: u.linkedinUrl,
                                  researchGateUrl: u.researchGateUrl,
                                }}
                                variant="icon"
                              />

                              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                                <Link
                                  href={`/profile/${u._id}`}
                                  className="text-xs font-medium text-midTeal hover:underline dark:text-accentTeal"
                                >
                                  View Profile →
                                </Link>
                                <div className="flex gap-1.5">
                                  <Button
                                    variant="secondary"
                                    size="xs"
                                    onClick={() => startEditUser(u)}
                                  >
                                    Edit
                                  </Button>
                                  {!isRootAdmin && (
                                    <Button
                                      variant="danger"
                                      size="xs"
                                      onClick={() => handleDeleteUser(u)}
                                      title="Delete team member"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </section>
          )}

          {activeSection === "addUser" && (
            <section>
              <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    User Management
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    View registered users, manage roles, assign homepage teams,
                    or sync the default NEDAAS directory into the database.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  pill
                  onClick={handleSyncDefaults}
                  disabled={syncingDefaults}
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncingDefaults ? "animate-spin" : ""}`}
                    strokeWidth={1.75}
                  />
                  {syncingDefaults ? "Syncing..." : "Sync Lab Team to DB"}
                </Button>
              </div>

              {userActionMessage && (
                <Alert tone="info" className="mb-4">
                  {userActionMessage}
                </Alert>
              )}

              <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
                <Card className="p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-ink">
                      Registered Users
                    </h2>
                    <Button
                      variant="outline"
                      size="xs"
                      pill
                      onClick={refreshUsers}
                    >
                      Refresh
                    </Button>
                  </div>

                  {usersLoading && (
                    <div className="mt-3 text-sm text-inkMuted">
                      Loading users...
                    </div>
                  )}
                  {usersError && !usersLoading && (
                    <Alert tone="error" className="mt-3">
                      {usersError}
                    </Alert>
                  )}

                  {!usersLoading && !usersError && (
                    <div className="mt-4 overflow-x-auto">
                      <table className="min-w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-hairline text-xs uppercase tracking-wider text-inkMuted">
                            <th className="py-2.5 pr-4 font-semibold">Email</th>
                            <th className="py-2.5 pr-4 font-semibold">
                              Profile
                            </th>
                            <th className="py-2.5 pr-4 font-semibold">Role</th>
                            <th className="py-2.5 font-semibold">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((u) => {
                            const isRootAdmin = u.email === ROOT_ADMIN_EMAIL;
                            const validScholar = safeUrl(u.scholarLink);

                            return (
                              <tr
                                key={u._id}
                                className="border-b border-hairline/70 align-top"
                              >
                                <td className="py-3 pr-4 text-xs text-inkSecondary md:text-sm">
                                  <div>{u.email}</div>
                                  <div className="mt-1 flex flex-wrap gap-1">
                                    {u.teamGroup && u.teamGroup !== "none" && (
                                      <Badge tone="neutral">{u.teamGroup}</Badge>
                                    )}
                                    <Badge
                                      tone={
                                        u.showOnHomepage === false
                                          ? "warning"
                                          : "teal"
                                      }
                                    >
                                      {u.showOnHomepage === false
                                        ? "Hidden on Team"
                                        : "On Meet the Team"}
                                    </Badge>
                                  </div>
                                </td>
                                <td className="py-3 pr-4 text-xs md:text-sm">
                                  <div className="font-medium text-ink">
                                    {u.displayName || "—"}
                                  </div>
                                  {u.designation && (
                                    <div className="text-xs text-inkMuted">
                                      {u.designation}
                                    </div>
                                  )}
                                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <Link
                                      href={`/profile/${u._id}`}
                                      className="font-medium text-midTeal hover:underline dark:text-accentTeal"
                                    >
                                      View profile
                                    </Link>
                                    {validScholar && (
                                      <a
                                        href={validScholar}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-inkSecondary hover:text-midTeal dark:hover:text-accentTeal"
                                      >
                                        <GraduationCap
                                          className="h-3.5 w-3.5"
                                          strokeWidth={1.75}
                                        />
                                        Scholar
                                      </a>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 pr-4 text-xs capitalize text-ink md:text-sm">
                                  {isRootAdmin ? (
                                    <span className="inline-flex items-center gap-1.5">
                                      <span>admin</span>
                                      <Badge tone="warning">locked</Badge>
                                    </span>
                                  ) : (
                                    u.role || "member"
                                  )}
                                </td>
                                <td className="py-3">
                                  <div className="flex flex-wrap gap-1.5">
                                    {ROLES.map((r) => {
                                      const isCurrent = u.role === r;
                                      const disabled =
                                        isRootAdmin && r !== "admin";

                                      return (
                                        <button
                                          key={r}
                                          type="button"
                                          onClick={() =>
                                            !disabled &&
                                            handleRoleChange(u._id, r)
                                          }
                                          disabled={disabled}
                                          className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                            disabled
                                              ? "cursor-not-allowed border-hairline text-inkMuted opacity-55"
                                              : isCurrent
                                              ? "border-midTeal bg-midTeal text-white"
                                              : "border-midTeal/35 text-midTeal hover:bg-midTeal/10 dark:text-accentTeal"
                                          }`}
                                        >
                                          {r}
                                        </button>
                                      );
                                    })}

                                    <Button
                                      variant="secondary"
                                      size="xs"
                                      pill
                                      onClick={() => startEditUser(u)}
                                    >
                                      Edit
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                          {users.length === 0 && (
                            <tr>
                              <td
                                colSpan={4}
                                className="py-4 text-sm text-inkMuted"
                              >
                                No users found yet.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>

                <Card className="h-fit p-5">
                  <h2 className="mb-2 text-lg font-semibold text-ink">
                    Add User Manually
                  </h2>
                  <p className="mb-4 text-xs text-inkSecondary">
                    Pre-provision an account with its role, homepage team
                    group, and Google Scholar profile before first sign-in.
                  </p>
                  <form onSubmit={handleManualUserSubmit} className="space-y-3">
                    <div>
                      <FieldLabel>Email *</FieldLabel>
                      <Input
                        type="email"
                        value={manualEmail}
                        onChange={(e) => setManualEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel>Name (optional)</FieldLabel>
                      <Input
                        type="text"
                        value={manualName}
                        onChange={(e) => setManualName(e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel>Designation (optional)</FieldLabel>
                      <Input
                        type="text"
                        placeholder="e.g., Research Lead, Lab Member"
                        value={manualDesignation}
                        onChange={(e) => setManualDesignation(e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel>Homepage Team Group</FieldLabel>
                      <Select
                        value={manualTeamGroup}
                        onChange={(e) =>
                          setManualTeamGroup(e.target.value as TeamGroup)
                        }
                      >
                        {TEAM_GROUPS.map((group) => (
                          <option key={group} value={group}>
                            {group}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div>
                      <FieldLabel>Google Scholar URL or ID</FieldLabel>
                      <Input
                        type="text"
                        placeholder="https://scholar.google.com/citations?user=... or ID"
                        value={manualScholarLink}
                        onChange={(e) => setManualScholarLink(e.target.value)}
                      />
                    </div>
                    <div>
                      <FieldLabel>Role</FieldLabel>
                      <Select
                        value={manualRole}
                        onChange={(e) =>
                          setManualRole(e.target.value as UserRole)
                        }
                      >
                        {ROLES.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <Button type="submit" pill className="w-full">
                      Save User
                    </Button>
                  </form>
                </Card>
              </div>
            </section>
          )}

          {activeSection === "addPublication" && (
            <section>
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                Add Publication
              </h1>
              <p className="mt-1 mb-6 text-sm text-inkSecondary">
                Add or update NEDAAS publications. Pick existing lab researchers
                or authors to reuse their saved Google Scholar profiles
                automatically.
              </p>

              {pubMessage && (
                <Alert tone="success" className="mb-4 max-w-4xl">
                  {pubMessage}
                </Alert>
              )}
              {pubError && (
                <Alert tone="error" className="mb-4 max-w-4xl">
                  {pubError}
                </Alert>
              )}

              <Card className="max-w-4xl p-6 sm:p-7">
                <form onSubmit={handlePubSubmit} className="space-y-5">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <FieldLabel>Meta (e.g., 2025 • Journal)</FieldLabel>
                      <Input
                        type="text"
                        name="meta"
                        value={pubForm.meta}
                        onChange={handlePubChange}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel>Quarter</FieldLabel>
                      <Select
                        name="quarter"
                        value={pubForm.quarter}
                        onChange={handlePubChange}
                      >
                        <option value="Other">Other</option>
                        <option value="Q1">Q1</option>
                        <option value="Q2">Q2</option>
                        <option value="Q3">Q3</option>
                        <option value="Q4">Q4</option>
                      </Select>
                    </div>
                    <div>
                      <FieldLabel>Publisher</FieldLabel>
                      <Select
                        name="publisher"
                        value={pubForm.publisher}
                        onChange={handlePubChange}
                      >
                        <option value="Other">Other</option>
                        <option value="IEEE">IEEE</option>
                        <option value="Elsevier">Elsevier</option>
                        <option value="ACM Library">ACM Library</option>
                        <option value="AIP">AIP</option>
                        <option value="Springer">Springer</option>
                        <option value="Taylor Francis">Taylor Francis</option>
                      </Select>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-inkSecondary">
                      <input
                        type="checkbox"
                        name="scopusIndexed"
                        checked={pubForm.scopusIndexed}
                        onChange={(e) =>
                          setPubForm((prev) => ({
                            ...prev,
                            scopusIndexed: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 rounded border-hairline text-midTeal focus:ring-midTeal"
                      />
                      Indexed in Scopus
                    </label>
                  </div>

                  <div>
                    <FieldLabel>Title</FieldLabel>
                    <Input
                      type="text"
                      name="title"
                      value={pubForm.title}
                      onChange={handlePubChange}
                      required
                    />
                  </div>

                  <PublicationAuthorsEditor
                    authors={pubAuthors}
                    onChange={setPubAuthors}
                    directory={authorDirectory}
                  />

                  <div>
                    <FieldLabel>
                      Research Area Tag (e.g., Healthcare, Neural Engineering)
                    </FieldLabel>
                    <Input
                      type="text"
                      name="tag"
                      value={pubForm.tag}
                      onChange={handlePubChange}
                      required
                      placeholder="e.g., Neural Engineering, AI"
                    />
                  </div>

                  <div>
                    <FieldLabel>Description</FieldLabel>
                    <Textarea
                      name="description"
                      value={pubForm.description}
                      onChange={handlePubChange}
                      required
                      rows={3}
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-[2fr_1fr]">
                    <div>
                      <FieldLabel>Link (DOI / URL)</FieldLabel>
                      <Input
                        type="url"
                        name="link"
                        value={pubForm.link}
                        onChange={handlePubChange}
                        required
                      />
                    </div>
                    <div>
                      <FieldLabel>Link Label</FieldLabel>
                      <Input
                        type="text"
                        name="linkLabel"
                        value={pubForm.linkLabel}
                        onChange={handlePubChange}
                      />
                    </div>
                  </div>

                  <Button type="submit" disabled={pubLoading} pill>
                    {pubLoading ? "Saving..." : "Save Publication"}
                  </Button>
                </form>
              </Card>
            </section>
          )}

          {activeSection === "reviewPublication" && (
            <section>
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                Review Publication
              </h1>
              <p className="mt-1 mb-5 text-sm text-inkSecondary">
                Manage all publications in the system. You can approve, reject,
                or edit any entry. Only <span className="font-semibold text-ink">approved</span>{" "}
                publications appear on the homepage.
              </p>

              {reviewMessage && (
                <Alert tone="success" className="mb-4">
                  {reviewMessage}
                </Alert>
              )}
              {publicationsError && (
                <Alert tone="error" className="mb-4">
                  {publicationsError}
                </Alert>
              )}

              <Card className="p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h2 className="text-lg font-semibold text-ink">
                    All Publications
                  </h2>
                  <Button
                    variant="outline"
                    size="xs"
                    pill
                    onClick={refreshPublications}
                  >
                    Refresh
                  </Button>
                </div>

                {publicationsLoading && (
                  <div className="text-sm text-inkMuted">
                    Loading publications...
                  </div>
                )}

                {!publicationsLoading && publications.length === 0 && (
                  <div className="text-sm text-inkMuted">
                    No publications found in the database yet.
                  </div>
                )}

                {!publicationsLoading && publications.length > 0 && (
                  <div className="mt-3 overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-hairline text-xs uppercase tracking-wider text-inkMuted">
                          <th className="py-3 pr-4 font-semibold">Title &amp; Authors</th>
                          <th className="py-3 pr-4 font-semibold">Meta</th>
                          <th className="py-3 pr-4 font-semibold">Tag</th>
                          <th className="py-3 pr-4 font-semibold">Status</th>
                          <th className="py-3 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {publications.map((pub) => (
                          <tr
                            key={pub._id}
                            className={`border-b border-hairline/70 align-top transition-colors ${
                              editingPub?._id === pub._id
                                ? "bg-surfaceSubtle/70"
                                : ""
                            }`}
                          >
                            <td className="max-w-md py-3.5 pr-4">
                              <div className="line-clamp-2 font-semibold text-ink">
                                {pub.title}
                              </div>
                              <div className="mt-1 line-clamp-2 text-xs text-inkMuted">
                                <AuthorsList
                                  authorsStr={pub.authors}
                                  linkClassName="underline hover:text-midTeal dark:hover:text-accentTeal cursor-pointer"
                                  commaClassName="mr-1"
                                />
                              </div>
                            </td>
                            <td className="py-3.5 pr-4 text-xs text-inkSecondary">
                              {pub.meta}
                            </td>
                            <td className="py-3.5 pr-4 text-xs">
                              <Badge tone="teal">{pub.tag}</Badge>
                            </td>
                            <td className="py-3.5 pr-4 text-xs">
                              {pub.status === "approved" && (
                                <Badge tone="success">Approved</Badge>
                              )}
                              {pub.status === "pending" && (
                                <Badge tone="warning">Pending</Badge>
                              )}
                              {pub.status === "rejected" && (
                                <Badge tone="danger">Rejected</Badge>
                              )}
                            </td>
                            <td className="py-3.5">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(pub._id, "approved")
                                  }
                                  disabled={pub.status === "approved"}
                                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                    pub.status === "approved"
                                      ? "cursor-default border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/40 dark:text-emerald-300"
                                      : "border-emerald-500/60 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                                  }`}
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(pub._id, "rejected")
                                  }
                                  disabled={pub.status === "rejected"}
                                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                    pub.status === "rejected"
                                      ? "cursor-default border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300"
                                      : "border-red-500/60 text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/40"
                                  }`}
                                >
                                  Reject
                                </button>
                                <Button
                                  variant="outline"
                                  size="xs"
                                  pill
                                  onClick={() => handleEditClick(pub)}
                                >
                                  Edit
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>

              {editingPub && (
                <div
                  className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                  onClick={(e) => {
                    if (e.target === e.currentTarget) setEditingPub(null);
                  }}
                >
                  <Card className="max-h-[90vh] w-full max-w-4xl overflow-y-auto shadow-elevated">
                    <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-hairline bg-surface px-6 py-4 sm:px-7">
                      <div className="min-w-0">
                        <h2 className="text-xl font-semibold text-ink">
                          Edit Publication
                        </h2>
                        <p className="mt-1 truncate text-xs text-inkMuted">
                          {editingPub.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingPub(null)}
                        aria-label="Close edit publication modal"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-hairline text-inkMuted transition-colors hover:text-ink"
                      >
                        <X className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <form
                      onSubmit={handleEditSubmit}
                      className="space-y-5 p-6 text-sm sm:p-7"
                    >
                      {publicationsError && (
                        <Alert tone="error">{publicationsError}</Alert>
                      )}

                      <div className="grid gap-4 sm:grid-cols-3">
                        <div>
                          <FieldLabel>Meta (e.g., 2025 • Journal)</FieldLabel>
                          <Input
                            type="text"
                            name="meta"
                            value={editForm.meta}
                            onChange={handleEditChange}
                            required
                          />
                        </div>
                        <div>
                          <FieldLabel>Quarter</FieldLabel>
                          <Select
                            name="quarter"
                            value={editForm.quarter}
                            onChange={handleEditChange}
                          >
                            <option value="Other">Other</option>
                            <option value="Q1">Q1</option>
                            <option value="Q2">Q2</option>
                            <option value="Q3">Q3</option>
                            <option value="Q4">Q4</option>
                          </Select>
                        </div>
                        <div>
                          <FieldLabel>Publisher</FieldLabel>
                          <Select
                            name="publisher"
                            value={editForm.publisher}
                            onChange={handleEditChange}
                          >
                            <option value="Other">Other</option>
                            <option value="IEEE">IEEE</option>
                            <option value="Elsevier">Elsevier</option>
                            <option value="ACM Library">ACM Library</option>
                            <option value="AIP">AIP</option>
                            <option value="Springer">Springer</option>
                            <option value="Taylor Francis">Taylor Francis</option>
                          </Select>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-xs font-medium text-inkSecondary">
                          <input
                            type="checkbox"
                            name="scopusIndexed"
                            checked={editForm.scopusIndexed}
                            onChange={(e) =>
                              setEditForm((prev) => ({
                                ...prev,
                                scopusIndexed: e.target.checked,
                              }))
                            }
                            className="h-4 w-4 rounded border-hairline text-midTeal focus:ring-midTeal"
                          />
                          Indexed in Scopus
                        </label>
                      </div>

                      <div>
                        <FieldLabel>Title</FieldLabel>
                        <Input
                          type="text"
                          name="title"
                          value={editForm.title}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <PublicationAuthorsEditor
                        authors={editAuthors}
                        onChange={setEditAuthors}
                        directory={authorDirectory}
                      />

                      <div>
                        <FieldLabel>Research Area Tag</FieldLabel>
                        <Input
                          type="text"
                          name="tag"
                          value={editForm.tag}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div>
                        <FieldLabel>Description</FieldLabel>
                        <Textarea
                          name="description"
                          value={editForm.description}
                          onChange={handleEditChange}
                          required
                          rows={5}
                        />
                      </div>

                      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
                        <div>
                          <FieldLabel>Link (DOI / URL)</FieldLabel>
                          <Input
                            type="url"
                            name="link"
                            value={editForm.link}
                            onChange={handleEditChange}
                            required
                          />
                        </div>
                        <div>
                          <FieldLabel>Link Label</FieldLabel>
                          <Input
                            type="text"
                            name="linkLabel"
                            value={editForm.linkLabel}
                            onChange={handleEditChange}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-2.5 border-t border-hairline pt-4">
                        <Button
                          variant="secondary"
                          size="sm"
                          pill
                          onClick={() => setEditingPub(null)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          pill
                          disabled={editLoading}
                        >
                          {editLoading ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </form>
                  </Card>
                </div>
              )}
            </section>
          )}

          {activeSection === "manageConferences" && (
            <section>
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Manage Conferences
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    View, create, edit, and delete all conferences, assign
                    leads, and update statuses.
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  pill
                  onClick={refreshAllConferences}
                  disabled={allConfsLoading}
                >
                  {allConfsLoading ? "Loading..." : "Refresh Conferences"}
                </Button>
              </div>

              {allConfsError && (
                <Alert tone="error" className="mb-4">
                  {allConfsError}
                </Alert>
              )}

              <Card className="mb-6 p-5">
                <h2 className="mb-3 text-lg font-semibold text-ink">
                  Add Conference
                </h2>
                <form
                  onSubmit={(e) => {
                    const selectedTeam = teams.find(
                      (team) => team.lead?._id === newConfForm.leadId
                    );
                    handleCreateConferenceForLead(
                      e,
                      newConfForm.leadId,
                      selectedTeam
                    );
                  }}
                  className="grid gap-4 sm:grid-cols-2"
                >
                  <div className="sm:col-span-2">
                    <FieldLabel>Lead</FieldLabel>
                    <Select
                      name="leadId"
                      value={newConfForm.leadId}
                      onChange={handleNewConfChange}
                      required
                    >
                      <option value="">Select a lead</option>
                      {teams.map((team) => (
                        <option key={team.lead._id} value={team.lead._id}>
                          {team.lead.displayName ||
                            team.lead.email ||
                            "Unnamed Lead"}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <FieldLabel>Conference Name</FieldLabel>
                    <Input
                      type="text"
                      name="title"
                      value={newConfForm.title}
                      onChange={handleNewConfChange}
                      required
                    />
                  </div>

                  <div>
                    <FieldLabel>Date</FieldLabel>
                    <Input
                      type="date"
                      name="date"
                      value={newConfForm.date}
                      onChange={handleNewConfChange}
                    />
                  </div>

                  <div>
                    <FieldLabel>Status</FieldLabel>
                    <Select
                      name="status"
                      value={newConfForm.status}
                      onChange={handleNewConfChange}
                    >
                      <option value="submitted">Submitted</option>
                      <option value="accepted">Accepted</option>
                      <option value="presented">Presented</option>
                      <option value="published">Published</option>
                    </Select>
                  </div>

                  <div className="sm:col-span-2">
                    <FieldLabel>Conference Link</FieldLabel>
                    <Input
                      type="url"
                      name="link"
                      value={newConfForm.link}
                      onChange={handleNewConfChange}
                    />
                  </div>

                  <div className="flex justify-end sm:col-span-2">
                    <Button
                      type="submit"
                      size="sm"
                      pill
                      disabled={newConfSaving || !newConfForm.leadId}
                    >
                      {newConfSaving ? "Saving..." : "Create Conference"}
                    </Button>
                  </div>
                </form>
                {newConfMessage && (
                  <Alert tone="success" className="mt-3">
                    {newConfMessage}
                  </Alert>
                )}
                {newConfError && (
                  <Alert tone="error" className="mt-3">
                    {newConfError}
                  </Alert>
                )}
              </Card>

              {!allConfsLoading && allConfs.length === 0 && (
                <div className="text-sm text-inkMuted">
                  No conferences found.
                </div>
              )}

              {!allConfsLoading && allConfs.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {allConfs.map((conf) => {
                    const confHref = safeUrl(conf.link);
                    return (
                      <Card
                        key={conf._id}
                        className="flex flex-col gap-2.5 p-4 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="line-clamp-2 text-sm font-semibold text-ink">
                              {conf.name || conf.title}
                            </div>
                            <div className="text-[11px] text-inkMuted">
                              {conf.date
                                ? new Date(conf.date).toLocaleDateString()
                                : "No date"}
                            </div>
                          </div>
                          <div className="flex gap-1.5">
                            <Button
                              variant="secondary"
                              size="xs"
                              onClick={() => {
                                setConfEdits((prev) => ({
                                  ...prev,
                                  [conf._id]: {
                                    name: conf.name || "",
                                    title: conf.title || "",
                                    date: conf.date
                                      ? new Date(conf.date)
                                          .toISOString()
                                          .slice(0, 10)
                                      : "",
                                    link: conf.link || "",
                                    status: conf.status || "submitted",
                                    leadId: conf.lead?._id || "",
                                    authorIds:
                                      conf.authors?.map((a) => a._id) || [],
                                    extraAuthorIds:
                                      conf.extraAuthors?.map((a) => a._id) ||
                                      [],
                                  },
                                }));
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="danger"
                              size="xs"
                              onClick={() => handleDeleteConference(conf._id)}
                            >
                              Delete
                            </Button>
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-semibold text-inkSecondary">
                            Lead
                          </div>
                          <div className="text-[11px] text-inkMuted">
                            {conf.lead?.displayName || conf.lead?.email || "—"}
                          </div>
                        </div>

                        <div>
                          <div className="mb-1 text-[11px] font-semibold text-inkSecondary">
                            Status
                          </div>
                          <Badge
                            tone={
                              conf.status === "published"
                                ? "success"
                                : conf.status === "presented"
                                ? "info"
                                : conf.status === "accepted"
                                ? "warning"
                                : "neutral"
                            }
                          >
                            {conf.status}
                          </Badge>
                        </div>

                        {confHref && (
                          <a
                            href={confHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                          >
                            Conference Link →
                          </a>
                        )}

                        {confEdits[conf._id] && (
                          <form
                            onSubmit={(e) =>
                              handleSaveConferenceEdit(e, conf._id)
                            }
                            className="mt-2 space-y-2 rounded-xl border border-hairline bg-surfaceSubtle p-3"
                          >
                            <div>
                              <FieldLabel>Conference Name</FieldLabel>
                              <Input
                                type="text"
                                value={confEdits[conf._id].name || ""}
                                onChange={(e) =>
                                  setConfEdits((prev) => ({
                                    ...prev,
                                    [conf._id]: {
                                      ...prev[conf._id],
                                      name: e.target.value,
                                    },
                                  }))
                                }
                                required
                              />
                            </div>
                            <div>
                              <FieldLabel>Title</FieldLabel>
                              <Input
                                type="text"
                                value={confEdits[conf._id].title}
                                onChange={(e) =>
                                  setConfEdits((prev) => ({
                                    ...prev,
                                    [conf._id]: {
                                      ...prev[conf._id],
                                      title: e.target.value,
                                    },
                                  }))
                                }
                                required
                              />
                            </div>
                            <div>
                              <FieldLabel>Date</FieldLabel>
                              <Input
                                type="date"
                                value={confEdits[conf._id].date}
                                onChange={(e) =>
                                  setConfEdits((prev) => ({
                                    ...prev,
                                    [conf._id]: {
                                      ...prev[conf._id],
                                      date: e.target.value,
                                    },
                                  }))
                                }
                                required
                              />
                            </div>
                            <div>
                              <FieldLabel>Link</FieldLabel>
                              <Input
                                type="url"
                                value={confEdits[conf._id].link}
                                onChange={(e) =>
                                  setConfEdits((prev) => ({
                                    ...prev,
                                    [conf._id]: {
                                      ...prev[conf._id],
                                      link: e.target.value,
                                    },
                                  }))
                                }
                              />
                            </div>
                            <div>
                              <FieldLabel>Status</FieldLabel>
                              <Select
                                value={confEdits[conf._id].status}
                                onChange={(e) =>
                                  setConfEdits((prev) => ({
                                    ...prev,
                                    [conf._id]: {
                                      ...prev[conf._id],
                                      status: e.target
                                        .value as ConferenceDto["status"],
                                    },
                                  }))
                                }
                              >
                                <option value="submitted">Submitted</option>
                                <option value="accepted">Accepted</option>
                                <option value="presented">Presented</option>
                                <option value="published">Published</option>
                              </Select>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                size="xs"
                                pill
                                onClick={() =>
                                  handleSaveConferenceEdit(null, conf._id)
                                }
                                disabled={confEditSaving}
                              >
                                {confEditSaving ? "Saving..." : "Save"}
                              </Button>
                              <Button
                                variant="secondary"
                                size="xs"
                                pill
                                onClick={() =>
                                  setConfEdits((prev) => {
                                    const copy = { ...prev };
                                    delete copy[conf._id];
                                    return copy;
                                  })
                                }
                              >
                                Cancel
                              </Button>
                            </div>
                          </form>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {activeSection === "manageAuthors" && (
            <section>
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Manage Authors
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    Admin-only control over collaborator profiles auto-created from publications. Fix typos, merge/delete duplicates, or set Google Scholar, LinkedIn &amp; ResearchGate links centrally.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    pill
                    onClick={refreshAllAuthors}
                    disabled={allAuthorsLoading}
                  >
                    {allAuthorsLoading ? "Loading..." : "Refresh Authors"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    pill
                    onClick={handleSyncPublicationsToAuthors}
                    disabled={syncingPublications}
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${syncingPublications ? "animate-spin" : ""}`}
                      strokeWidth={1.75}
                    />
                    {syncingPublications
                      ? "Mapping..."
                      : "Map Existing Publications to Profiles"}
                  </Button>
                  <Button
                    size="sm"
                    pill
                    onClick={() => {
                      setEditingAuthorId(null);
                      setAuthorForm(EMPTY_AUTHOR_FORM);
                      setShowAuthorForm(true);
                    }}
                  >
                    Add New Author
                  </Button>
                </div>
              </div>

              {authorMessage && (
                <Alert tone="success" className="mb-3">
                  {authorMessage}
                </Alert>
              )}
              {(allAuthorsError || authorError) && (
                <Alert tone="error" className="mb-3">
                  {allAuthorsError || authorError}
                </Alert>
              )}

              {showAuthorForm && (
                <Card className="mb-6 max-w-3xl p-5 sm:p-6">
                  <h3 className="mb-4 text-lg font-semibold text-ink">
                    {editingAuthorId ? "Edit Author Profile" : "Add New Author Profile"}
                  </h3>
                  <form
                    onSubmit={
                      editingAuthorId ? handleUpdateAuthor : handleCreateAuthor
                    }
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center gap-4">
                      <Avatar
                        src={authorForm.photoUrl}
                        name={authorForm.name || "Author"}
                        size="md"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surfaceSubtle px-3 py-1.5 text-xs font-medium text-inkSecondary hover:border-midTeal/40 hover:text-ink">
                            <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                            <span>Upload Photo</span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const dataUrl = await resizePhotoFileToDataUrl(file);
                                  setAuthorForm((prev) => ({
                                    ...prev,
                                    photoUrl: dataUrl,
                                  }));
                                } catch (err) {
                                  setAuthorError(
                                    err instanceof Error
                                      ? err.message
                                      : "Invalid image"
                                  );
                                } finally {
                                  e.target.value = "";
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                          {authorForm.photoUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setAuthorForm((prev) => ({ ...prev, photoUrl: "" }))
                              }
                              className="text-xs text-inkMuted hover:text-ink"
                            >
                              Clear Photo
                            </button>
                          )}
                        </div>
                        <Input
                          type="text"
                          placeholder="Or paste photo URL (/Images/... or https://...)"
                          value={authorForm.photoUrl}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              photoUrl: e.target.value,
                            }))
                          }
                        />
                        {authorForm.photoUrl.trim() &&
                          !safePhotoUrl(authorForm.photoUrl) && (
                            <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                              Enter a valid https://... image URL, /Images/... path, or upload an image file.
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Name *</FieldLabel>
                        <Input
                          type="text"
                          value={authorForm.name}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          required
                        />
                      </div>
                      <div>
                        <FieldLabel>Email (optional)</FieldLabel>
                        <Input
                          type="email"
                          value={authorForm.email}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Affiliation</FieldLabel>
                        <Input
                          type="text"
                          value={authorForm.affiliation}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              affiliation: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <FieldLabel>Assign to Lead (optional)</FieldLabel>
                        <Select
                          value={authorForm.leadId}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              leadId: e.target.value,
                            }))
                          }
                        >
                          <option value="">Select Lead (Optional)</option>
                          {teams.map((team) => (
                            <option key={team.lead._id} value={team.lead._id}>
                              {team.lead.displayName || team.lead.email}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div>
                      <FieldLabel>Description / Bio</FieldLabel>
                      <Textarea
                        rows={3}
                        value={authorForm.bio}
                        onChange={(e) =>
                          setAuthorForm((prev) => ({
                            ...prev,
                            bio: e.target.value,
                          }))
                        }
                        placeholder="Short research summary for this author's public profile..."
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <FieldLabel>Google Scholar URL or ID</FieldLabel>
                        <Input
                          type="text"
                          placeholder="Scholar ID or https://scholar.google.com/..."
                          value={authorForm.scholarLink}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              scholarLink: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <FieldLabel>LinkedIn URL</FieldLabel>
                        <Input
                          type="url"
                          placeholder="https://www.linkedin.com/in/..."
                          value={authorForm.linkedinUrl}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              linkedinUrl: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <FieldLabel>ResearchGate URL</FieldLabel>
                        <Input
                          type="url"
                          placeholder="https://www.researchgate.net/profile/..."
                          value={authorForm.researchGateUrl}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              researchGateUrl: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div>
                        <FieldLabel>ORCID ID or URL</FieldLabel>
                        <Input
                          type="text"
                          placeholder="0000-0000-0000-0000"
                          value={authorForm.orcidUrl}
                          onChange={(e) =>
                            setAuthorForm((prev) => ({
                              ...prev,
                              orcidUrl: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <FieldLabel>Personal Website</FieldLabel>
                      <Input
                        type="url"
                        placeholder="https://..."
                        value={authorForm.websiteUrl}
                        onChange={(e) =>
                          setAuthorForm((prev) => ({
                            ...prev,
                            websiteUrl: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        pill
                        onClick={() => {
                          setAuthorForm(EMPTY_AUTHOR_FORM);
                          setEditingAuthorId(null);
                          setShowAuthorForm(false);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        size="sm"
                        pill
                        disabled={authorSaving}
                      >
                        {authorSaving
                          ? "Saving..."
                          : editingAuthorId
                          ? "Update Author"
                          : "Create Author"}
                      </Button>
                    </div>
                  </form>
                </Card>
              )}

              {!allAuthorsLoading && allAuthors.length === 0 && (
                <div className="text-sm text-inkMuted">No authors found.</div>
              )}

              {!allAuthorsLoading && allAuthors.length > 0 && (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {allAuthors.map((author) => (
                    <Card
                      key={author._id}
                      className="flex flex-col gap-2.5 p-4 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar
                            src={author.photoUrl}
                            name={author.name}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/profile/${author._id}`}
                              className="block truncate text-sm font-semibold text-ink hover:text-midTeal dark:hover:text-accentTeal"
                            >
                              {author.name}
                            </Link>
                            {author.email && (
                              <div className="truncate text-[11px] text-inkMuted">
                                {author.email}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex shrink-0 gap-1.5">
                          <Button
                            variant="secondary"
                            size="xs"
                            onClick={() => {
                              setEditingAuthorId(author._id);
                              setAuthorForm({
                                name: author.name || "",
                                email: author.email || "",
                                affiliation: author.affiliation || "",
                                bio: author.bio || "",
                                photoUrl: author.photoUrl || "",
                                scholarLink: author.scholarLink || "",
                                linkedinUrl: author.linkedinUrl || "",
                                researchGateUrl: author.researchGateUrl || "",
                                orcidUrl: author.orcidUrl || "",
                                websiteUrl: author.websiteUrl || "",
                                leadId: author.lead?._id || "",
                              });
                              setShowAuthorForm(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="xs"
                            onClick={() => handleDeleteAuthor(author._id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>

                      {author.affiliation && (
                        <div className="text-[11px] text-inkMuted">
                          {author.affiliation}
                        </div>
                      )}

                      {author.bio && (
                        <p className="line-clamp-2 text-[11px] text-inkSecondary">
                          {author.bio}
                        </p>
                      )}

                      {author.lead && (
                        <div className="text-[11px] text-inkMuted">
                          Lead: {author.lead.displayName || author.lead.email}
                        </div>
                      )}

                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-2.5">
                        <Link
                          href={`/profile/${author._id}`}
                          className="text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                        >
                          View profile →
                        </Link>
                        <ResearcherSocialLogos
                          links={{
                            scholarLink: author.scholarLink,
                            linkedinUrl: author.linkedinUrl,
                            researchGateUrl: author.researchGateUrl,
                          }}
                          variant="icon"
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeSection === "reviewInformation" && (
            <section>
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                Manage Team
              </h1>
              <p className="mt-1 mb-5 text-sm text-inkSecondary">
                View all teams grouped by lead, along with assigned members and
                the conferences they are leading.
              </p>

              {(memberMessage ||
                memberError ||
                newConfMessage ||
                newConfError ||
                confEditError) && (
                <div className="mb-4 space-y-2">
                  {memberMessage && (
                    <Alert tone="success">{memberMessage}</Alert>
                  )}
                  {memberError && <Alert tone="error">{memberError}</Alert>}
                  {newConfMessage && (
                    <Alert tone="success">{newConfMessage}</Alert>
                  )}
                  {newConfError && <Alert tone="error">{newConfError}</Alert>}
                  {confEditError && (
                    <Alert tone="error">{confEditError}</Alert>
                  )}
                </div>
              )}

              {(teamsError || allConfsError) && (
                <div className="mb-4 space-y-2">
                  {teamsError && <Alert tone="error">{teamsError}</Alert>}
                  {allConfsError && <Alert tone="error">{allConfsError}</Alert>}
                </div>
              )}

              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-ink">
                  Teams Overview
                </h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    pill
                    onClick={refreshTeams}
                  >
                    Refresh Teams
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    pill
                    onClick={refreshAllConferences}
                  >
                    Refresh Conferences
                  </Button>
                </div>
              </div>

              {(teamsLoading || allConfsLoading) && (
                <div className="mb-4 text-sm text-inkMuted">
                  Loading team data...
                </div>
              )}

              {!teamsLoading && teams.length === 0 && (
                <div className="text-sm text-inkMuted">
                  No teams found yet. Assign members under leads in the user
                  management section.
                </div>
              )}

              {!teamsLoading && teams.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {teams.map((team) => {
                    const leadId = team.lead?._id;
                    const leadConfs = allConfs.filter(
                      (c) => c.lead && c.lead._id === leadId
                    );

                    return (
                      <Card
                        key={leadId}
                        className="flex flex-col gap-3 p-4"
                      >
                        <div className="flex items-start justify-between gap-2 border-b border-hairline pb-3">
                          <div>
                            <div className="mb-1 text-xs uppercase tracking-wider text-midTeal dark:text-accentTeal">
                              Team Lead
                            </div>
                            <Link
                              href={`/profile/${leadId}`}
                              className="text-lg font-semibold text-ink hover:text-midTeal dark:hover:text-accentTeal"
                            >
                              {team.lead?.displayName || "Unnamed Lead"}
                            </Link>
                            <div className="text-xs text-inkMuted">
                              {team.lead?.email}
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <Badge tone="teal">
                              Members: {team.members?.length || 0}
                            </Badge>
                            <div className="flex flex-wrap justify-end gap-1.5">
                              <Button
                                variant="outline"
                                size="xs"
                                pill
                                onClick={() => handleAssignMemberClick(leadId)}
                              >
                                Assign Member
                              </Button>
                              <Button
                                variant="secondary"
                                size="xs"
                                pill
                                onClick={() =>
                                  setOpenLeadForNewConf((prev) =>
                                    prev === leadId ? null : leadId
                                  )
                                }
                              >
                                Add Conference
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="mb-2 text-xs font-semibold text-inkSecondary">
                            Members
                          </div>

                          {openLeadForMemberForm === leadId && (
                            <form
                              onSubmit={handleCreateMemberUnderLead}
                              className="mb-3 space-y-2 rounded-xl border border-dashed border-midTeal/40 bg-surfaceSubtle p-3 text-xs"
                            >
                              <div className="text-sm font-semibold text-ink">
                                Assign New Member under this Lead
                              </div>
                              <input type="hidden" name="leadId" value={leadId} />
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Input
                                  type="text"
                                  name="name"
                                  placeholder="Name"
                                  value={memberForm.name}
                                  onChange={handleMemberFormChange}
                                />
                                <Input
                                  type="email"
                                  name="email"
                                  placeholder="Email *"
                                  required
                                  value={memberForm.email}
                                  onChange={handleMemberFormChange}
                                />
                                <Input
                                  type="text"
                                  name="mobile"
                                  placeholder="Mobile"
                                  value={memberForm.mobile}
                                  onChange={handleMemberFormChange}
                                />
                                <Input
                                  type="text"
                                  name="studentId"
                                  placeholder="Student ID"
                                  value={memberForm.studentId}
                                  onChange={handleMemberFormChange}
                                />
                                <Input
                                  type="email"
                                  name="studentEmail"
                                  placeholder="Student Email"
                                  value={memberForm.studentEmail}
                                  onChange={handleMemberFormChange}
                                />
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="secondary"
                                  size="xs"
                                  pill
                                  onClick={() => {
                                    setOpenLeadForMemberForm(null);
                                    setMemberForm({
                                      leadId: "",
                                      name: "",
                                      email: "",
                                      mobile: "",
                                      studentId: "",
                                      studentEmail: "",
                                    });
                                  }}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  size="xs"
                                  pill
                                  disabled={memberSaving}
                                >
                                  {memberSaving ? "Saving..." : "Save Member"}
                                </Button>
                              </div>
                            </form>
                          )}

                          {(!team.members || team.members.length === 0) && (
                            <div className="text-xs text-inkMuted">
                              No members assigned yet.
                            </div>
                          )}

                          {team.members && team.members.length > 0 && (
                            <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                              {team.members.map((m) => {
                                const edit = memberEdits[m._id] || {
                                  displayName: "",
                                  mobile: "",
                                  studentId: "",
                                  studentEmail: "",
                                };
                                const isEditing = !!memberEdits[m._id];

                                return (
                                  <div
                                    key={m._id}
                                    className="rounded-xl border border-hairline bg-surfaceSubtle px-3 py-2 text-xs"
                                  >
                                    {isEditing ? (
                                      <div className="space-y-1.5">
                                        <Input
                                          type="text"
                                          value={edit.displayName}
                                          onChange={(e) =>
                                            handleMemberEditChange(
                                              m._id,
                                              "displayName",
                                              e.target.value
                                            )
                                          }
                                          placeholder="Name"
                                        />
                                        <Input
                                          type="text"
                                          value={edit.mobile}
                                          onChange={(e) =>
                                            handleMemberEditChange(
                                              m._id,
                                              "mobile",
                                              e.target.value
                                            )
                                          }
                                          placeholder="Mobile"
                                        />
                                        <Input
                                          type="text"
                                          value={edit.studentId}
                                          onChange={(e) =>
                                            handleMemberEditChange(
                                              m._id,
                                              "studentId",
                                              e.target.value
                                            )
                                          }
                                          placeholder="Student ID"
                                        />
                                        <Input
                                          type="email"
                                          value={edit.studentEmail}
                                          onChange={(e) =>
                                            handleMemberEditChange(
                                              m._id,
                                              "studentEmail",
                                              e.target.value
                                            )
                                          }
                                          placeholder="Student Email"
                                        />
                                        <div className="mt-1 flex gap-1.5">
                                          <Button
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              handleSaveMemberEdit(m._id)
                                            }
                                            disabled={memberEditSaving}
                                          >
                                            {memberEditSaving
                                              ? "Saving..."
                                              : "Save"}
                                          </Button>
                                          <Button
                                            variant="secondary"
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              setMemberEdits((prev) => {
                                                const copy = { ...prev };
                                                delete copy[m._id];
                                                return copy;
                                              })
                                            }
                                          >
                                            Cancel
                                          </Button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="font-semibold text-ink">
                                          {m.displayName ||
                                            m.name ||
                                            "Unnamed Member"}
                                        </div>
                                        <div className="text-[11px] text-inkMuted">
                                          ID: {m.studentId || "—"}
                                        </div>
                                        <div className="text-[11px] text-inkMuted">
                                          Mobile: {m.mobile || "—"}
                                        </div>
                                        <div className="text-[11px] text-inkMuted">
                                          Email: {m.studentEmail || m.email || "—"}
                                        </div>
                                        <div className="mt-1.5 flex gap-1.5">
                                          <Button
                                            variant="outline"
                                            size="xs"
                                            pill
                                            onClick={() => startEditMember(m)}
                                          >
                                            Edit
                                          </Button>
                                          <Button
                                            variant="danger"
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              handleRemoveMember(m._id)
                                            }
                                          >
                                            Remove
                                          </Button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="mb-2 text-xs font-semibold text-inkSecondary">
                            Conferences
                          </div>

                          {openLeadForNewConf === leadId && (
                            <form
                              onSubmit={(e) =>
                                handleCreateConferenceForLead(e, leadId, team)
                              }
                              className="mb-3 space-y-2 rounded-xl border border-dashed border-accentTeal/40 bg-surfaceSubtle p-3 text-xs"
                            >
                              <div className="text-sm font-semibold text-ink">
                                Add Conference for this Team
                              </div>
                              <Input
                                type="text"
                                name="title"
                                placeholder="Conference title"
                                value={newConfForm.title}
                                onChange={handleNewConfChange}
                                required
                              />
                              <div className="grid grid-cols-2 gap-2">
                                <Input
                                  type="date"
                                  name="date"
                                  value={newConfForm.date}
                                  onChange={handleNewConfChange}
                                />
                                <Select
                                  name="status"
                                  value={newConfForm.status}
                                  onChange={handleNewConfChange}
                                >
                                  <option value="submitted">submitted</option>
                                  <option value="accepted">accepted</option>
                                  <option value="presented">presented</option>
                                  <option value="published">published</option>
                                </Select>
                              </div>
                              <Input
                                type="url"
                                name="link"
                                placeholder="Conference link"
                                value={newConfForm.link}
                                onChange={handleNewConfChange}
                              />
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="secondary"
                                  size="xs"
                                  pill
                                  onClick={() => {
                                    setOpenLeadForNewConf(null);
                                    setNewConfForm({
                                      leadId: "",
                                      title: "",
                                      date: "",
                                      link: "",
                                      status: "submitted",
                                    });
                                  }}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  type="submit"
                                  size="xs"
                                  pill
                                  disabled={newConfSaving}
                                >
                                  {newConfSaving ? "Saving..." : "Save"}
                                </Button>
                              </div>
                            </form>
                          )}

                          {leadConfs.length === 0 && (
                            <div className="text-xs text-inkMuted">
                              No conferences created yet for this team.
                            </div>
                          )}

                          {leadConfs.length > 0 && (
                            <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                              {leadConfs.map((conf) => {
                                const edit = confEdits[conf._id];
                                const isEditing = !!edit;
                                const confHref = safeUrl(conf.link);

                                return (
                                  <div
                                    key={conf._id}
                                    className="rounded-xl border border-hairline bg-surfaceSubtle px-3 py-2 text-xs"
                                  >
                                    {isEditing ? (
                                      <div className="space-y-1.5">
                                        <Input
                                          type="text"
                                          value={edit.title}
                                          onChange={(e) =>
                                            handleConfEditChange(
                                              conf._id,
                                              "title",
                                              e.target.value
                                            )
                                          }
                                        />
                                        <div className="grid grid-cols-2 gap-1.5">
                                          <Input
                                            type="date"
                                            value={edit.date}
                                            onChange={(e) =>
                                              handleConfEditChange(
                                                conf._id,
                                                "date",
                                                e.target.value
                                              )
                                            }
                                          />
                                          <Select
                                            value={edit.status}
                                            onChange={(e) =>
                                              handleConfEditChange(
                                                conf._id,
                                                "status",
                                                e.target.value
                                              )
                                            }
                                          >
                                            <option value="submitted">
                                              submitted
                                            </option>
                                            <option value="accepted">
                                              accepted
                                            </option>
                                            <option value="presented">
                                              presented
                                            </option>
                                            <option value="published">
                                              published
                                            </option>
                                          </Select>
                                        </div>
                                        <Input
                                          type="url"
                                          value={edit.link}
                                          onChange={(e) =>
                                            handleConfEditChange(
                                              conf._id,
                                              "link",
                                              e.target.value
                                            )
                                          }
                                          placeholder="Link"
                                        />
                                        <div className="mt-1 flex gap-1.5">
                                          <Button
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              handleSaveConfEdit(conf._id)
                                            }
                                            disabled={confEditSaving}
                                          >
                                            {confEditSaving
                                              ? "Saving..."
                                              : "Save"}
                                          </Button>
                                          <Button
                                            variant="secondary"
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              setConfEdits((prev) => {
                                                const copy = { ...prev };
                                                delete copy[conf._id];
                                                return copy;
                                              })
                                            }
                                          >
                                            Cancel
                                          </Button>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        <div className="line-clamp-2 font-semibold text-ink">
                                          {conf.title}
                                        </div>
                                        <div className="mt-1 flex items-center justify-between">
                                          <div className="text-[11px] text-inkMuted">
                                            {conf.date
                                              ? new Date(
                                                  conf.date
                                                ).toLocaleDateString()
                                              : "No date"}
                                          </div>
                                          <Badge
                                            tone={
                                              conf.status === "published"
                                                ? "success"
                                                : conf.status === "presented"
                                                ? "info"
                                                : conf.status === "accepted"
                                                ? "warning"
                                                : "neutral"
                                            }
                                          >
                                            {conf.status}
                                          </Badge>
                                        </div>
                                        {confHref && (
                                          <a
                                            href={confHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-1 inline-block text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                                          >
                                            View link →
                                          </a>
                                        )}
                                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                                          <Button
                                            variant="outline"
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              startEditConference(conf)
                                            }
                                          >
                                            Edit
                                          </Button>
                                          <Button
                                            variant="danger"
                                            size="xs"
                                            pill
                                            onClick={() =>
                                              handleDeleteConference(conf._id)
                                            }
                                          >
                                            Remove
                                          </Button>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </DashboardShell>

        {isUserModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
            onClick={(e) => {
              if (e.target === e.currentTarget) cancelEditUser();
            }}
          >
            <Card className="max-h-[90vh] w-full max-w-3xl overflow-y-auto shadow-elevated">
              <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-hairline bg-surface px-6 py-4">
                <div>
                  <h2 className="text-xl font-semibold text-ink">
                    {editingUserId
                      ? "Edit Team & User Profile"
                      : "Add Meet the Team Member"}
                  </h2>
                  {editingUserId && (
                    <Link
                      href={`/profile/${editingUserId}`}
                      className="text-xs font-medium text-midTeal hover:underline dark:text-accentTeal"
                    >
                      View public profile →
                    </Link>
                  )}
                </div>
                <button
                  type="button"
                  onClick={cancelEditUser}
                  aria-label="Close modal"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-inkMuted hover:text-ink"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>

              <form
                onSubmit={handleSaveUserModal}
                className="space-y-4 p-6 text-sm"
              >
                {userModalError && (
                  <Alert tone="error">{userModalError}</Alert>
                )}

                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-hairline bg-surfaceSubtle p-4">
                  <Avatar
                    src={editingUserForm.photoUrl}
                    name={
                      editingUserForm.displayName ||
                      editingUserForm.email ||
                      "Member"
                    }
                    size="md"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-inkSecondary hover:border-midTeal/40 hover:text-ink">
                        <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Upload Portrait Image</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                          onChange={handleUserModalPhotoUpload}
                          className="hidden"
                        />
                      </label>
                      {editingUserForm.photoUrl && (
                        <button
                          type="button"
                          onClick={() => handleEditUserChange("photoUrl", "")}
                          className="text-xs text-inkMuted hover:text-ink"
                        >
                          Clear Photo
                        </button>
                      )}
                    </div>
                    <Input
                      type="text"
                      placeholder="Or paste Photo URL (/Images/... or https://...)"
                      value={editingUserForm.photoUrl}
                      onChange={(e) =>
                        handleEditUserChange("photoUrl", e.target.value)
                      }
                    />
                    {editingUserForm.photoUrl.trim() &&
                      !safePhotoUrl(editingUserForm.photoUrl) && (
                        <p className="text-[11px] font-medium text-red-600 dark:text-red-400">
                          Enter a valid https://... image URL, /Images/... path, or upload an image file.
                        </p>
                      )}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Full Name *</FieldLabel>
                    <Input
                      type="text"
                      required={!editingUserId}
                      value={editingUserForm.displayName}
                      onChange={(e) =>
                        handleEditUserChange("displayName", e.target.value)
                      }
                      placeholder="e.g., Dr. Md. Obaidur Rahaman"
                    />
                  </div>
                  <div>
                    <FieldLabel>Designation / Title</FieldLabel>
                    <Input
                      type="text"
                      placeholder="e.g., Lab Director & Founder, Research Lead"
                      value={editingUserForm.designation}
                      onChange={(e) =>
                        handleEditUserChange("designation", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <FieldLabel>Meet the Team Section</FieldLabel>
                    <Select
                      value={editingUserForm.teamGroup}
                      onChange={(e) =>
                        handleEditUserChange("teamGroup", e.target.value)
                      }
                    >
                      {TEAM_GROUPS.map((group) => (
                        <option key={group} value={group}>
                          {TEAM_GROUP_LABELS[group]}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <FieldLabel>Role</FieldLabel>
                    <Select
                      value={editingUserForm.role}
                      onChange={(e) =>
                        handleEditUserChange("role", e.target.value)
                      }
                      disabled={
                        Boolean(editingUserId) &&
                        users.find((u) => u._id === editingUserId)?.email ===
                          ROOT_ADMIN_EMAIL
                      }
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <FieldLabel>Display Order</FieldLabel>
                    <Input
                      type="number"
                      min={0}
                      max={9999}
                      value={editingUserForm.displayOrder}
                      onChange={(e) =>
                        handleEditUserChange(
                          "displayOrder",
                          Number(e.target.value) || 100
                        )
                      }
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel>Affiliation</FieldLabel>
                  <Textarea
                    rows={2}
                    placeholder="Department, University, City, Country"
                    value={editingUserForm.affiliation}
                    onChange={(e) =>
                      handleEditUserChange("affiliation", e.target.value)
                    }
                  />
                </div>

                <div>
                  <FieldLabel>Description / Bio (shown in Meet the Team popup)</FieldLabel>
                  <Textarea
                    rows={3}
                    placeholder="Short biography and research focus..."
                    value={editingUserForm.bio}
                    onChange={(e) => handleEditUserChange("bio", e.target.value)}
                  />
                </div>

                <div>
                  <FieldLabel>Research Interests (comma-separated)</FieldLabel>
                  <Input
                    type="text"
                    placeholder="Neural Engineering, Explainable AI, IoT"
                    value={editingUserForm.researchInterests}
                    onChange={(e) =>
                      handleEditUserChange("researchInterests", e.target.value)
                    }
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel>Google Scholar URL or ID</FieldLabel>
                    <Input
                      type="text"
                      placeholder="Scholar ID or https://scholar.google.com/..."
                      value={editingUserForm.scholarLink}
                      onChange={(e) =>
                        handleEditUserChange("scholarLink", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>LinkedIn URL</FieldLabel>
                    <Input
                      type="url"
                      placeholder="https://www.linkedin.com/in/..."
                      value={editingUserForm.linkedinUrl}
                      onChange={(e) =>
                        handleEditUserChange("linkedinUrl", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>ResearchGate URL</FieldLabel>
                    <Input
                      type="url"
                      placeholder="https://www.researchgate.net/profile/..."
                      value={editingUserForm.researchGateUrl}
                      onChange={(e) =>
                        handleEditUserChange("researchGateUrl", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>ORCID ID or URL</FieldLabel>
                    <Input
                      type="text"
                      placeholder="0000-0000-0000-0000"
                      value={editingUserForm.orcidUrl}
                      onChange={(e) =>
                        handleEditUserChange("orcidUrl", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Personal Website</FieldLabel>
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={editingUserForm.websiteUrl}
                      onChange={(e) =>
                        handleEditUserChange("websiteUrl", e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <FieldLabel>Public Contact Email</FieldLabel>
                    <Input
                      type="email"
                      placeholder="Optional public email"
                      value={editingUserForm.publicEmail}
                      onChange={(e) =>
                        handleEditUserChange("publicEmail", e.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="grid gap-3 border-t border-hairline pt-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel>
                      Account Email{" "}
                      {!editingUserId && "(optional if showcase-only)"}
                    </FieldLabel>
                    <Input
                      type="email"
                      list="admin-registered-user-emails"
                      value={editingUserForm.email}
                      onChange={(e) =>
                        handleEditUserChange("email", e.target.value)
                      }
                      placeholder="user@gmail.com"
                      disabled={
                        Boolean(editingUserId) &&
                        users.find((u) => u._id === editingUserId)?.email ===
                          ROOT_ADMIN_EMAIL
                      }
                    />
                    <datalist id="admin-registered-user-emails">
                      {users
                        .filter(
                          (u) =>
                            u._id !== editingUserId &&
                            u.email &&
                            u.email !== ROOT_ADMIN_EMAIL &&
                            !u.email.endsWith("@team.nedaas.org")
                        )
                        .map((u) => (
                          <option
                            key={u._id}
                            value={u.email}
                            label={u.displayName || u.email}
                          />
                        ))}
                    </datalist>
                    {(() => {
                      const typed = editingUserForm.email.trim().toLowerCase();
                      const match = typed
                        ? users.find(
                            (u) =>
                              u._id !== editingUserId &&
                              (u.email || "").toLowerCase() === typed
                          )
                        : undefined;
                      if (match && match.email === ROOT_ADMIN_EMAIL) {
                        return (
                          <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
                            Belongs to the protected root admin account and cannot be reassigned.
                          </p>
                        );
                      }
                      if (match) {
                        return (
                          <p className="mt-1 text-[11px] font-medium text-midTeal dark:text-accentTeal">
                            Matches existing user &ldquo;{match.displayName || match.email}&rdquo;. Saving will map their login &amp; data onto this profile and delete the old duplicate user.
                          </p>
                        );
                      }
                      return (
                        <p className="mt-1 text-[11px] text-inkMuted">
                          Only Admin can assign login emails. Matching an existing user merges &amp; removes the duplicate account.
                        </p>
                      );
                    })()}
                  </div>
                  {editingUserId && (
                    <div>
                      <FieldLabel>Mobile</FieldLabel>
                      <Input
                        type="text"
                        value={editingUserForm.mobile}
                        onChange={(e) =>
                          handleEditUserChange("mobile", e.target.value)
                        }
                      />
                    </div>
                  )}
                </div>

                {editingUserId && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <FieldLabel>Student ID</FieldLabel>
                      <Input
                        type="text"
                        value={editingUserForm.studentId}
                        onChange={(e) =>
                          handleEditUserChange("studentId", e.target.value)
                        }
                      />
                    </div>
                    <div>
                      <FieldLabel>Student Email</FieldLabel>
                      <Input
                        type="email"
                        value={editingUserForm.studentEmail}
                        onChange={(e) =>
                          handleEditUserChange("studentEmail", e.target.value)
                        }
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-5 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-inkSecondary">
                    <input
                      type="checkbox"
                      checked={editingUserForm.showOnHomepage}
                      onChange={(e) =>
                        handleEditUserChange("showOnHomepage", e.target.checked)
                      }
                      className="h-4 w-4 rounded border-hairline text-midTeal focus:ring-midTeal"
                    />
                    Show on homepage Meet the Team
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-inkSecondary">
                    <input
                      type="checkbox"
                      checked={editingUserForm.isFoundingMember}
                      onChange={(e) =>
                        handleEditUserChange(
                          "isFoundingMember",
                          e.target.checked
                        )
                      }
                      className="h-4 w-4 rounded border-hairline text-midTeal focus:ring-midTeal"
                    />
                    Founding Member
                  </label>
                </div>

                <div className="flex justify-end gap-2 border-t border-hairline pt-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    pill
                    onClick={cancelEditUser}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    pill
                    disabled={userEditLoading}
                  >
                    {userEditLoading
                      ? "Saving..."
                      : editingUserId
                        ? "Save Changes"
                        : "Add Member"}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}
      </Layout>
    </ProtectedRoute>
  );
}
