"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  Globe,
  Mail,
  Users,
} from "lucide-react";
import Layout from "@/components/Layout";
import { PublicationCard } from "@/components/PublicationCard";
import { ResearcherSocialLogos } from "@/components/SocialBrandIcons";
import { Alert } from "@/components/ui/Alert";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { getPublicProfile, type ProfileDetailResponse } from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

export function ProfileView({
  profileId,
  initialData = null,
}: {
  profileId: string;
  initialData?: ProfileDetailResponse | null;
}) {
  const reduceMotion = useReducedMotion();
  const [data, setData] = useState<ProfileDetailResponse | null>(initialData);
  const [loading, setLoading] = useState(initialData === null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData !== null) return;
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const res = await getPublicProfile(profileId);
        if (!active) return;
        setData(res);
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load researcher profile."
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [profileId, initialData]);

  if (loading) {
    return (
      <Layout fullWidth>
        <div className="flex min-h-[65vh] flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-accentTeal border-t-transparent" />
          <p className="text-sm font-medium text-inkMuted">
            Loading researcher profile…
          </p>
        </div>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout fullWidth>
        <Container className="py-16">
          <div className="mx-auto max-w-lg space-y-4">
            <Alert tone="error">
              {error || "This researcher profile could not be found."}
            </Alert>
            <LinkButton href="/#team" variant="outline" size="sm" pill>
              <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
              <span>Back to Team</span>
            </LinkButton>
          </div>
        </Container>
      </Layout>
    );
  }

  const { profile, publications, teamMembers } = data;
  const scholarHref = safeUrl(profile.scholarLink);
  const orcidHref = safeUrl(profile.orcidUrl);
  const websiteHref = safeUrl(profile.websiteUrl);

  return (
    <Layout fullWidth>
      <div className="min-h-screen py-10 sm:py-14">
        <Container className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LinkButton href="/#team" variant="secondary" size="sm" pill>
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Back to Team</span>
            </LinkButton>
            <LinkButton href="/publications" variant="ghost" size="sm" pill>
              <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>All Publications</span>
            </LinkButton>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="p-6 sm:p-8">
              <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <Avatar
                    src={profile.photoUrl}
                    name={profile.displayName}
                    size="xl"
                  />

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {profile.designation && (
                        <Badge tone="teal">{profile.designation}</Badge>
                      )}
                      {profile.role && (
                        <Badge tone="neutral" className="capitalize">
                          {profile.role}
                        </Badge>
                      )}
                      {profile.isFoundingMember && (
                        <Badge tone="info">Founding Member</Badge>
                      )}
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
                      {profile.displayName}
                    </h1>

                    {profile.affiliation && (
                      <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-inkSecondary">
                        {profile.affiliation}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2.5 md:w-auto md:justify-end">
                  <ResearcherSocialLogos
                    links={{
                      scholarLink: profile.scholarLink,
                      linkedinUrl: profile.linkedinUrl,
                      researchGateUrl: profile.researchGateUrl,
                    }}
                    variant="pill"
                  />
                  {orcidHref && (
                    <a
                      href={orcidHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3.5 py-2 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                    >
                      <span>ORCID</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  )}
                  {websiteHref && (
                    <a
                      href={websiteHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3.5 py-2 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                    >
                      <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Website</span>
                    </a>
                  )}
                  {profile.publicEmail && (
                    <a
                      href={`mailto:${profile.publicEmail}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3.5 py-2 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                    >
                      <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                      <span>Email</span>
                    </a>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>

          {(profile.bio ||
            (profile.researchInterests && profile.researchInterests.length > 0) ||
            profile.lead ||
            teamMembers.length > 0) && (
            <div className="grid gap-6 lg:grid-cols-3">
              {(profile.bio ||
                (profile.researchInterests &&
                  profile.researchInterests.length > 0)) && (
                <Card className="space-y-5 p-6 lg:col-span-2">
                  {profile.bio && (
                    <div>
                      <h2 className="mb-2 text-sm font-semibold text-ink">
                        About &amp; Research Focus
                      </h2>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-inkSecondary">
                        {profile.bio}
                      </p>
                    </div>
                  )}

                  {profile.researchInterests &&
                    profile.researchInterests.length > 0 && (
                      <div>
                        <h3 className="mb-2.5 text-sm font-semibold text-ink">
                          Research Interests
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {profile.researchInterests.map((interest) => (
                            <Badge key={interest} tone="teal">
                              {interest}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                </Card>
              )}

              {(profile.lead || teamMembers.length > 0) && (
                <Card className="space-y-4 p-6">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Users className="h-4 w-4 text-midTeal dark:text-accentTeal" strokeWidth={1.75} />
                    <span>Lab Connections</span>
                  </div>

                  {profile.lead && (
                    <div>
                      <p className="mb-2 text-xs font-medium text-inkMuted">
                        Research Lead
                      </p>
                      <Link
                        href={`/profile/${profile.lead._id}`}
                        className="flex items-center gap-3 rounded-xl border border-hairline bg-surfaceSubtle p-3 transition-colors hover:border-midTeal/40"
                      >
                        <Avatar
                          src={profile.lead.photoUrl}
                          name={profile.lead.displayName || "Lead"}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-ink">
                            {profile.lead.displayName || "Research Lead"}
                          </div>
                          {profile.lead.designation && (
                            <div className="truncate text-xs text-inkMuted">
                              {profile.lead.designation}
                            </div>
                          )}
                        </div>
                      </Link>
                    </div>
                  )}

                  {teamMembers.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-medium text-inkMuted">
                        Supervised Members ({teamMembers.length})
                      </p>
                      <div className="space-y-2">
                        {teamMembers.map((m) => (
                          <Link
                            key={m._id}
                            href={`/profile/${m._id}`}
                            className="flex items-center gap-3 rounded-xl border border-hairline bg-surfaceSubtle p-2.5 transition-colors hover:border-midTeal/40"
                          >
                            <Avatar
                              src={m.photoUrl}
                              name={m.displayName}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-ink">
                                {m.displayName}
                              </div>
                              <div className="truncate text-[11px] text-inkMuted">
                                {m.designation}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              )}
            </div>
          )}

          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-ink">
                  NEDAAS Publications
                </h2>
                <p className="text-sm text-inkMuted">
                  <span className="tabular-nums font-semibold text-ink">
                    {publications.length}
                  </span>{" "}
                  approved {publications.length === 1 ? "publication" : "publications"} linked to this researcher
                </p>
              </div>
            </div>

            {publications.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-sm font-medium text-inkSecondary">
                  No approved NEDAAS publications linked to this profile yet.
                </p>
                {scholarHref && (
                  <p className="mt-2 text-xs text-inkMuted">
                    Explore additional works directly on{" "}
                    <a
                      href={scholarHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-midTeal hover:underline dark:text-accentTeal"
                    >
                      Google Scholar
                    </a>
                    .
                  </p>
                )}
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {publications.map((pub, idx) => (
                  <PublicationCard key={pub._id} pub={pub} index={idx} />
                ))}
              </div>
            )}
          </section>
        </Container>
      </div>
    </Layout>
  );
}
