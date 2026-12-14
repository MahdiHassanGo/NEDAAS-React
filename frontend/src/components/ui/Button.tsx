import Link from "next/link";
import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "xs" | "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-midTeal to-accentTeal text-white shadow-sm hover:brightness-105 active:scale-[0.98]",
  secondary:
    "border border-hairline bg-surfaceSubtle text-ink hover:border-midTeal/40 hover:bg-surface active:scale-[0.98]",
  outline:
    "border border-midTeal text-midTeal dark:text-accentTeal dark:border-accentTeal/70 bg-transparent hover:bg-midTeal hover:text-white dark:hover:bg-accentTeal dark:hover:text-deepTeal active:scale-[0.98]",
  ghost:
    "text-inkSecondary hover:bg-surfaceSubtle hover:text-ink active:scale-[0.98]",
  danger:
    "border border-red-300 dark:border-red-500/40 bg-red-50/70 dark:bg-red-950/30 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/50 active:scale-[0.98]",
};

const SIZE_CLASSES: Record<Size, string> = {
  xs: "h-7 px-2.5 text-xs rounded-lg gap-1.5",
  sm: "h-9 px-3.5 text-xs rounded-xl gap-1.5",
  md: "h-10 px-5 text-sm rounded-xl gap-2",
  lg: "h-12 px-6 text-sm rounded-xl gap-2",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  pill = false,
  className = "",
}: {
  variant?: Variant;
  size?: Size;
  pill?: boolean;
  className?: string;
}) {
  return [
    "inline-flex items-center justify-center font-semibold transition-[transform,background-color,border-color,color,box-shadow,filter] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accentTeal/60 disabled:pointer-events-none disabled:opacity-50",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    pill ? "rounded-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export function Button({
  variant = "primary",
  size = "md",
  pill = false,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  pill?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, pill, className })}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  pill = false,
  className = "",
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant?: Variant;
  size?: Size;
  pill?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={buttonClasses({ variant, size, pill, className })}
      {...rest}
    >
      {children}
    </Link>
  );
}
