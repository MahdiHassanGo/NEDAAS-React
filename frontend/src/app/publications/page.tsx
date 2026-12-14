"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FileText } from "lucide-react";
import Layout from "@/components/Layout";
import { PublicationCard } from "@/components/PublicationCard";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublicationsPublic, type PublicationDto } from "@/lib/api";

export default function PublicationsPage() {
  const reduceMotion = useReducedMotion();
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
      <div className="min-h-screen py-14 sm:py-20">
        <Container>
          <SectionHeading
            as="h1"
            label="Research Outputs"
            title="All Publications"
            sub="Explore our complete library of peer-reviewed contributions across neural engineering, AI, and applied data science."
          />

          {pubLoading && (
            <div className="flex items-center gap-3 py-12">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-accentTeal border-t-transparent" />
              <span className="text-sm font-medium text-inkMuted">
                Loading publications…
              </span>
            </div>
          )}

          {pubError && !pubLoading && (
            <div className="mb-6 max-w-lg">
              <Alert tone="error">{pubError} Please try again later.</Alert>
            </div>
          )}

          {!pubLoading && publications.length === 0 && !pubError && (
            <div className="py-14 text-center">
              <div className="mb-4 flex justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-midTeal/10 text-midTeal dark:text-accentTeal">
                  <FileText className="h-7 w-7" strokeWidth={1.75} />
                </div>
              </div>
              <p className="mb-1 font-semibold text-ink">No publications yet</p>
              <p className="text-sm text-inkMuted">
                New research is in progress — check back soon.
              </p>
            </div>
          )}

          {!pubLoading && publications.length > 0 && (
            <>
              <Card className="mb-6 grid gap-4 px-5 py-4 sm:grid-cols-[minmax(200px,1fr)_minmax(200px,1fr)_minmax(160px,1fr)]">
                <div>
                  <p className="text-xs font-semibold text-midTeal dark:text-accentTeal">
                    Quarter
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {["All", "Q1", "Q2", "Q3", "Q4"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedQuarter(option)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          selectedQuarter === option
                            ? "border-midTeal bg-midTeal/12 text-midTeal dark:border-accentTeal dark:bg-accentTeal/15 dark:text-accentTeal"
                            : "border-hairline bg-surface text-inkSecondary hover:border-midTeal/40 hover:text-midTeal"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-midTeal dark:text-accentTeal">
                    Publisher
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {[
                      "All",
                      "IEEE",
                      "Elsevier",
                      "ACM Library",
                      "AIP",
                      "Springer",
                      "Taylor Francis",
                    ].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSelectedPublisher(option)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          selectedPublisher === option
                            ? "border-midTeal bg-midTeal/12 text-midTeal dark:border-accentTeal dark:bg-accentTeal/15 dark:text-accentTeal"
                            : "border-hairline bg-surface text-inkSecondary hover:border-midTeal/40 hover:text-midTeal"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-midTeal dark:text-accentTeal">
                    Scopus
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {["All", "Scopus", "Non-Scopus"].map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setScopusFilter(option)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                          scopusFilter === option
                            ? "border-midTeal bg-midTeal/12 text-midTeal dark:border-accentTeal dark:bg-accentTeal/15 dark:text-accentTeal"
                            : "border-hairline bg-surface text-inkSecondary hover:border-midTeal/40 hover:text-midTeal"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </Card>

              {filteredPublications.length === 0 ? (
                <div className="py-14 text-center text-sm text-inkMuted">
                  No publications match the selected filters.
                </div>
              ) : (
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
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
            <div className="mt-12 border-t border-hairline pt-8 text-center">
              <p className="text-sm font-medium text-inkMuted tabular-nums">
                Showing {filteredPublications.length} of{" "}
                <strong className="text-ink">{publications.length}</strong> publications
              </p>
            </div>
          )}
        </Container>
      </div>
    </Layout>
  );
}
