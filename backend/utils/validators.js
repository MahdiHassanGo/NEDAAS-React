// backend/utils/validators.js
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export function isValidObjectId(id) {
  return typeof id === "string" && OBJECT_ID_RE.test(id);
}

export function asString(val, maxLen = 500) {
  if (typeof val !== "string") return null;
  return val.trim().slice(0, maxLen);
}

export function isValidEmail(val) {
  return (
    typeof val === "string" &&
    val.trim().length <= 254 &&
    EMAIL_RE.test(val.trim())
  );
}

export function isHttpUrl(val) {
  if (typeof val !== "string" || !val.trim()) return false;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateIdArray(arr) {
  return Array.isArray(arr) && arr.every((id) => isValidObjectId(id));
}

// Validates both plain comma-separated author strings and JSON [{ name, scholarLink }] arrays
export function validateAuthorsPayload(authors) {
  if (typeof authors !== "string" || !authors.trim()) {
    return { valid: false, message: "Authors field is required" };
  }
  const trimmed = authors.trim();
  if (!trimmed.startsWith("[")) {
    return { valid: true, value: trimmed.slice(0, 2000) };
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { valid: false, message: "At least one author is required" };
    }
    const sanitized = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object" || typeof item.name !== "string" || !item.name.trim()) {
        return { valid: false, message: "Each author must have a valid name" };
      }
      const scholarLink =
        typeof item.scholarLink === "string" ? item.scholarLink.trim() : "";
      if (scholarLink && !isHttpUrl(scholarLink)) {
        return { valid: false, message: "Author scholarLink must be a valid http(s) URL" };
      }
      sanitized.push({
        name: item.name.trim().slice(0, 120),
        scholarLink: scholarLink.slice(0, 500),
      });
    }
    return { valid: true, value: JSON.stringify(sanitized) };
  } catch {
    return { valid: false, message: "Invalid authors JSON format" };
  }
}
