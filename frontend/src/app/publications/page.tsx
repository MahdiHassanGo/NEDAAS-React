"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AlertTriangle, ArrowUpRight, FileText } from "lucide-react";
import Layout from "@/components/Layout";
import { AuthorsList } from "@/components/AuthorsList";
import { getPublicationsPublic, type PublicationDto } from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

function PublicationCard({ pub }: { pub: PublicationDto; index: number }) {
  const pubHref = safeUrl(pub.link);

  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/80 p-5 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-1.5 hover:border-midTeal/30 hover:shadow-xl sm:p-6">
      <div className="absolute left-0 top-0 h-0 w-[4px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal/50 transition-all duration-500 group-hover:h-full" />
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accentTeal/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {pub.meta && (
        <span className="mb-3 inline-flex w-fit self-start rounded-full border border-midTeal/12 bg-midTeal/8 px-3 py-1 text-[9px] font-black uppercase tracking-[0.22em] text-midTeal">
          {pub.meta}
        </span>
      )}

      <h3 className="mb-2 flex-1 text-sm font-bold leading-snug text-deepTeal">
        {pub.title}
      </h3>

      <p className="mb-3 text-[11px] font-semibold text-gray-400">
        <AuthorsList authorsStr={pub.authors} />
      </p>

      {pub.description && (
        <p className="mb-4 line-clamp-3 text-xs leading-relaxed text-gray-500">
          {pub.description}
        </p>
      )}

      <div className="mt-auto flex flex-col gap-3 border-t border-gray-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {pub.publisher && pub.publisher !== "Other" && (
            <span className="inline-flex w-fit rounded-full border border-accentTeal/15 bg-gradient-to-r from-midTeal/8 to-accentTeal/8 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-accentTeal">
              {pub.publisher}
            </span>
          )}
          {pub.quarter && pub.quarter !== "Other" && (
            <span className="inline-flex w-fit rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-indigo-700">
              {pub.quarter}
            </span>
          )}
          {pub.scopusIndexed && (
            <span className="inline-flex w-fit rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-emerald-700">
              Scopus
            </span>
          )}
          {pub.tag && (
            <span className="inline-flex w-fit rounded-full border border-accentTeal/15 bg-gradient-to-r from-midTeal/8 to-accentTeal/8 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-accentTeal">
              {pub.tag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/publications/${pub._id}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-midTeal transition-colors hover:text-accentTeal"
          >
            View details
          </Link>
          {pubHref && (
            <>
              <span className="text-gray-200 text-xs">|</span>
              <a
                href={pubHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group/lnk inline-flex items-center gap-1.5 text-xs font-bold text-midTeal transition-colors hover:text-accentTeal"
              >
                {pub.linkLabel || "Read article"}
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/lnk:translate-x-0.5 group-hover/lnk:-translate-y-0.5" strokeWidth={1.75} />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

function SectionHeading({ label, title, sub }: { label: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 sm:mb-14">
      <div className="mb-4 flex items-center gap-2">
        <div className="h-5 w-[3px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal" />
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-accentTeal sm:tracking-[0.28em]">
          {label}
        </span>
        <div className="h-px w-10 bg-gradient-to-r from-accentTeal/50 to-transparent" />
      </div>

      <h1 className="text-3xl font-bold leading-tight text-deepTeal sm:text-4xl md:text-5xl">
        {title}
      </h1>

      {sub && <p className="mt-3 max-w-2xl text-sm text-gray-500 sm:text-base">{sub}</p>}

      <div className="mt-5 h-[2px] w-14 rounded-full bg-gradient-to-r from-midTeal to-accentTeal" />
    </div>
  );
}

export default function PublicationsPage() {
  const [publications, setPublications] = useState<PublicationDto[]>([]);
  const [pubLoading, setPubLoading] = useState(true);
  const [pubError, setPubError] = useState<string | null>(null);
  const [selectedQuarter, setSelectedQuarter] = useState("All");
  const [selectedPublisher, setSelectedPublisher] = useState("All");
  const [scopusFilter, setScopusFilter] = useState("All");

  const filteredPublications = useMemo(
    () =>
      publications.filter((pub) => {
        const matchesQuarter =
          selectedQuarter === "All" || pub.quarter === selectedQuarter;
        const matchesPublisher =
          selectedPublisher === "All" || pub.publisher === selectedPublisher;
        const matchesScopus =
          scopusFilter === "All" ||
          (scopusFilter === "Scopus" && pub.scopusIndexed) ||
          (scopusFilter === "Non-Scopus" && !pub.scopusIndexed);
        return matchesQuarter && matchesPublisher && matchesScopus;
      }),
    [publications, selectedQuarter, selectedPublisher, scopusFilter]
  );

  useEffect(() => {
    const loadPublications = async () => {
      try {
        setPubLoading(true);
        const data = await getPublicationsPublic();
        setPublications(Array.isArray(data) ? data : []);
        setPubError(null);
      } catch (err) {
        setPubError(err instanceof Error ? err.message : "Failed to load publications.");
      } finally {
        setPubLoading(false);
      }
    };

    loadPublications();
  }, []);

  return (
    <Layout fullWidth>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50">
        <div className="py-20">
          <Container>
            <SectionHeading
              label="Research Outputs"
              title="All Publications"
              sub="Explore our complete library of peer-reviewed contributions across neural engineering, AI, and applied data science."
            />
          </Container>
        </div>

        <div className="pb-20">
          <Container>
            {pubLoading && (
              <div className="flex items-center gap-3 py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="h-5 w-5 rounded-full border-2 border-accentTeal border-t-transparent"
                />
                <span className="text-sm font-medium text-gray-400">
                  Loading publications…
                </span>
              </div>
            )}

            {pubError && !pubLoading && (
              <div className="mb-6 flex max-w-lg items-center gap-3 rounded-xl border border-red-100 bg-red-50 px-5 py-4 text-sm">
                <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" strokeWidth={1.75} />
                <span className="text-red-500">{pubError} Please try again later.</span>
              </div>
            )}

            {!pubLoading && publications.length === 0 && !pubError && (
              <div className="py-14 text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-midTeal/8 text-midTeal">
                    <FileText className="h-7 w-7" strokeWidth={1.6} />
                  </div>
                </div>
                <p className="mb-1 font-bold text-deepTeal">No publications yet</p>
                <p className="text-sm text-gray-400">
                  New research is in progress — check back soon.
                </p>
              </div>
            )}

            {!pubLoading && publications.length > 0 && (
              <>
                <div className="mb-6 grid gap-4 rounded-3xl border border-gray-200 bg-white/80 px-4 py-4 sm:grid-cols-[minmax(200px,1fr)_minmax(200px,1fr)_minmax(160px,1fr)]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-midTeal">
                      Quarter
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["All", "Q1", "Q2", "Q3", "Q4"].map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedQuarter(option)}
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            selectedQuarter === option
                              ? "border-midTeal bg-midTeal/10 text-midTeal"
                              : "border-gray-200 bg-white text-gray-600 hover:border-midTeal/40 hover:text-midTeal"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-midTeal">
                      Publisher
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["All", "IEEE", "Elsevier", "ACM Library", "AIP", "Springer", "Taylor Francis"].map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setSelectedPublisher(option)}
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            selectedPublisher === option
                              ? "border-midTeal bg-midTeal/10 text-midTeal"
                              : "border-gray-200 bg-white text-gray-600 hover:border-midTeal/40 hover:text-midTeal"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-midTeal">
                      Scopus
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {["All", "Scopus", "Non-Scopus"].map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setScopusFilter(option)}
                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                            scopusFilter === option
                              ? "border-midTeal bg-midTeal/10 text-midTeal"
                              : "border-gray-200 bg-white text-gray-600 hover:border-midTeal/40 hover:text-midTeal"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {filteredPublications.length === 0 ? (
                  <div className="py-14 text-center text-sm text-gray-500">
                    No publications match the selected filters.
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.35 }}
                    className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                  >
                    {filteredPublications.map((pub, i) => (
                      <PublicationCard
                        key={pub._id || `${pub.title}-${i}`}
                        pub={pub}
                        index={i}
                      />
                    ))}
                  </motion.div>
                )}
              </>
            )}

            {!pubLoading && publications.length > 0 && (
              <div className="mt-12 border-t border-gray-100 pt-8 text-center">
                <p className="text-sm font-medium text-gray-500">
                  Showing {filteredPublications.length} of{" "}
                  <strong className="text-deepTeal">{publications.length}</strong> publications
                </p>
              </div>
            )}
          </Container>
        </div>
      </div>
    </Layout>
  );
}
