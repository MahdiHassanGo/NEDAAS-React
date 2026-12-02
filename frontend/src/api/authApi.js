import { apiFetch } from "./client";

export function loginWithFirebaseToken(idToken) {
  return apiFetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    body: JSON.stringify({ idToken }),
  });
}

export function getCurrentUser(idToken) {
  return apiFetch(
    "/api/auth/me",
    {
      method: "GET",
      credentials: "include",
    },
    idToken
  );
}