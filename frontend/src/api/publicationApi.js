// src/api/publicationApi.js
import { apiFetch as authFetch } from "./client";

// POST /api/lead/publications
export function createPublicationAsLead(idToken, data) {
  return authFetch(
    "/api/lead/publications",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    idToken
  );
}

const publicationApi = {
  createPublicationAsLead,
};

export default publicationApi;
