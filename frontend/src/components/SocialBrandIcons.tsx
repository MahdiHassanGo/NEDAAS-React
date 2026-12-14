import { safeUrl } from "@/lib/safeUrl";

export function LinkedInLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export function GoogleScholarLogo({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M5.242 13.769 0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />
    </svg>
  );
}

export function ResearchGateLogo({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M19.586 0H4.414A4.414 4.414 0 0 0 0 4.414v15.172A4.414 4.414 0 0 0 4.414 24h15.172A4.414 4.414 0 0 0 24 19.586V4.414A4.414 4.414 0 0 0 19.586 0zm-4.185 6.453a1.623 1.623 0 0 1 1.646-.61c.712.119 1.24.666 1.337 1.384a1.61 1.61 0 0 1-.828 1.63c-.293.15-.633.2-.955.146v.828h2.063v.935H16.6V6.89c-.002-.16-.063-.312-.17-.428-.02-.004-.01-.008-.029-.009zm1.227 2.275c.375 0 .68-.305.68-.68 0-.375-.305-.68-.68-.68a.68.68 0 0 0-.68.68c0 .375.305.68.68.68zm-5.272 8.758H9.21L7.333 13.73H5.974v3.756H4.19V6.814h3.588c1.737 0 3.014.89 3.014 2.828 0 1.448-.725 2.404-1.884 2.75l2.448 5.094zm-3.68-5.13c1.028 0 1.624-.52 1.624-1.464 0-.96-.596-1.44-1.624-1.44H5.974v2.904h1.702z" />
    </svg>
  );
}

export interface SocialProfileLinks {
  scholarLink?: string;
  linkedinUrl?: string;
  researchGateUrl?: string;
}

export function ResearcherSocialLogos({
  links,
  variant = "icon",
  stopPropagation = false,
  className = "",
}: {
  links: SocialProfileLinks;
  variant?: "icon" | "pill";
  stopPropagation?: boolean;
  className?: string;
}) {
  const scholarHref = safeUrl(links.scholarLink);
  const linkedinHref = safeUrl(links.linkedinUrl);
  const rgHref = safeUrl(links.researchGateUrl);

  const items = [
    scholarHref
      ? {
          key: "scholar",
          label: "Google Scholar",
          href: scholarHref,
          Icon: GoogleScholarLogo,
          toneClass:
            "border-midTeal/30 bg-midTeal/10 text-midTeal hover:bg-midTeal hover:text-white dark:border-accentTeal/35 dark:bg-accentTeal/15 dark:text-accentTeal dark:hover:bg-accentTeal dark:hover:text-deepTeal",
        }
      : null,
    linkedinHref
      ? {
          key: "linkedin",
          label: "LinkedIn",
          href: linkedinHref,
          Icon: LinkedInLogo,
          toneClass:
            "border-sky-300/70 bg-sky-50 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white dark:border-sky-500/35 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-[#0A66C2] dark:hover:text-white",
        }
      : null,
    rgHref
      ? {
          key: "researchgate",
          label: "ResearchGate",
          href: rgHref,
          Icon: ResearchGateLogo,
          toneClass:
            "border-emerald-300/70 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-500 dark:hover:text-deepTeal",
        }
      : null,
  ].filter(Boolean) as Array<{
    key: string;
    label: string;
    href: string;
    Icon: typeof LinkedInLogo;
    toneClass: string;
  }>;

  if (items.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ key, label, href, Icon, toneClass }) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          title={label}
          aria-label={label}
          onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
          className={`inline-flex items-center justify-center border transition-colors duration-150 ${
            variant === "icon"
              ? "h-8 w-8 rounded-lg"
              : "gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
          } ${toneClass}`}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {variant === "pill" && <span>{label}</span>}
        </a>
      ))}
    </div>
  );
}
