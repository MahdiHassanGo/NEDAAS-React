"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Calendar,
  FilePlus2,
  GraduationCap,
  UserCircle,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import Layout from "@/components/Layout";
import { ProfileEditor } from "@/components/ProfileEditor";
import {
  PublicationAuthorsEditor,
  serializeAuthorRows,
  type AuthorRowInput,
} from "@/components/PublicationAuthorsEditor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Alert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormField";
import { useAuth } from "@/context/AuthContext";
import {
  getMyTeam,
  getMyConferences,
  createConference,
  updateConference,
  publishConferencePaper,
  createMyMember,
  updateMyMember,
  getMyAuthors,
  getLeadAuthorDirectory,
  createPublicationAsLead,
  type AuthorDirectoryDto,
  type AuthorDto,
  type ConferenceDto,
  type TeamGroupDto,
} from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

const STATUS_OPTIONS = ["submitted", "accepted", "presented", "published"] as const;

type LeadMemberRow = TeamGroupDto["members"][number] & {
  scholarLink?: string;
  designation?: string;
};

export default function LeadDashboardPage() {
  const { firebaseUser } = useAuth();
  const [activeSection, setActiveSection] = useState("team");

  const [authors, setAuthors] = useState<AuthorDto[]>([]);
  const [authorDirectory, setAuthorDirectory] = useState<AuthorDirectoryDto[]>([]);
  const [authorsLoading, setAuthorsLoading] = useState(true);
  const [authorsError, setAuthorsError] = useState<string | null>(null);

  const [team, setTeam] = useState<{
    lead: { _id: string; displayName?: string; name?: string; email: string };
    members: LeadMemberRow[];
  } | null>(null);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState<string | null>(null);

  const [pubForm, setPubForm] = useState({
    meta: "",
    title: "",
    description: "",
    tag: "",
    quarter: "Other",
    publisher: "Other",
    scopusIndexed: false,
    link: "",
    linkLabel: "View article",
  });
  const [pubAuthors, setPubAuthors] = useState<AuthorRowInput[]>([
    { name: "", scholarLink: "" },
  ]);
  const [pubMessage, setPubMessage] = useState<string | null>(null);
  const [pubError, setPubError] = useState<string | null>(null);
  const [pubLoading, setPubLoading] = useState(false);

  const [memberEdits, setMemberEdits] = useState<
    Record<
      string,
      {
        displayName: string;
        mobile: string;
        studentId: string;
        studentEmail: string;
        scholarLink: string;
        designation: string;
      }
    >
  >({});
  const [memberEditSaving, setMemberEditSaving] = useState(false);
  const [memberEditError, setMemberEditError] = useState<string | null>(null);
  const [memberEditMessage, setMemberEditMessage] = useState<string | null>(null);

  const [memberForm, setMemberForm] = useState({
    displayName: "",
    email: "",
    mobile: "",
    studentId: "",
    studentEmail: "",
    scholarLink: "",
  });
  const [memberSaving, setMemberSaving] = useState(false);
  const [memberCreateError, setMemberCreateError] = useState<string | null>(null);
  const [memberCreateMessage, setMemberCreateMessage] = useState<string | null>(null);

  const [confs, setConfs] = useState<ConferenceDto[]>([]);
  const [confsLoading, setConfsLoading] = useState(true);
  const [confsError, setConfsError] = useState<string | null>(null);
  const [confMessage, setConfMessage] = useState<string | null>(null);

  const [confForm, setConfForm] = useState<{
    name: string;
    title: string;
    date: string;
    link: string;
    authorIds: string[];
    extraAuthorIds: string[];
  }>({
    name: "",
    title: "",
    date: "",
    link: "",
    authorIds: [],
    extraAuthorIds: [],
  });
  const [confSaving, setConfSaving] = useState(false);

  const [editingConfId, setEditingConfId] = useState<string | null>(null);
  const [editingConfForm, setEditingConfForm] = useState<{
    title: string;
    date: string;
    link: string;
    status: ConferenceDto["status"];
    authorIds: string[];
    extraAuthorIds: string[];
  }>({
    title: "",
    date: "",
    link: "",
    status: "submitted",
    authorIds: [],
    extraAuthorIds: [],
  });
  const [confEditSaving, setConfEditSaving] = useState(false);

  const [publishingConfId, setPublishingConfId] = useState<string | null>(null);
  const [paperForm, setPaperForm] = useState({
    title: "",
    description: "",
    doi: "",
    meta: "Conference Paper",
    tag: "",
    link: "",
    linkLabel: "View article",
  });
  const [paperAuthors, setPaperAuthors] = useState<AuthorRowInput[]>([
    { name: "", scholarLink: "" },
  ]);
  const [paperSaving, setpaperSaving] = useState(false);
  const [paperMessage, setPaperMessage] = useState<string | null>(null);
  const [paperError, setPaperError] = useState<string | null>(null);

  const loadTeam = async () => {
    if (!firebaseUser) return;
    try {
      setTeamLoading(true);
      setTeamError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getMyTeam(idToken);
      setTeam(data);
    } catch (err) {
      console.error("Failed to load team:", err);
      setTeamError(err instanceof Error ? err.message : "Failed to load team");
    } finally {
      setTeamLoading(false);
    }
  };

  const loadConfs = async () => {
    if (!firebaseUser) return;
    try {
      setConfsLoading(true);
      setConfsError(null);
      const idToken = await firebaseUser.getIdToken();
      const data = await getMyConferences(idToken);
      setConfs(data);
    } catch (err) {
      console.error("Failed to load conferences:", err);
      setConfsError(err instanceof Error ? err.message : "Failed to load conferences");
    } finally {
      setConfsLoading(false);
    }
  };

  const loadAuthors = async () => {
    if (!firebaseUser) return;
    try {
      setAuthorsLoading(true);
      setAuthorsError(null);
      const idToken = await firebaseUser.getIdToken();
      const [data, dir] = await Promise.all([
        getMyAuthors(idToken),
        getLeadAuthorDirectory(idToken).catch(() => []),
      ]);
      setAuthors(data);
      setAuthorDirectory(dir);
    } catch (err) {
      console.error("Failed to load authors:", err);
      setAuthorsError(err instanceof Error ? err.message : "Failed to load authors");
    } finally {
      setAuthorsLoading(false);
    }
  };

  useEffect(() => {
    if (!firebaseUser) return;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (cancelled) return;
      loadTeam();
      loadConfs();
      loadAuthors();
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  const handleLeadPubChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setPubForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleLeadPubSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    setPubMessage(null);
    setPubError(null);

    try {
      setPubLoading(true);
      const activeAuthors = pubAuthors.filter((a) => a.name.trim() !== "");
      if (activeAuthors.length === 0) {
        throw new Error("At least one author is required.");
      }

      const idToken = await firebaseUser.getIdToken();
      await createPublicationAsLead(idToken, {
        ...pubForm,
        authors: serializeAuthorRows(activeAuthors),
      });

      setPubMessage(
        "Publication submitted successfully. It is now pending admin approval."
      );
      setPubForm({
        meta: "",
        title: "",
        description: "",
        tag: "",
        quarter: "Other",
        publisher: "Other",
        scopusIndexed: false,
        link: "",
        linkLabel: "View article",
      });
      setPubAuthors([{ name: "", scholarLink: "" }]);
      await loadAuthors();
    } catch (err) {
      console.error("Failed to submit publication:", err);
      setPubError(err instanceof Error ? err.message : "Failed to submit publication");
    } finally {
      setPubLoading(false);
    }
  };

  const handleMemberFormChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setMemberForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    setMemberCreateError(null);
    setMemberCreateMessage(null);

    try {
      setMemberSaving(true);
      const idToken = await firebaseUser.getIdToken();
      await createMyMember(idToken, memberForm);
      setMemberCreateMessage("New member added to your team.");
      setMemberForm({
        displayName: "",
        email: "",
        mobile: "",
        studentId: "",
        studentEmail: "",
        scholarLink: "",
      });
      await loadTeam();
      await loadAuthors();
    } catch (err) {
      console.error("Failed to create member:", err);
      setMemberCreateError(err instanceof Error ? err.message : "Failed to create member");
    } finally {
      setMemberSaving(false);
    }
  };

  const startEditMember = (member: LeadMemberRow) => {
    setMemberEditError(null);
    setMemberEditMessage(null);
    setMemberEdits((prev) => ({
      ...prev,
      [member._id]: {
        displayName: member.displayName || "",
        mobile: member.mobile || "",
        studentId: member.studentId || "",
        studentEmail: member.studentEmail || "",
        scholarLink: member.scholarLink || "",
        designation: member.designation || "",
      },
    }));
  };

  const handleMemberEditFieldChange = (
    memberId: string,
    field:
      | "displayName"
      | "mobile"
      | "studentId"
      | "studentEmail"
      | "scholarLink"
      | "designation",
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
          scholarLink: "",
          designation: "",
        }),
        [field]: value,
      },
    }));
  };

  const handleSaveMemberEdit = async (memberId: string) => {
    if (!firebaseUser) return;
    const data = memberEdits[memberId];
    if (!data) return;

    setMemberEditError(null);
    setMemberEditMessage(null);

    try {
      setMemberEditSaving(true);
      const idToken = await firebaseUser.getIdToken();
      await updateMyMember(idToken, memberId, data);
      setMemberEditMessage("Member information updated.");
      setMemberEdits((prev) => {
        const copy = { ...prev };
        delete copy[memberId];
        return copy;
      });
      await loadTeam();
      await loadAuthors();
    } catch (err) {
      console.error("Failed to update member:", err);
      setMemberEditError(err instanceof Error ? err.message : "Failed to update member");
    } finally {
      setMemberEditSaving(false);
    }
  };

  const handleConfChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setConfForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAuthorsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions).map((o) => o.value);
    setConfForm((prev) => ({ ...prev, authorIds: values }));
  };

  const handleExtraAuthorsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions).map((o) => o.value);
    setConfForm((prev) => ({ ...prev, extraAuthorIds: values }));
  };

  const handleConfSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    setConfMessage(null);
    setConfsError(null);

    try {
      setConfSaving(true);
      const idToken = await firebaseUser.getIdToken();
      await createConference(idToken, confForm);
      setConfMessage("Conference created successfully.");
      setConfForm({
        name: "",
        title: "",
        date: "",
        link: "",
        authorIds: [],
        extraAuthorIds: [],
      });
      await loadConfs();
    } catch (err) {
      console.error("Failed to create conference:", err);
      setConfsError(err instanceof Error ? err.message : "Failed to create conference");
    } finally {
      setConfSaving(false);
    }
  };

  const handleStatusChange = async (
    confId: string,
    status: ConferenceDto["status"]
  ) => {
    if (!firebaseUser) return;
    try {
      setConfsError(null);
      setConfMessage(null);
      const idToken = await firebaseUser.getIdToken();
      await updateConference(idToken, confId, { status });
      setConfMessage(`Conference marked as ${status}.`);
      await loadConfs();
    } catch (err) {
      console.error("Failed to update status:", err);
      setConfsError(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const startEditConference = (conf: ConferenceDto) => {
    setConfsError(null);
    setConfMessage(null);
    setEditingConfId(conf._id);
    setEditingConfForm({
      title: conf.title || "",
      date: conf.date ? conf.date.slice(0, 10) : "",
      link: conf.link || "",
      status: conf.status || "submitted",
      authorIds:
        conf.authors && conf.authors.length > 0
          ? conf.authors.map((a) => a._id)
          : [],
      extraAuthorIds:
        conf.extraAuthors && conf.extraAuthors.length > 0
          ? conf.extraAuthors.map((a) => a._id)
          : [],
    });
  };

  const handleEditConfChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setEditingConfForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditConfAuthorsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions).map((o) => o.value);
    setEditingConfForm((prev) => ({ ...prev, authorIds: values }));
  };

  const handleEditConfExtraAuthorsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const values = Array.from(e.target.selectedOptions).map((o) => o.value);
    setEditingConfForm((prev) => ({ ...prev, extraAuthorIds: values }));
  };

  const handleConfEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !editingConfId) return;

    setConfsError(null);
    setConfMessage(null);

    try {
      setConfEditSaving(true);
      const idToken = await firebaseUser.getIdToken();
      await updateConference(idToken, editingConfId, {
        title: editingConfForm.title,
        date: editingConfForm.date,
        link: editingConfForm.link,
        status: editingConfForm.status,
        authorIds: editingConfForm.authorIds,
        extraAuthorIds: editingConfForm.extraAuthorIds,
      });
      setConfMessage("Conference updated successfully.");
      setEditingConfId(null);
      setEditingConfForm({
        title: "",
        date: "",
        link: "",
        status: "submitted",
        authorIds: [],
        extraAuthorIds: [],
      });
      await loadConfs();
    } catch (err) {
      console.error("Failed to update conference:", err);
      setConfsError(err instanceof Error ? err.message : "Failed to update conference");
    } finally {
      setConfEditSaving(false);
    }
  };

  const cancelConfEdit = () => {
    setEditingConfId(null);
    setEditingConfForm({
      title: "",
      date: "",
      link: "",
      status: "submitted",
      authorIds: [],
      extraAuthorIds: [],
    });
  };

  const handlePaperChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPaperForm((prev) => ({ ...prev, [name]: value }));
  };

  const openPublishPaperModal = (conf: ConferenceDto) => {
    const prefilled: AuthorRowInput[] = [];
    for (const m of conf.authors || []) {
      const dir = authorDirectory.find((d) => d.userId === m._id);
      prefilled.push({
        name: m.displayName || m.email || "",
        scholarLink: dir?.scholarLink || "",
        userId: m._id,
      });
    }
    for (const a of conf.extraAuthors || []) {
      const dir = authorDirectory.find((d) => d.authorId === a._id);
      prefilled.push({
        name: a.name || a.email || "",
        scholarLink: dir?.scholarLink || "",
        authorId: a._id,
      });
    }
    setPaperAuthors(prefilled.length > 0 ? prefilled : [{ name: "", scholarLink: "" }]);
    setPaperForm({
      title: conf.title || "",
      description: "",
      doi: "",
      meta: "Conference Paper",
      tag: "",
      link: "",
      linkLabel: "View article",
    });
    setPaperMessage(null);
    setPaperError(null);
    setPublishingConfId(conf._id);
  };

  const handlePublishPaperSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !publishingConfId) return;

    setPaperMessage(null);
    setPaperError(null);

    try {
      setpaperSaving(true);
      const activeAuthors = paperAuthors.filter((a) => a.name.trim() !== "");
      if (activeAuthors.length === 0) {
        throw new Error("At least one author is required.");
      }

      const idToken = await firebaseUser.getIdToken();
      await publishConferencePaper(idToken, publishingConfId, {
        ...paperForm,
        authors: serializeAuthorRows(activeAuthors),
      });

      setPaperMessage(
        "Paper submitted successfully! It is now pending admin approval."
      );
      setPaperForm({
        title: "",
        description: "",
        doi: "",
        meta: "Conference Paper",
        tag: "",
        link: "",
        linkLabel: "View article",
      });
      setPaperAuthors([{ name: "", scholarLink: "" }]);
      setPublishingConfId(null);
      await loadConfs();
      await loadAuthors();
    } catch (err) {
      console.error("Failed to submit paper:", err);
      setPaperError(err instanceof Error ? err.message : "Failed to submit paper");
    } finally {
      setpaperSaving(false);
    }
  };

  const cancelPaperSubmit = () => {
    setPublishingConfId(null);
    setPaperForm({
      title: "",
      description: "",
      doi: "",
      meta: "Conference Paper",
      tag: "",
      link: "",
      linkLabel: "View article",
    });
    setPaperAuthors([{ name: "", scholarLink: "" }]);
    setPaperMessage(null);
    setPaperError(null);
  };

  return (
    <ProtectedRoute allowedRoles={["lead", "admin"]}>
      <Layout fullWidth>
        <DashboardShell
          title="Lead Panel"
          activeSection={activeSection}
          onSelect={setActiveSection}
          items={[
            { id: "team", label: "Manage Team", icon: Users },
            { id: "conference", label: "Manage Conference", icon: Calendar },
            { id: "addPublication", label: "Add Publication", icon: FilePlus2 },
            { id: "profile", label: "My Profile", icon: UserCircle },
          ]}
        >
          <div className="space-y-6">
            {activeSection === "profile" && <ProfileEditor />}
            {activeSection === "team" && (
              <section className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Manage Team
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    View, add, and update students under your lead role, and manage external authors with saved Google Scholar links.
                  </p>
                </div>

                {teamError && <Alert tone="error">{teamError}</Alert>}
                {memberCreateError && <Alert tone="error">{memberCreateError}</Alert>}
                {memberCreateMessage && <Alert tone="success">{memberCreateMessage}</Alert>}
                {memberEditError && <Alert tone="error">{memberEditError}</Alert>}
                {memberEditMessage && <Alert tone="success">{memberEditMessage}</Alert>}

                {teamLoading && (
                  <div className="text-sm text-inkMuted">Loading team...</div>
                )}

                {!teamLoading && team && (
                  <>
                    <Card className="p-4">
                      <div className="text-xs font-semibold text-midTeal dark:text-accentTeal">
                        Lead
                      </div>
                      <div className="text-xl font-semibold text-ink">
                        {team.lead?.displayName || team.lead?.name || "You"}
                      </div>
                      <div className="text-xs text-inkMuted">{team.lead?.email}</div>
                    </Card>

                    <Card className="p-5">
                      <h2 className="mb-1 text-lg font-semibold text-ink">
                        Add New Member to Your Team
                      </h2>
                      <p className="mb-3 text-xs text-inkSecondary">
                        Add a member under your lead. Existing member accounts with this email will attach to your team.
                      </p>

                      <form
                        onSubmit={handleCreateMember}
                        className="grid gap-3 text-xs md:grid-cols-2 lg:grid-cols-3"
                      >
                        <div>
                          <FieldLabel>Name</FieldLabel>
                          <Input
                            type="text"
                            name="displayName"
                            value={memberForm.displayName}
                            onChange={handleMemberFormChange}
                          />
                        </div>
                        <div>
                          <FieldLabel>Email *</FieldLabel>
                          <Input
                            type="email"
                            name="email"
                            value={memberForm.email}
                            onChange={handleMemberFormChange}
                            required
                          />
                        </div>
                        <div>
                          <FieldLabel>Mobile</FieldLabel>
                          <Input
                            type="text"
                            name="mobile"
                            value={memberForm.mobile}
                            onChange={handleMemberFormChange}
                          />
                        </div>
                        <div>
                          <FieldLabel>Student ID</FieldLabel>
                          <Input
                            type="text"
                            name="studentId"
                            value={memberForm.studentId}
                            onChange={handleMemberFormChange}
                          />
                        </div>
                        <div>
                          <FieldLabel>Student Email</FieldLabel>
                          <Input
                            type="email"
                            name="studentEmail"
                            value={memberForm.studentEmail}
                            onChange={handleMemberFormChange}
                          />
                        </div>
                        <div>
                          <FieldLabel>Google Scholar ID / URL</FieldLabel>
                          <Input
                            type="text"
                            name="scholarLink"
                            value={memberForm.scholarLink}
                            onChange={handleMemberFormChange}
                            placeholder="ID or https://scholar.google.com/..."
                          />
                        </div>
                        <div className="flex items-end justify-end md:col-span-2 lg:col-span-3">
                          <Button type="submit" size="sm" pill disabled={memberSaving}>
                            {memberSaving ? "Saving..." : "Add Member"}
                          </Button>
                        </div>
                      </form>
                    </Card>

                    <Card className="p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-semibold text-ink">
                            Central Researcher &amp; Author Directory
                          </h2>
                          <p className="mt-1 text-xs text-inkSecondary">
                            All Meet the Team members and saved collaborators are linked centrally. Type any new co-author in <strong>Add Publication</strong> or <strong>Submit Conference Paper</strong> to auto-create their profile; only Admins can edit or delete author profiles if corrections are needed.
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="xs"
                          pill
                          onClick={loadAuthors}
                        >
                          Refresh
                        </Button>
                      </div>

                      {authorsLoading && (
                        <div className="text-xs text-inkMuted">Loading authors...</div>
                      )}
                      {!authorsLoading && authorsError && (
                        <div className="text-xs text-red-600">{authorsError}</div>
                      )}
                      {!authorsLoading && !authorsError && authorDirectory.length === 0 && (
                        <div className="text-xs text-inkMuted">
                          No researchers or authors in directory yet.
                        </div>
                      )}
                      {!authorsLoading && !authorsError && authorDirectory.length > 0 && (
                        <div className="grid gap-3 text-xs md:grid-cols-2 lg:grid-cols-3">
                          {authorDirectory.map((entry) => {
                            const scholarHref = safeUrl(entry.scholarLink);
                            const profileId = entry.userId || entry.authorId;
                            return (
                              <div
                                key={entry.key}
                                className="rounded-xl border border-hairline bg-surfaceSubtle px-3.5 py-3"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="font-semibold text-ink">
                                    {entry.name}
                                  </div>
                                  <Badge tone={entry.source === "user" ? "teal" : "neutral"}>
                                    {entry.source === "user" ? "Team" : "Author"}
                                  </Badge>
                                </div>
                                {entry.designation && (
                                  <div className="mt-0.5 text-[11px] text-inkSecondary">
                                    {entry.designation}
                                  </div>
                                )}
                                <div className="text-[11px] text-inkMuted">
                                  {entry.affiliation || "No affiliation"}
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-3">
                                  {profileId && (
                                    <a
                                      href={`/profile/${profileId}`}
                                      className="text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                                    >
                                      View profile →
                                    </a>
                                  )}
                                  {scholarHref && (
                                    <a
                                      href={scholarHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-medium text-inkSecondary hover:text-midTeal dark:hover:text-accentTeal"
                                    >
                                      <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />
                                      <span>Scholar</span>
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </Card>

                    <Card className="p-5">
                      <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-ink">
                          Team Members
                        </h2>
                        <Badge tone="teal">Total: {team.members?.length || 0}</Badge>
                      </div>

                      {!team.members || team.members.length === 0 ? (
                        <div className="text-sm text-inkMuted">
                          No members assigned to you yet.
                        </div>
                      ) : (
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {team.members.map((m) => {
                            const edit = memberEdits[m._id];
                            const isEditing = !!edit;
                            const memberScholar = safeUrl(m.scholarLink);

                            return (
                              <div
                                key={m._id}
                                className="rounded-xl border border-hairline bg-surfaceSubtle px-3.5 py-3 text-xs"
                              >
                                {isEditing ? (
                                  <>
                                    <div className="mb-1.5">
                                      <FieldLabel>Name</FieldLabel>
                                      <Input
                                        type="text"
                                        value={edit.displayName}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "displayName",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="mb-1.5">
                                      <FieldLabel>Designation</FieldLabel>
                                      <Input
                                        type="text"
                                        value={edit.designation}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "designation",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="mb-1.5">
                                      <FieldLabel>Google Scholar ID / URL</FieldLabel>
                                      <Input
                                        type="text"
                                        value={edit.scholarLink}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "scholarLink",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="mb-1.5">
                                      <FieldLabel>Student ID</FieldLabel>
                                      <Input
                                        type="text"
                                        value={edit.studentId}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "studentId",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="mb-1.5">
                                      <FieldLabel>Mobile</FieldLabel>
                                      <Input
                                        type="text"
                                        value={edit.mobile}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "mobile",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="mb-2">
                                      <FieldLabel>Student Email</FieldLabel>
                                      <Input
                                        type="email"
                                        value={edit.studentEmail}
                                        onChange={(e) =>
                                          handleMemberEditFieldChange(
                                            m._id,
                                            "studentEmail",
                                            e.target.value
                                          )
                                        }
                                        className="py-1 text-xs"
                                      />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                      <Button
                                        size="xs"
                                        pill
                                        onClick={() => handleSaveMemberEdit(m._id)}
                                        disabled={memberEditSaving}
                                      >
                                        {memberEditSaving ? "Saving..." : "Save"}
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
                                  </>
                                ) : (
                                  <>
                                    <div className="mb-1 font-semibold text-ink">
                                      {m.displayName ||
                                        m.studentEmail ||
                                        m.email ||
                                        "Unnamed Member"}
                                    </div>
                                    {m.designation && (
                                      <div className="text-[11px] font-medium text-midTeal dark:text-accentTeal">
                                        {m.designation}
                                      </div>
                                    )}
                                    <div className="text-[11px] text-inkSecondary">
                                      ID: {m.studentId || "—"}
                                    </div>
                                    <div className="text-[11px] text-inkSecondary">
                                      Mobile: {m.mobile || "—"}
                                    </div>
                                    <div className="text-[11px] text-inkMuted">
                                      Email: {m.studentEmail || m.email || "—"}
                                    </div>
                                    {memberScholar && (
                                      <a
                                        href={memberScholar}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                                      >
                                        <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.75} />
                                        <span>Scholar Linked</span>
                                      </a>
                                    )}
                                    <div className="mt-2 flex justify-end">
                                      <Button
                                        variant="outline"
                                        size="xs"
                                        pill
                                        onClick={() => startEditMember(m)}
                                      >
                                        Edit
                                      </Button>
                                    </div>
                                  </>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </Card>
                  </>
                )}
              </section>
            )}

            {activeSection === "conference" && (
              <section className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Manage Conference
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    Create and track conference submissions for your team. Authors can be selected from your team members and external author list.
                  </p>
                </div>

                {confMessage && <Alert tone="success">{confMessage}</Alert>}
                {confsError && <Alert tone="error">{confsError}</Alert>}

                <div className="grid gap-6 lg:grid-cols-[1.2fr_1.8fr]">
                  <Card className="p-5">
                    <form onSubmit={handleConfSubmit} className="space-y-3">
                      <h2 className="text-lg font-semibold text-ink">
                        Add Conference
                      </h2>
                      <p className="text-xs text-inkSecondary">
                        Fill in the conference details and choose authors from your team and external author list.
                      </p>

                      <div>
                        <FieldLabel>Conference Name *</FieldLabel>
                        <Input
                          type="text"
                          name="name"
                          value={confForm.name}
                          onChange={handleConfChange}
                          placeholder="e.g., IEEE Conference 2025"
                          required
                        />
                      </div>

                      <div>
                        <FieldLabel>Title *</FieldLabel>
                        <Input
                          type="text"
                          name="title"
                          value={confForm.title}
                          onChange={handleConfChange}
                          required
                        />
                      </div>

                      <div>
                        <FieldLabel>Conference Date *</FieldLabel>
                        <Input
                          type="date"
                          name="date"
                          value={confForm.date}
                          onChange={handleConfChange}
                          required
                        />
                      </div>

                      <div>
                        <FieldLabel>Conference Link *</FieldLabel>
                        <Input
                          type="url"
                          name="link"
                          value={confForm.link}
                          onChange={handleConfChange}
                          required
                        />
                      </div>

                      <div>
                        <FieldLabel>Authors (from your team)</FieldLabel>
                        <Select
                          multiple
                          value={confForm.authorIds}
                          onChange={handleAuthorsChange}
                          className="h-28"
                        >
                          {team?.members &&
                            team.members.map((m) => (
                              <option key={m._id} value={m._id}>
                                {m.displayName || m.studentEmail || m.email} (
                                {m.studentId || m.mobile || "no id"})
                              </option>
                            ))}
                        </Select>
                        <p className="mt-1 text-[11px] text-inkMuted">
                          Hold Ctrl/Command to select multiple authors.
                        </p>
                      </div>

                      <div>
                        <FieldLabel>External Authors</FieldLabel>
                        <Select
                          multiple
                          value={confForm.extraAuthorIds}
                          onChange={handleExtraAuthorsChange}
                          className="h-28"
                        >
                          {authors &&
                            authors.map((a) => (
                              <option key={a._id} value={a._id}>
                                {a.name}
                                {a.affiliation ? ` – ${a.affiliation}` : ""}
                              </option>
                            ))}
                        </Select>
                      </div>

                      <Button type="submit" size="sm" pill disabled={confSaving}>
                        {confSaving ? "Saving..." : "Create Conference"}
                      </Button>
                    </form>
                  </Card>

                  <Card className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-ink">
                        Your Conferences
                      </h2>
                      <Button variant="outline" size="xs" pill onClick={loadConfs}>
                        Refresh
                      </Button>
                    </div>

                    {confsLoading && (
                      <div className="text-sm text-inkMuted">Loading conferences...</div>
                    )}
                    {!confsLoading && confs.length === 0 && (
                      <div className="text-sm text-inkMuted">
                        No conferences created yet.
                      </div>
                    )}

                    {!confsLoading && confs.length > 0 && (
                      <div className="grid gap-4 md:grid-cols-2">
                        {confs.map((conf) => {
                          const isEditing = editingConfId === conf._id;
                          const confHref = safeUrl(conf.link);

                          if (isEditing) {
                            return (
                              <form
                                key={conf._id}
                                onSubmit={handleConfEditSubmit}
                                className="flex flex-col gap-2 rounded-xl border border-hairline bg-surfaceSubtle p-3 text-xs"
                              >
                                <div>
                                  <FieldLabel>Title</FieldLabel>
                                  <Input
                                    type="text"
                                    name="title"
                                    value={editingConfForm.title}
                                    onChange={handleEditConfChange}
                                    className="py-1 text-xs"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <FieldLabel>Date</FieldLabel>
                                    <Input
                                      type="date"
                                      name="date"
                                      value={editingConfForm.date}
                                      onChange={handleEditConfChange}
                                      className="py-1 text-xs"
                                    />
                                  </div>
                                  <div>
                                    <FieldLabel>Status</FieldLabel>
                                    <Select
                                      name="status"
                                      value={editingConfForm.status}
                                      onChange={handleEditConfChange}
                                      className="py-1 text-xs"
                                    >
                                      {STATUS_OPTIONS.map((s) => (
                                        <option key={s} value={s}>
                                          {s}
                                        </option>
                                      ))}
                                    </Select>
                                  </div>
                                </div>
                                <div>
                                  <FieldLabel>Conference Link</FieldLabel>
                                  <Input
                                    type="url"
                                    name="link"
                                    value={editingConfForm.link}
                                    onChange={handleEditConfChange}
                                    className="py-1 text-xs"
                                  />
                                </div>
                                <div>
                                  <FieldLabel>Team Authors</FieldLabel>
                                  <Select
                                    multiple
                                    value={editingConfForm.authorIds}
                                    onChange={handleEditConfAuthorsChange}
                                    className="h-20 py-1 text-xs"
                                  >
                                    {team?.members &&
                                      team.members.map((m) => (
                                        <option key={m._id} value={m._id}>
                                          {m.displayName || m.studentEmail || m.email}
                                        </option>
                                      ))}
                                  </Select>
                                </div>
                                <div>
                                  <FieldLabel>External Authors</FieldLabel>
                                  <Select
                                    multiple
                                    value={editingConfForm.extraAuthorIds}
                                    onChange={handleEditConfExtraAuthorsChange}
                                    className="h-20 py-1 text-xs"
                                  >
                                    {authors &&
                                      authors.map((a) => (
                                        <option key={a._id} value={a._id}>
                                          {a.name}
                                        </option>
                                      ))}
                                  </Select>
                                </div>
                                <div className="mt-1 flex justify-end gap-2">
                                  <Button
                                    type="submit"
                                    size="xs"
                                    pill
                                    disabled={confEditSaving}
                                  >
                                    {confEditSaving ? "Saving..." : "Save"}
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="xs"
                                    pill
                                    onClick={cancelConfEdit}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </form>
                            );
                          }

                          const memberNames =
                            conf.authors && conf.authors.length > 0
                              ? conf.authors.map(
                                  (a) => a.displayName || a.email || "Unnamed"
                                )
                              : [];
                          const externalNames =
                            conf.extraAuthors && conf.extraAuthors.length > 0
                              ? conf.extraAuthors.map(
                                  (a) => a.name || a.email || "Unnamed External"
                                )
                              : [];
                          const allAuthorNames = [...memberNames, ...externalNames];

                          return (
                            <div
                              key={conf._id}
                              className="flex flex-col gap-2 rounded-xl border border-hairline bg-surfaceSubtle p-3 text-xs"
                            >
                              <div>
                                <div className="line-clamp-2 font-semibold text-ink">
                                  {conf.title}
                                </div>
                                <div className="text-[11px] text-inkMuted">
                                  {conf.date
                                    ? new Date(conf.date).toLocaleDateString()
                                    : "No date"}
                                </div>
                              </div>

                              <div>
                                <span className="text-[11px] font-semibold text-inkSecondary">
                                  Authors:
                                </span>
                                <div className="text-[11px] text-inkMuted">
                                  {allAuthorNames.length > 0
                                    ? allAuthorNames.join(", ")
                                    : "Not set"}
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <span className="text-[11px] text-inkMuted">Status:</span>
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
                                  className="text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                                >
                                  View conference →
                                </a>
                              )}

                              <div className="mt-1 flex flex-wrap gap-1">
                                {STATUS_OPTIONS.map((s) => (
                                  <button
                                    key={s}
                                    type="button"
                                    onClick={() => handleStatusChange(conf._id, s)}
                                    disabled={conf.status === s}
                                    className={`rounded-full border px-2 py-0.5 text-[10px] ${
                                      conf.status === s
                                        ? "cursor-default border-midTeal bg-midTeal text-white"
                                        : "border-midTeal/40 text-midTeal hover:bg-midTeal/10 dark:text-accentTeal"
                                    }`}
                                  >
                                    {s}
                                  </button>
                                ))}
                              </div>

                              <div className="mt-1 flex flex-wrap justify-end gap-2">
                                {conf.status === "published" && !conf.paper?.title && (
                                  <Button
                                    size="xs"
                                    pill
                                    onClick={() => openPublishPaperModal(conf)}
                                  >
                                    Submit as Publication
                                  </Button>
                                )}
                                {conf.status === "published" && conf.paper?.title && (
                                  <Badge tone="success">Published ✓</Badge>
                                )}
                                <Button
                                  variant="outline"
                                  size="xs"
                                  pill
                                  onClick={() => startEditConference(conf)}
                                >
                                  Edit Details / Authors
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </Card>
                </div>
              </section>
            )}

            {publishingConfId && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                <Card className="max-h-[90vh] w-full max-w-3xl overflow-y-auto shadow-elevated">
                  <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-surface px-6 py-4">
                    <h2 className="text-lg font-semibold text-ink">
                      Submit Conference Paper as Publication
                    </h2>
                    <button
                      type="button"
                      onClick={cancelPaperSubmit}
                      className="text-2xl text-inkMuted hover:text-ink"
                    >
                      ×
                    </button>
                  </div>

                  <form onSubmit={handlePublishPaperSubmit} className="space-y-4 p-6">
                    {paperMessage && <Alert tone="success">{paperMessage}</Alert>}
                    {paperError && <Alert tone="error">{paperError}</Alert>}

                    <div>
                      <FieldLabel>Paper Title *</FieldLabel>
                      <Input
                        type="text"
                        name="title"
                        value={paperForm.title}
                        onChange={handlePaperChange}
                        placeholder="Enter paper title"
                        required
                      />
                    </div>

                    <PublicationAuthorsEditor
                      authors={paperAuthors}
                      onChange={setPaperAuthors}
                      directory={authorDirectory}
                      label="Authors (pre-filled from conference with linked Scholar profiles)"
                    />

                    <div>
                      <FieldLabel>Description *</FieldLabel>
                      <Textarea
                        name="description"
                        value={paperForm.description}
                        onChange={handlePaperChange}
                        placeholder="Brief description of the paper"
                        required
                        rows={4}
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <FieldLabel>DOI Link</FieldLabel>
                        <Input
                          type="url"
                          name="doi"
                          value={paperForm.doi}
                          onChange={handlePaperChange}
                          placeholder="e.g., https://doi.org/10.xxxx"
                        />
                      </div>

                      <div>
                        <FieldLabel>Paper Link</FieldLabel>
                        <Input
                          type="url"
                          name="link"
                          value={paperForm.link}
                          onChange={handlePaperChange}
                          placeholder="Full link to paper"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <FieldLabel>Meta</FieldLabel>
                        <Input
                          type="text"
                          name="meta"
                          value={paperForm.meta}
                          onChange={handlePaperChange}
                          placeholder="e.g., 2025 • Conference"
                        />
                      </div>

                      <div>
                        <FieldLabel>Research Area Tag</FieldLabel>
                        <Input
                          type="text"
                          name="tag"
                          value={paperForm.tag}
                          onChange={handlePaperChange}
                          placeholder="e.g., Neural Engineering, AI"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-hairline pt-4">
                      <Button
                        variant="secondary"
                        size="sm"
                        pill
                        onClick={cancelPaperSubmit}
                        disabled={paperSaving}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" pill disabled={paperSaving}>
                        {paperSaving ? "Submitting..." : "Submit Publication"}
                      </Button>
                    </div>
                  </form>
                </Card>
              </div>
            )}

            {activeSection === "addPublication" && (
              <section className="space-y-5">
                <div>
                  <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                    Submit Publication
                  </h1>
                  <p className="mt-1 text-sm text-inkSecondary">
                    Submit your team&apos;s publication to NEDAAS.{" "}
                    <span className="font-semibold text-ink">
                      Submissions remain &quot;pending&quot; until an admin approves them.
                    </span>
                  </p>
                </div>

                {pubMessage && <Alert tone="success">{pubMessage}</Alert>}
                {pubError && <Alert tone="error">{pubError}</Alert>}

                <Card className="max-w-3xl p-6">
                  <form onSubmit={handleLeadPubSubmit} className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <FieldLabel>Meta (e.g., 2025 • Conference)</FieldLabel>
                        <Input
                          type="text"
                          name="meta"
                          value={pubForm.meta}
                          onChange={handleLeadPubChange}
                          required
                        />
                      </div>
                      <div>
                        <FieldLabel>Quarter</FieldLabel>
                        <Select
                          name="quarter"
                          value={pubForm.quarter}
                          onChange={handleLeadPubChange}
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
                          onChange={handleLeadPubChange}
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

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-inkSecondary">
                      <input
                        type="checkbox"
                        name="scopusIndexed"
                        checked={pubForm.scopusIndexed}
                        onChange={handleLeadPubChange}
                        className="h-4 w-4 rounded border-hairline text-midTeal focus:ring-accentTeal"
                      />
                      Indexed in Scopus
                    </label>

                    <div>
                      <FieldLabel>Title</FieldLabel>
                      <Input
                        type="text"
                        name="title"
                        value={pubForm.title}
                        onChange={handleLeadPubChange}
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
                        onChange={handleLeadPubChange}
                        required
                        placeholder="e.g., Neural Engineering, AI"
                      />
                    </div>

                    <div>
                      <FieldLabel>Description / Abstract (short)</FieldLabel>
                      <Textarea
                        name="description"
                        value={pubForm.description}
                        onChange={handleLeadPubChange}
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
                          onChange={handleLeadPubChange}
                          required
                          placeholder="https://doi.org/..."
                        />
                      </div>
                      <div>
                        <FieldLabel>Link Label</FieldLabel>
                        <Input
                          type="text"
                          name="linkLabel"
                          value={pubForm.linkLabel}
                          onChange={handleLeadPubChange}
                        />
                      </div>
                    </div>

                    <Button type="submit" size="md" pill disabled={pubLoading}>
                      {pubLoading ? "Submitting..." : "Submit Publication"}
                    </Button>
                  </form>
                </Card>
              </section>
            )}
          </div>
        </DashboardShell>
      </Layout>
    </ProtectedRoute>
  );
}
