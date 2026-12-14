"use client";

import { useState } from "react";
import { GraduationCap, Link2, Plus, Trash2, Unlink } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormField";
import type { AuthorDirectoryDto } from "@/lib/api";

export interface AuthorRowInput {
  name: string;
  scholarLink: string;
  userId?: string;
  authorId?: string;
}

export function serializeAuthorRows(rows: AuthorRowInput[]): string {
  const active = rows
    .filter((r) => r.name.trim() !== "")
    .map((r) => ({
      name: r.name.trim(),
      scholarLink: r.scholarLink.trim(),
      ...(r.userId ? { userId: r.userId } : {}),
      ...(r.authorId ? { authorId: r.authorId } : {}),
    }));
  return JSON.stringify(active);
}

export function parseAuthorsToRows(authorsStr?: string): AuthorRowInput[] {
  if (!authorsStr || !authorsStr.trim()) {
    return [{ name: "", scholarLink: "" }];
  }
  const trimmed = authorsStr.trim();
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        const rows = parsed
          .filter(
            (a): a is Record<string, unknown> =>
              Boolean(
                a &&
                  typeof a === "object" &&
                  typeof (a as { name?: unknown }).name === "string"
              )
          )
          .map((a) => ({
            name: String(a.name || ""),
            scholarLink: String(a.scholarLink || ""),
            ...(a.userId ? { userId: String(a.userId) } : {}),
            ...(a.authorId ? { authorId: String(a.authorId) } : {}),
          }));
        return rows.length > 0 ? rows : [{ name: "", scholarLink: "" }];
      }
    } catch {
      // fall back to comma split
    }
  }
  const split = trimmed
    .split(",")
    .map((name) => ({ name: name.trim(), scholarLink: "" }))
    .filter((a) => Boolean(a.name));
  return split.length > 0 ? split : [{ name: "", scholarLink: "" }];
}

export function PublicationAuthorsEditor({
  authors,
  onChange,
  directory = [],
  label = "Authors",
}: {
  authors: AuthorRowInput[];
  onChange: (next: AuthorRowInput[]) => void;
  directory?: AuthorDirectoryDto[];
  label?: string;
}) {
  const [selectedDirectoryKey, setSelectedDirectoryKey] = useState("");
  const [expandedScholarRows, setExpandedScholarRows] = useState<
    Record<number, boolean>
  >({});

  const teamMembers = directory.filter((d) => d.source === "user");
  const externalAuthors = directory.filter((d) => d.source === "author");

  const handlePickFromDirectory = (key: string) => {
    setSelectedDirectoryKey("");
    const entry = directory.find((d) => d.key === key);
    if (!entry) return;

    const newRow: AuthorRowInput = {
      name: entry.name,
      scholarLink: entry.scholarLink || "",
      ...(entry.userId ? { userId: entry.userId } : {}),
      ...(entry.authorId ? { authorId: entry.authorId } : {}),
    };

    const emptyIdx = authors.findIndex((a) => a.name.trim() === "");
    if (emptyIdx >= 0) {
      const copy = [...authors];
      copy[emptyIdx] = newRow;
      onChange(copy);
    } else {
      onChange([...authors, newRow]);
    }
  };

  const handleRowChange = (
    index: number,
    field: keyof AuthorRowInput,
    value: string
  ) => {
    const copy = [...authors];
    const current = { ...copy[index], [field]: value };

    // Auto-match by exact name if user types a known researcher/author from directory
    if (field === "name" && !current.userId && !current.authorId) {
      const norm = value.trim().toLowerCase();
      const matched = directory.find(
        (d) => d.name.trim().toLowerCase() === norm
      );
      if (matched) {
        current.scholarLink = matched.scholarLink || current.scholarLink;
        if (matched.userId) current.userId = matched.userId;
        if (matched.authorId) current.authorId = matched.authorId;
      }
    }

    copy[index] = current;
    onChange(copy);
  };

  const handleUnlink = (index: number) => {
    const copy = [...authors];
    copy[index] = {
      name: copy[index].name,
      scholarLink: copy[index].scholarLink,
    };
    onChange(copy);
  };

  const handleRemoveRow = (index: number) => {
    if (authors.length <= 1) {
      onChange([{ name: "", scholarLink: "" }]);
      return;
    }
    onChange(authors.filter((_, i) => i !== index));
  };

  const handleAddRow = () => {
    onChange([...authors, { name: "", scholarLink: "" }]);
  };

  return (
    <div className="space-y-4 rounded-xl border border-hairline bg-surfaceSubtle p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold text-ink">{label}</span>
          <p className="mt-0.5 text-[11px] text-inkMuted">
            Pick anyone from Meet the Team or Saved Collaborators—Google Scholar links and profiles sync centrally. New names typed here automatically create a profile for future papers.
          </p>
        </div>

        {directory.length > 0 && (
          <div className="sm:w-72 shrink-0">
            <Select
              aria-label="Quick add author from directory"
              value={selectedDirectoryKey}
              onChange={(e) => handlePickFromDirectory(e.target.value)}
              className="py-2 text-xs"
            >
              <option value="">+ Pick from Team / Directory…</option>
              {teamMembers.length > 0 && (
                <optgroup label="Meet the Team (Lab Researchers)">
                  {teamMembers.map((entry) => (
                    <option key={entry.key} value={entry.key}>
                      {entry.name}
                      {entry.scholarLink ? " (Scholar ✓)" : ""}
                    </option>
                  ))}
                </optgroup>
              )}
              {externalAuthors.length > 0 && (
                <optgroup label="Saved External Authors">
                  {externalAuthors.map((entry) => (
                    <option key={entry.key} value={entry.key}>
                      {entry.name}
                      {entry.scholarLink ? " (Scholar ✓)" : ""}
                    </option>
                  ))}
                </optgroup>
              )}
            </Select>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {authors.map((author, index) => {
          const isLinked = Boolean(author.userId || author.authorId);
          const hasCentralScholar = isLinked && Boolean(author.scholarLink.trim());
          const showScholarInput =
            !hasCentralScholar || Boolean(expandedScholarRows[index]);

          return (
            <div
              key={index}
              className="space-y-2 rounded-xl border border-hairline bg-surface p-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <div className="min-w-[180px] flex-1">
                  <Input
                    type="text"
                    placeholder={`${index + 1}. Author name`}
                    value={author.name}
                    onChange={(e) =>
                      handleRowChange(index, "name", e.target.value)
                    }
                    className="py-2 text-xs sm:text-sm"
                  />
                </div>

                {isLinked && (
                  <Badge tone="teal" className="shrink-0 whitespace-nowrap">
                    <Link2 className="h-3 w-3" strokeWidth={1.75} />
                    Linked
                  </Badge>
                )}

                {hasCentralScholar && (
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedScholarRows((prev) => ({
                        ...prev,
                        [index]: !prev[index],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-midTeal/30 bg-midTeal/10 px-2.5 py-1 text-[11px] font-medium text-midTeal transition-colors hover:bg-midTeal/15 dark:text-accentTeal"
                    title="Using central Scholar link — click to view or override"
                  >
                    <GraduationCap className="h-3 w-3" strokeWidth={1.75} />
                    <span>
                      {showScholarInput ? "Hide Scholar" : "Central Scholar ✓"}
                    </span>
                  </button>
                )}

                <div className="ml-auto flex items-center gap-1">
                  {isLinked && (
                    <button
                      type="button"
                      onClick={() => handleUnlink(index)}
                      title="Unlink central profile"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-inkMuted hover:text-ink"
                    >
                      <Unlink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    title="Remove author"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-inkMuted hover:border-red-300 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              {showScholarInput && (
                <div className="flex items-center gap-2 pt-0.5">
                  <GraduationCap
                    className="h-4 w-4 shrink-0 text-inkMuted"
                    strokeWidth={1.75}
                  />
                  <Input
                    type="text"
                    placeholder="Optional Scholar ID or URL (saved centrally on submit)"
                    value={author.scholarLink}
                    onChange={(e) =>
                      handleRowChange(index, "scholarLink", e.target.value)
                    }
                    className="py-1.5 text-xs"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={handleAddRow}
        className="text-midTeal dark:text-accentTeal"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
        Add Another Author
      </Button>
    </div>
  );
}
