import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AuthorsList } from "@/components/AuthorsList";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { PublicationDto } from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

export function PublicationCard({ pub }: { pub: PublicationDto; index?: number }) {
  const pubHref = safeUrl(pub.link);

  return (
    <Card
      interactive
      className="group relative flex h-full flex-col overflow-hidden p-5 sm:p-6"
    >
      <div className="absolute left-0 top-0 h-0 w-[3px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal transition-[height] duration-300 group-hover:h-full" />

      {pub.meta && (
        <div className="mb-3">
          <Badge tone="teal">{pub.meta}</Badge>
        </div>
      )}

      <h3 className="mb-2 flex-1 text-base font-semibold leading-snug text-ink">
        <Link
          href={`/publications/${pub._id}`}
          className="transition-colors hover:text-midTeal dark:hover:text-accentTeal"
        >
          {pub.title}
        </Link>
      </h3>

      <p className="mb-3 text-xs leading-relaxed text-inkMuted">
        <AuthorsList authorsStr={pub.authors} />
      </p>

      {pub.description && (
        <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-inkSecondary">
          {pub.description}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t border-hairline pt-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {pub.publisher && pub.publisher !== "Other" && (
            <Badge tone="teal">{pub.publisher}</Badge>
          )}
          {pub.quarter && pub.quarter !== "Other" && (
            <Badge tone="info">{pub.quarter}</Badge>
          )}
          {pub.scopusIndexed && <Badge tone="success">Scopus</Badge>}
          {pub.tag && <Badge tone="neutral">{pub.tag}</Badge>}
        </div>

        <div className="flex shrink-0 items-center gap-2.5 text-xs font-semibold">
          <Link
            href={`/publications/${pub._id}`}
            className="text-midTeal transition-colors hover:text-accentTeal dark:text-accentTeal"
          >
            Details
          </Link>
          {pubHref && (
            <>
              <span className="text-hairline">|</span>
              <a
                href={pubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group/lnk inline-flex items-center gap-1 text-midTeal transition-colors hover:text-accentTeal dark:text-accentTeal"
              >
                <span>{pub.linkLabel || "Article"}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover/lnk:translate-x-0.5 group-hover/lnk:-translate-y-0.5"
                  strokeWidth={1.75}
                />
              </a>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
