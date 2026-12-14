// Allow only http/https URLs to prevent javascript:/data:/vbscript: XSS
export function safeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.href
      : null;
  } catch {
    return null;
  }
}

const RASTER_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;

// Allow local /Images/... paths, http(s) URLs, or small raster data images for avatars
export function safePhotoUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (RASTER_DATA_IMAGE_RE.test(trimmed) && trimmed.length <= 250_000) {
    return trimmed;
  }
  if (
    trimmed.startsWith("/Images/") &&
    !trimmed.includes("..") &&
    !trimmed.startsWith("//") &&
    trimmed.length <= 500
  ) {
    return trimmed;
  }
  return safeUrl(trimmed);
}
