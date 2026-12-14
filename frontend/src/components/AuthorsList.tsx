import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { safeUrl } from "@/lib/safeUrl";

interface ParsedAuthor {
  name: string;
  scholarLink?: string;
  userId?: string;
  authorId?: string;
  profileId?: string;
}

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export function AuthorsList({
  authorsStr,
  linkClassName = "font-medium text-inkSecondary hover:text-midTeal dark:hover:text-accentTeal hover:underline transition-colors",
  commaClassName = "text-inkMuted mr-1.5",
}: {
  authorsStr?: string;
  linkClassName?: string;
  commaClassName?: string;
}) {
  let parsed: ParsedAuthor[] = [];
  try {
    if (authorsStr && authorsStr.trim().startsWith("[")) {
      const raw: unknown = JSON.parse(authorsStr);
      if (Array.isArray(raw)) {
        parsed = raw.filter(
          (a): a is ParsedAuthor =>
            Boolean(
              a &&
                typeof a === "object" &&
                typeof (a as ParsedAuthor).name === "string" &&
                (a as ParsedAuthor).name.trim()
            )
        );
      }
    } else if (authorsStr) {
      parsed = authorsStr
        .split(",")
        .map((name) => ({ name: name.trim(), scholarLink: "" }))
        .filter((a) => Boolean(a.name));
    }
  } catch {
    parsed = authorsStr
      ? authorsStr
          .split(",")
          .map((name) => ({ name: name.trim(), scholarLink: "" }))
          .filter((a) => Boolean(a.name))
      : [];
  }

  return (
    <>
      {parsed.map((author, index) => {
        const isLast = index === parsed.length - 1;
        const rawProfileId = author.profileId || author.userId || author.authorId;
        const profileId =
          rawProfileId && OBJECT_ID_RE.test(rawProfileId) ? rawProfileId : null;
        const scholarHref = safeUrl(author.scholarLink);

        return (
          <span key={`${author.name}-${index}`} className="inline-flex items-center">
            {profileId ? (
              <span className="inline-flex items-center gap-1">
                <Link href={`/profile/${profileId}`} className={linkClassName}>
                  {author.name}
                </Link>
                {scholarHref && (
                  <a
                    href={scholarHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${author.name} on Google Scholar`}
                    aria-label={`${author.name} on Google Scholar`}
                    className="inline-flex items-center text-midTeal hover:text-accentTeal transition-colors dark:text-accentTeal"
                  >
                    <GraduationCap className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                )}
              </span>
            ) : scholarHref ? (
              <a
                href={scholarHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkClassName} inline-flex items-center gap-1`}
              >
                <span>{author.name}</span>
                <GraduationCap
                  className="h-3 w-3 text-midTeal dark:text-accentTeal"
                  strokeWidth={1.75}
                />
              </a>
            ) : (
              <span>{author.name}</span>
            )}
            {!isLast && <span className={commaClassName}>,</span>}
          </span>
        );
      })}
    </>
  );
}
