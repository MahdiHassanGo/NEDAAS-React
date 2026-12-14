import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-hairline bg-surface shadow-card transition-[border-color,box-shadow,transform] duration-200 ${
        interactive
          ? "hover:-translate-y-0.5 hover:border-midTeal/40 hover:shadow-elevated dark:hover:border-accentTeal/45"
          : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
