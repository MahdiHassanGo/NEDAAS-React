import { safeUrl } from "@/lib/safeUrl";

interface ParsedAuthor {
  name: string;
  scholarLink?: string;
}

export function AuthorsList({
  authorsStr,
  linkClassName = "hover:underline hover:text-midTeal text-gray-400 font-semibold cursor-pointer transition-colors",
  commaClassName = "text-gray-400 mr-1.5",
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
            Boolean(a && typeof a === "object" && typeof (a as ParsedAuthor).name === "string")
        );
      }
    } else if (authorsStr) {
      parsed = authorsStr
        .split(",")
        .map((name) => ({ name: name.trim(), scholarLink: "" }));
    }
  } catch {
    parsed = authorsStr
      ? authorsStr.split(",").map((name) => ({ name: name.trim(), scholarLink: "" }))
      : [];
  }

  return (
    <>
      {parsed.map((author, index) => {
        const isLast = index === parsed.length - 1;
        const href = safeUrl(author.scholarLink);
        return (
          <span key={index}>
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClassName}
              >
                {author.name}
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
