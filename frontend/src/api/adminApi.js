import { apiFetch as authFetch } from "./client";

// ---------- USERS ----------
export function getAllUsers(idToken) {
  return authFetch("/api/admin/users", { method: "GET" }, idToken);
}

export function updateUserRole(idToken, userId, role) {
  return authFetch(
    `/api/admin/users/${userId}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    },
    idToken
  );
}

export function createManualUser(idToken, userData) {
  return authFetch(
    "/api/admin/users/manual",
    {
      method: "POST",
      body: JSON.stringify(userData),
    },
    idToken
  );
}

// ✅ NEW: update name + role of a user
export function updateUser(idToken, userId, data) {
  return authFetch(
    `/api/admin/users/${userId}`,
    {
      method: "PUT",
      body: JSON.stringify(data), // { displayName?, role? }
    },
    idToken
  );
}


// ---------- PUBLICATIONS (Admin add / review) ----------
export function createPublication(idToken, pubData) {
  return authFetch(
    "/api/admin/publications",
    {
      method: "POST",
      body: JSON.stringify(pubData),
    },
    idToken
  );
}

export function getAllPublications(idToken) {
  return authFetch("/api/admin/publications", { method: "GET" }, idToken);
}

export function updatePublicationStatus(idToken, pubId, status) {
  return authFetch(
    `/api/admin/publications/${pubId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    idToken
  );
}

export function updatePublication(idToken, pubId, data) {
  return authFetch(
    `/api/admin/publications/${pubId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    idToken
  );
}

// ---------- PUBLICATIONS (Public, no auth) ----------
export function getPublicationsPublic() {
  return authFetch("/api/publications", { method: "GET" });
}

export function getPublicationByIdPublic(pubId) {
  return authFetch(`/api/publications/${encodeURIComponent(pubId)}`, { method: "GET" });
}


// ---------- TEAMS (Admin) ----------
export function getAllTeams(idToken) {
  return authFetch("/api/admin/teams", { method: "GET" }, idToken);
}

// ---------- CONFERENCES (Admin) ----------
export function getAllConferences(idToken) {
  return authFetch("/api/admin/conferences", { method: "GET" }, idToken);
}

// ---------- TEAMS (Lead) ----------
export function getMyTeam(idToken) {
  return authFetch("/api/lead/team", { method: "GET" }, idToken);
}

// ---------- CONFERENCES (Lead) ----------
export function getLeadConferences(idToken) {
  return authFetch("/api/lead/conferences", { method: "GET" }, idToken);
}

export function createConference(idToken, data) {
  return authFetch(
    "/api/lead/conferences",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    idToken
  );
}

export function updateConferenceStatus(idToken, confId, status) {
  return authFetch(
    `/api/lead/conferences/${confId}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    idToken
  );
}

export function updateConference(idToken, confId, data) {
  return authFetch(
    `/api/lead/conferences/${confId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    idToken
  );
}
