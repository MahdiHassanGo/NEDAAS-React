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
  /^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,([A-Za-z0-9+/=\s]+)$/i;
const LOCAL_IMAGE_PATH_RE = /^(?:\.?\/)?images\/([^?#<>\\]+)$/i;

// Allow local /Images/... paths, http(s) URLs (up to 2000 chars), or raster data images
export function safePhotoUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const dataMatch = trimmed.match(RASTER_DATA_IMAGE_RE);
  if (dataMatch) {
    const clean = `data:image/${dataMatch[1].toLowerCase()};base64,${dataMatch[2].replace(/\s+/g, "")}`;
    return clean.length <= 250_000 ? clean : null;
  }

  const localMatch = trimmed.match(LOCAL_IMAGE_PATH_RE);
  if (
    localMatch &&
    !localMatch[1].startsWith("/") &&
    !localMatch[1].includes("..") &&
    trimmed.length <= 500
  ) {
    return `/Images/${localMatch[1]}`;
  }

  if (trimmed.length > 2000) return null;
  return safeUrl(trimmed);
}
