"use client";

import Image from "next/image";
import { useState } from "react";
import { safePhotoUrl } from "@/lib/safeUrl";

function getInitials(name?: string | null): string {
  const safe = typeof name === "string" ? name.trim() : "";
  if (!safe) return "N";
  const parts = safe.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "N";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({
  src,
  name,
  size = "md",
  className = "",
}: {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const validSrc = safePhotoUrl(src);
  const safeLabel =
    typeof name === "string" && name.trim() ? name.trim() : "NEDAAS Member";
  const failed = Boolean(validSrc && failedSrc === validSrc);

  const dims =
    size === "sm"
      ? { box: "h-10 w-10 text-xs", px: 40, sizes: "40px" }
      : size === "md"
        ? { box: "h-20 w-20 text-lg", px: 80, sizes: "80px" }
        : size === "lg"
          ? { box: "h-24 w-24 sm:h-28 sm:w-28 text-xl", px: 112, sizes: "(max-width: 640px) 96px, 112px" }
          : { box: "h-28 w-28 sm:h-32 sm:w-32 text-2xl", px: 128, sizes: "(max-width: 640px) 112px, 128px" };

  if (validSrc && !failed) {
    const imgClasses =
      "h-full w-full rounded-full object-cover ring-2 ring-accentTeal/25 ring-offset-2 ring-offset-surface transition-[box-shadow,border-color] duration-200 group-hover:ring-accentTeal/60";
    return (
      <div className={`relative shrink-0 ${dims.box} ${className}`}>
        {validSrc.startsWith("data:") ? (
          <img
            src={validSrc}
            alt={safeLabel}
            onError={() => setFailedSrc(validSrc)}
            className={imgClasses}
          />
        ) : (
          <Image
            src={validSrc}
            alt={safeLabel}
            width={dims.px}
            height={dims.px}
            sizes={dims.sizes}
            onError={() => setFailedSrc(validSrc)}
            unoptimized={!validSrc.startsWith("/")}
            className={imgClasses}
          />
        )}
      </div>
    );
  }

  return (
    <div
      aria-label={safeLabel}
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-deepTeal to-midTeal font-outfit font-bold text-white ring-2 ring-accentTeal/25 ring-offset-2 ring-offset-surface ${dims.box} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
