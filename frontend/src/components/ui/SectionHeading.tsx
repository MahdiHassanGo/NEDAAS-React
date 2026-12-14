import type { ReactNode } from "react";

export function SectionHeading({
  label,
  title,
  sub,
  as = "h2",
  className = "",
}: {
  label: string;
  title: ReactNode;
  sub?: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  const HeadingTag = as;
  return (
    <div className={`mb-10 sm:mb-12 ${className}`}>
      <div className="mb-3 flex items-center gap-2.5">
        <span className="h-4 w-[3px] rounded-full bg-midTeal dark:bg-accentTeal" />
        <span className="text-xs font-semibold tracking-wide text-midTeal dark:text-accentTeal">
          {label}
        </span>
      </div>

      <HeadingTag
        className={
          as === "h1"
            ? "text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl md:text-5xl"
            : "text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl"
        }
      >
        {title}
      </HeadingTag>

      {sub && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-inkSecondary sm:text-base">
          {sub}
        </p>
      )}

      <div className="mt-4 h-[2px] w-12 rounded-full bg-gradient-to-r from-midTeal to-accentTeal" />
    </div>
  );
}
