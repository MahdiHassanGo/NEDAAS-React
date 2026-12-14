import { safeUrl } from "./safeUrl";
import type {
  PublicProfileDto,
  TeamDirectoryResponse,
  TeamGroup,
  UserRole,
} from "./teamDefaults";

export type {
  PublicProfileDto,
  TeamDirectoryResponse,
  TeamGroup,
  TeamGroupsDto,
} from "./teamDefaults";

const DEFAULT_API_BASE = "https://nedaas-backend-five.vercel.app";

export function resolveApiUrl(
  path: string,
  baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL
): string {
  const safeBase = (safeUrl(baseUrl) || DEFAULT_API_BASE).replace(/\/+$/, "");
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${safeBase}${normalizedPath}`;
}

export type { UserRole };

export interface UserDto {
  _id: string;
  email: string;
  displayName?: string | null;
  role: UserRole;
  mobile?: string;
  studentId?: string;
  studentEmail?: string;
  designation?: string;
  teamGroup?: TeamGroup;
  displayOrder?: number;
  showOnHomepage?: boolean;
  isFoundingMember?: boolean;
  affiliation?: string;
  bio?: string;
  researchInterests?: string[];
  photoUrl?: string;
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  websiteUrl?: string;
  publicEmail?: string;
  lead?: {
    _id: string;
    displayName?: string;
    email: string;
    mobile?: string;
  } | null;
  _mergedFrom?: {
    _id: string;
    email?: string;
    displayName?: string;
  };
}

export interface AuthorDto {
  _id: string;
  name: string;
  email?: string;
  affiliation?: string;
  photoUrl?: string;
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  websiteUrl?: string;
  bio?: string;
  lead?: { _id: string; displayName?: string; email: string } | null;
}

export interface AuthorDirectoryDto {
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

export interface ProfileDetailResponse {
  profile: PublicProfileDto;
  publications: PublicationDto[];
  teamMembers: Array<{
    _id: string;
    displayName: string;
    designation: string;
    photoUrl: string;
    scholarLink: string;
  }>;
}

export interface PublicationDto {
  _id: string;
  meta: string;
  title: string;
  authors: string;
  description: string;
  tag: string;
  link: string;
  linkLabel: string;
  quarter: "Q1" | "Q2" | "Q3" | "Q4" | "Other";
  publisher: string;
  scopusIndexed: boolean;
  status: "pending" | "approved" | "rejected";
  createdBy?: { _id: string; email: string; displayName?: string };
  createdAt: string;
}

export interface ConferenceDto {
  _id: string;
  name: string;
  title: string;
  date?: string;
  link?: string;
  status: "submitted" | "accepted" | "presented" | "published";
  lead?: { _id: string; displayName?: string; email: string };
  authors?: Array<{ _id: string; displayName?: string; email: string }>;
  extraAuthors?: Array<{ _id: string; name: string; email?: string; affiliation?: string }>;
  paper?: {
    title?: string;
    authors?: string;
    description?: string;
    doi?: string;
    meta?: string;
    tag?: string;
    link?: string;
    linkLabel?: string;
  };
}

export interface TeamGroupDto {
  lead: { _id: string; displayName?: string; email: string };
  members: Array<{
    _id: string;
    displayName?: string;
    email: string;
    mobile?: string;
    studentId?: string;
    studentEmail?: string;
    name?: string;
  }>;
}

export interface CalendarEventDto {
  _id: string;
  title: string;
  date: string;
  status: "submitted" | "camera-ready" | "registered" | "presented";
  note?: string;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  idToken?: string | null
): Promise<T> {
  const method = (options.method || "GET").toUpperCase();
  const hasBody = Boolean(options.body) || (method !== "GET" && method !== "HEAD");

  const res = await fetch(resolveApiUrl(path), {
    ...options,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const errorData = (await res.json()) as { message?: string };
      message = errorData.message || message;
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

// ---------- AUTH ----------
export function loginWithFirebaseToken(idToken: string) {
  return apiFetch<{ message: string; user: UserDto }>("/api/auth/login", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ idToken }),
  });
}

export function getCurrentUser(idToken: string) {
  return apiFetch<UserDto>(
    "/api/auth/me",
    { method: "GET", credentials: "include" },
    idToken
  );
}

export function updateMyProfile(
  idToken: string,
  data: Partial<{
    displayName: string;
    designation: string;
    affiliation: string;
    bio: string;
    researchInterests: string[] | string;
    photoUrl: string;
    scholarLink: string;
    linkedinUrl: string;
    researchGateUrl: string;
    orcidUrl: string;
    websiteUrl: string;
    publicEmail: string;
    mobile: string;
    studentId: string;
    studentEmail: string;
  }>
) {
  return apiFetch<UserDto>(
    "/api/auth/me",
    { method: "PUT", credentials: "include", body: JSON.stringify(data) },
    idToken
  );
}

// ---------- PUBLIC TEAM & PROFILES ----------
export function getPublicTeam() {
  return apiFetch<TeamDirectoryResponse>("/api/team", {
    method: "GET",
    cache: "no-store",
  });
}

export function getPublicProfile(profileId: string) {
  return apiFetch<ProfileDetailResponse>(
    `/api/profiles/${encodeURIComponent(profileId)}`,
    { method: "GET", cache: "no-store" }
  );
}

// ---------- PUBLIC PUBLICATIONS ----------
export function getPublicationsPublic() {
  return apiFetch<PublicationDto[]>("/api/publications", {
    method: "GET",
    cache: "no-store",
  });
}

export function getPublicationByIdPublic(pubId: string) {
  return apiFetch<PublicationDto>(
    `/api/publications/${encodeURIComponent(pubId)}`,
    { method: "GET" }
  );
}

// ---------- ADMIN ----------
export function getAllUsers(idToken: string) {
  return apiFetch<UserDto[]>("/api/admin/users", { method: "GET" }, idToken);
}

export function updateUserRole(idToken: string, userId: string, role: UserRole) {
  return apiFetch(
    `/api/admin/users/${userId}/role`,
    { method: "PATCH", body: JSON.stringify({ role }) },
    idToken
  );
}

export function createManualUser(
  idToken: string,
  userData: {
    email?: string;
    displayName?: string;
    role: UserRole;
    scholarLink?: string;
    linkedinUrl?: string;
    researchGateUrl?: string;
    orcidUrl?: string;
    websiteUrl?: string;
    publicEmail?: string;
    designation?: string;
    teamGroup?: TeamGroup;
    displayOrder?: number;
    showOnHomepage?: boolean;
    isFoundingMember?: boolean;
    affiliation?: string;
    bio?: string;
    researchInterests?: string[] | string;
    photoUrl?: string;
  }
) {
  return apiFetch<UserDto>(
    "/api/admin/users/manual",
    { method: "POST", body: JSON.stringify(userData) },
    idToken
  );
}

export function deleteUser(idToken: string, userId: string) {
  return apiFetch<{ message: string }>(
    `/api/admin/users/${userId}`,
    { method: "DELETE" },
    idToken
  );
}

export function updateUser(
  idToken: string,
  userId: string,
  data: Partial<{
    displayName: string;
    email: string;
    mobile: string;
    studentId: string;
    studentEmail: string;
    role: UserRole;
    designation: string;
    teamGroup: TeamGroup;
    displayOrder: number;
    showOnHomepage: boolean;
    isFoundingMember: boolean;
    affiliation: string;
    bio: string;
    researchInterests: string[] | string;
    photoUrl: string;
    scholarLink: string;
    linkedinUrl: string;
    researchGateUrl: string;
    orcidUrl: string;
    websiteUrl: string;
    publicEmail: string;
  }>
) {
  return apiFetch<UserDto>(
    `/api/admin/users/${userId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function syncDefaultTeamProfiles(idToken: string) {
  return apiFetch<{
    created: number;
    updated: number;
    total: number;
    publicationsScanned?: number;
    publicationsUpdated?: number;
    authorsCreated?: number;
  }>("/api/admin/teams/sync-defaults", { method: "POST" }, idToken);
}

export function syncAuthorsFromPublications(idToken: string) {
  return apiFetch<{
    publicationsScanned: number;
    publicationsUpdated: number;
    authorsCreated: number;
  }>("/api/admin/authors/sync-from-publications", { method: "POST" }, idToken);
}

export function getAdminAuthorDirectory(idToken: string) {
  return apiFetch<AuthorDirectoryDto[]>(
    "/api/admin/authors/directory",
    { method: "GET" },
    idToken
  );
}

export function getLeadAuthorDirectory(idToken: string) {
  return apiFetch<AuthorDirectoryDto[]>(
    "/api/lead/authors/directory",
    { method: "GET" },
    idToken
  );
}

export function createPublication(idToken: string, pubData: Record<string, unknown>) {
  return apiFetch<PublicationDto>(
    "/api/admin/publications",
    { method: "POST", body: JSON.stringify(pubData) },
    idToken
  );
}

export function getAllPublications(idToken: string) {
  return apiFetch<PublicationDto[]>(
    "/api/admin/publications",
    { method: "GET" },
    idToken
  );
}

export function updatePublicationStatus(
  idToken: string,
  pubId: string,
  status: "pending" | "approved" | "rejected"
) {
  return apiFetch<PublicationDto>(
    `/api/admin/publications/${pubId}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
    idToken
  );
}

export function updatePublication(
  idToken: string,
  pubId: string,
  data: Record<string, unknown>
) {
  return apiFetch<PublicationDto>(
    `/api/admin/publications/${pubId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function getAllTeams(idToken: string) {
  return apiFetch<TeamGroupDto[]>("/api/admin/teams", { method: "GET" }, idToken);
}

export function assignMemberToLead(
  idToken: string,
  payload: { memberId: string; leadId: string }
) {
  return apiFetch(
    "/api/admin/teams/assign-member",
    { method: "POST", body: JSON.stringify(payload) },
    idToken
  );
}

export function updateMemberInfo(
  idToken: string,
  memberId: string,
  data: Record<string, unknown>
) {
  return apiFetch(
    `/api/admin/teams/members/${memberId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function removeMemberFromLead(idToken: string, memberId: string) {
  return apiFetch(
    `/api/admin/teams/members/${memberId}`,
    { method: "DELETE" },
    idToken
  );
}

export function getAllConferences(idToken: string) {
  return apiFetch<ConferenceDto[]>(
    "/api/admin/conferences",
    { method: "GET" },
    idToken
  );
}

export function createConferenceForLead(
  idToken: string,
  data: Record<string, unknown>
) {
  return apiFetch<ConferenceDto>(
    "/api/admin/conferences",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

export function updateConferenceByAdmin(
  idToken: string,
  confId: string,
  data: Record<string, unknown>
) {
  return apiFetch<ConferenceDto>(
    `/api/admin/conferences/${confId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function deleteConferenceByAdmin(idToken: string, confId: string) {
  return apiFetch(
    `/api/admin/conferences/${confId}`,
    { method: "DELETE" },
    idToken
  );
}

export function getAllAuthors(idToken: string) {
  return apiFetch<AuthorDto[]>("/api/admin/authors", { method: "GET" }, idToken);
}

export function createAuthorByAdmin(
  idToken: string,
  data: Record<string, unknown>
) {
  return apiFetch<AuthorDto>(
    "/api/admin/authors",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

export function updateAuthorByAdmin(
  idToken: string,
  authorId: string,
  data: Record<string, unknown>
) {
  return apiFetch<AuthorDto>(
    `/api/admin/authors/${authorId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function deleteAuthorByAdmin(idToken: string, authorId: string) {
  return apiFetch(
    `/api/admin/authors/${authorId}`,
    { method: "DELETE" },
    idToken
  );
}

// ---------- LEAD ----------
export function getMyTeam(idToken: string) {
  return apiFetch<{
    lead: { _id: string; displayName?: string; email: string };
    members: TeamGroupDto["members"];
  }>("/api/lead/team", { method: "GET" }, idToken);
}

export function createMyMember(idToken: string, data: Record<string, unknown>) {
  return apiFetch(
    "/api/lead/members",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

export function updateMyMember(
  idToken: string,
  memberId: string,
  data: Record<string, unknown>
) {
  return apiFetch(
    `/api/lead/members/${memberId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function getMyAuthors(idToken: string) {
  return apiFetch<AuthorDto[]>("/api/lead/authors", { method: "GET" }, idToken);
}

export function createMyAuthor(idToken: string, data: Record<string, unknown>) {
  return apiFetch<AuthorDto>(
    "/api/lead/authors",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

export function updateMyAuthor(
  idToken: string,
  authorId: string,
  data: Record<string, unknown>
) {
  return apiFetch<AuthorDto>(
    `/api/lead/authors/${authorId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function getMyConferences(idToken: string) {
  return apiFetch<ConferenceDto[]>(
    "/api/lead/conferences",
    { method: "GET" },
    idToken
  );
}

export function createConference(
  idToken: string,
  confData: Record<string, unknown>
) {
  return apiFetch<ConferenceDto>(
    "/api/lead/conferences",
    { method: "POST", body: JSON.stringify(confData) },
    idToken
  );
}

export function updateConference(
  idToken: string,
  confId: string,
  data: Record<string, unknown>
) {
  return apiFetch<ConferenceDto>(
    `/api/lead/conferences/${confId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function publishConferencePaper(
  idToken: string,
  confId: string,
  paperData: Record<string, unknown>
) {
  return apiFetch(
    `/api/lead/conferences/${confId}/publish-paper`,
    { method: "POST", body: JSON.stringify(paperData) },
    idToken
  );
}

export function createPublicationAsLead(
  idToken: string,
  data: Record<string, unknown>
) {
  return apiFetch<PublicationDto>(
    "/api/lead/publications",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

// ---------- DIRECTOR ----------
export function getDirectorConferences(idToken: string) {
  return apiFetch<ConferenceDto[]>(
    "/api/director/conferences",
    { method: "GET" },
    idToken
  );
}

export function getDirectorAuthors(idToken: string) {
  return apiFetch<AuthorDto[]>(
    "/api/director/authors",
    { method: "GET" },
    idToken
  );
}

export function getDirectorCalendarEvents(idToken: string, status = "all") {
  const qs =
    status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<CalendarEventDto[]>(
    `/api/director/calendar${qs}`,
    { method: "GET" },
    idToken
  );
}

export function createDirectorCalendarEvent(
  idToken: string,
  data: Record<string, unknown>
) {
  return apiFetch<CalendarEventDto>(
    "/api/director/calendar",
    { method: "POST", body: JSON.stringify(data) },
    idToken
  );
}

export function updateDirectorCalendarEvent(
  idToken: string,
  eventId: string,
  data: Record<string, unknown>
) {
  return apiFetch<CalendarEventDto>(
    `/api/director/calendar/${eventId}`,
    { method: "PUT", body: JSON.stringify(data) },
    idToken
  );
}

export function deleteDirectorCalendarEvent(idToken: string, eventId: string) {
  return apiFetch(
    `/api/director/calendar/${eventId}`,
    { method: "DELETE" },
    idToken
  );
}
