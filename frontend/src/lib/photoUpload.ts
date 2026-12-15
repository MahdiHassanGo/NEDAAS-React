const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/avif",
]);
const MAX_INPUT_BYTES = 10 * 1024 * 1024;
const MAX_DATA_URL_LENGTH = 230_000;

export async function resizePhotoFileToDataUrl(
  file: File,
  maxDim = 360
): Promise<string> {
  const mime = file.type.toLowerCase();
  if (mime === "image/svg+xml" || (mime && !ALLOWED_TYPES.has(mime) && !mime.startsWith("image/"))) {
    throw new Error("Please select a PNG, JPG, WebP, GIF, or AVIF image file.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("Image file is too large (max 10 MB).");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Could not read image file."));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid image file."));
    el.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const width = Math.max(1, Math.round((img.width || maxDim) * scale));
  const height = Math.max(1, Math.round((img.height || maxDim) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Browser image processing unavailable.");

  ctx.drawImage(img, 0, 0, width, height);

  let encoded = canvas.toDataURL("image/webp", 0.84);
  if (!encoded.startsWith("data:image/webp")) {
    encoded = canvas.toDataURL("image/jpeg", 0.84);
  }
  if (encoded.length > MAX_DATA_URL_LENGTH) {
    encoded = canvas.toDataURL("image/jpeg", 0.65);
  }
  if (encoded.length > MAX_DATA_URL_LENGTH) {
    throw new Error("Compressed image is still too large; please use a smaller image or URL.");
  }

  return encoded;
}
