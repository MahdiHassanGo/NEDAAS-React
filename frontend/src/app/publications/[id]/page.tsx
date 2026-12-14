"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
} from "lucide-react";
import Layout from "@/components/Layout";
import { AuthorsList } from "@/components/AuthorsList";
import { Badge } from "@/components/ui/Badge";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { getPublicationByIdPublic, type PublicationDto } from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

export default function PublicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [pub, setPub] = useState<PublicationDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadPublication = async () => {
      try {
        setLoading(true);
        const data = await getPublicationByIdPublic(id);
        setPub(data);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load publication details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPublication();
  }, [id]);

  const handleCopyLink = () => {
    if (!pub?.link) return;
    navigator.clipboard.writeText(pub.link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <Layout fullWidth>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accentTeal border-t-transparent" />
          <span className="text-sm font-medium text-inkMuted">
            Loading publication details…
          </span>
        </div>
      </Layout>
    );
  }

  if (error || !pub) {
    return (
      <Layout fullWidth>
        <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
          <Card className="w-full max-w-md border-red-200 p-8 text-center dark:border-red-500/30">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 dark:bg-red-950/40">
              <AlertTriangle className="h-6 w-6" strokeWidth={1.75} />
            </div>
            <h2 className="mb-2 text-lg font-bold text-ink">
              Error Loading Publication
            </h2>
            <p className="mb-6 text-sm text-inkSecondary">
              {error || "The requested publication could not be found or is not approved."}
            </p>
            <Button onClick={() => router.push("/publications")} size="sm" pill>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Back to Publications</span>
            </Button>
          </Card>
        </div>
      </Layout>
    );
  }

  const pubHref = safeUrl(pub.link);

  return (
    <Layout fullWidth>
      <div className="min-h-screen pb-20">
        <Container className="pt-10">
          <div className="mb-8 flex items-center justify-between">
            <LinkButton href="/publications" variant="secondary" size="sm" pill>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Back to Publications</span>
            </LinkButton>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[2fr_1fr]">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card className="p-6 sm:p-8">
                <div className="mb-6 flex flex-wrap gap-2">
                  {pub.meta && <Badge tone="teal">{pub.meta}</Badge>}
                  {pub.publisher && pub.publisher !== "Other" && (
                    <Badge tone="teal">{pub.publisher}</Badge>
                  )}
                  {pub.quarter && pub.quarter !== "Other" && (
                    <Badge tone="info">{pub.quarter}</Badge>
                  )}
                  {pub.scopusIndexed && (
                    <Badge tone="success">Scopus Indexed</Badge>
                  )}
                </div>

                <h1 className="mb-4 text-2xl font-bold leading-snug text-ink sm:text-3xl">
                  {pub.title}
                </h1>

                <div className="mb-8 border-b border-hairline pb-5">
                  <span className="text-xs font-semibold text-inkMuted">
                    Authors
                  </span>
                  <p className="mt-1.5 text-sm font-medium text-ink">
                    <AuthorsList
                      authorsStr={pub.authors}
                      linkClassName="font-semibold text-ink hover:text-midTeal dark:hover:text-accentTeal hover:underline transition-colors"
                    />
                  </p>
                </div>

                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <BookOpen
                      className="h-5 w-5 text-midTeal dark:text-accentTeal"
                      strokeWidth={1.75}
                    />
                    <h2 className="text-sm font-semibold text-ink">
                      Abstract / Description
                    </h2>
                  </div>
                  <div className="whitespace-pre-line text-sm leading-relaxed text-inkSecondary sm:text-base">
                    {pub.description}
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-6"
            >
              <Card className="p-6">
                <h2 className="mb-4 border-b border-hairline pb-3 text-xs font-semibold text-ink">
                  Publication Links
                </h2>

                {pubHref && (
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-medium text-inkMuted">
                        DOI / Document URL
                      </span>
                      <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-hairline bg-surfaceSubtle p-2.5">
                        <span className="select-all truncate font-mono text-xs text-inkSecondary">
                          {pub.link}
                        </span>
                        <button
                          onClick={handleCopyLink}
                          type="button"
                          className="rounded-lg border border-hairline bg-surface p-1.5 text-inkSecondary transition-colors hover:border-midTeal/50 hover:text-midTeal"
                          title="Copy to clipboard"
                          aria-label="Copy document URL"
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-emerald-500" strokeWidth={1.75} />
                          ) : (
                            <Copy className="h-4 w-4" strokeWidth={1.75} />
                          )}
                        </button>
                      </div>
                    </div>

                    <a
                      href={pubHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-midTeal to-accentTeal px-4 py-3 text-sm font-semibold text-white shadow-sm transition-[filter,transform] hover:brightness-105 active:scale-[0.98]"
                    >
                      <span>{pub.linkLabel || "View Source Article"}</span>
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                    </a>
                  </div>
                )}
              </Card>

              <Card className="p-6 text-xs">
                <h2 className="mb-4 border-b border-hairline pb-3 text-xs font-semibold text-ink">
                  Metadata Details
                </h2>

                <div className="space-y-3">
                  <div className="flex justify-between border-b border-hairline py-1.5">
                    <span className="font-medium text-inkMuted">Quarter</span>
                    <span className="font-semibold text-ink">
                      {pub.quarter || "Other"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-hairline py-1.5">
                    <span className="font-medium text-inkMuted">Publisher</span>
                    <span className="font-semibold text-ink">
                      {pub.publisher || "Other"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-hairline py-1.5">
                    <span className="font-medium text-inkMuted">Scopus Indexed</span>
                    <span
                      className={`font-semibold ${
                        pub.scopusIndexed
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-inkSecondary"
                      }`}
                    >
                      {pub.scopusIndexed ? "Yes" : "No"}
                    </span>
                  </div>
                  {pub.tag && (
                    <div className="flex justify-between border-b border-hairline py-1.5">
                      <span className="font-medium text-inkMuted">Research Area</span>
                      <span className="font-semibold text-ink">{pub.tag}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1.5">
                    <span className="font-medium text-inkMuted">Added Date</span>
                    <span className="font-semibold text-ink tabular-nums">
                      {new Date(pub.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </Container>
      </div>
    </Layout>
  );
}
