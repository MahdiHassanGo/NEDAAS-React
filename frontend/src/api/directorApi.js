// src/api/directorApi.js
import { apiFetch as authFetch } from "./client";

/* ========= CONFERENCE OVERVIEW (READ ONLY) ========= */

// Director-only view of all conferences with lead & authors
export function getDirectorConferences(idToken) {
  // using /api/director/conferences (pure director endpoint)
  return authFetch("/api/director/conferences", { method: "GET" }, idToken);
}

// Director-only view of all external authors
export function getDirectorAuthors(idToken) {
  return authFetch("/api/director/authors", { method: "GET" }, idToken);
}

/* ========= DIRECTOR CALENDAR ========= */

export function getDirectorCalendarEvents(idToken, status = "all") {
  const qs =
    status && status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
  return authFetch(`/api/director/calendar${qs}`, { method: "GET" }, idToken);
}

export function createDirectorCalendarEvent(idToken, data) {
  return authFetch(
    "/api/director/calendar",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    idToken
  );
}

export function updateDirectorCalendarEvent(idToken, eventId, data) {
  return authFetch(
    `/api/director/calendar/${eventId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    idToken
  );
}

export function deleteDirectorCalendarEvent(idToken, eventId) {
  return authFetch(
    `/api/director/calendar/${eventId}`,
    {
      method: "DELETE",
    },
    idToken
  );
}

const directorApi = {
  getDirectorConferences,
  getDirectorAuthors,
  getDirectorCalendarEvents,
  createDirectorCalendarEvent,
  updateDirectorCalendarEvent,
  deleteDirectorCalendarEvent,
};

export default directorApi;
