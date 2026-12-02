export const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || "https://nedaas-backend.vercel.app"
).replace(/\/+$/, "");

export async function apiFetch(path, options = {}, idToken = null) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    try {
      const errorData = await res.json();
      message = errorData.message || message;
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return res.json();
}
