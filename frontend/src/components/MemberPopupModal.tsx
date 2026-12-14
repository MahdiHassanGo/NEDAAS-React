"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Globe,
  Mail,
  X,
} from "lucide-react";
import { AuthorsList } from "@/components/AuthorsList";
import { ResearcherSocialLogos } from "@/components/SocialBrandIcons";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  getPublicProfile,
  type ProfileDetailResponse,
  type PublicProfileDto,
} from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";
import { formatMemberRoleLabel } from "@/lib/teamDefaults";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

export function MemberPopupModal({
  member,
  onClose,
}: {
  member: PublicProfileDto | null;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<ProfileDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const memberId = member?._id || "";
  const isDbProfile = OBJECT_ID_RE.test(memberId);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [member, onClose]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      if (!memberId || !OBJECT_ID_RE.test(memberId)) {
        setDetail(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      getPublicProfile(memberId)
        .then((res) => {
          if (active) setDetail(res);
        })
        .catch(() => {
          if (active) setDetail(null);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
    };
  }, [memberId]);

  if (!member) return null;

  const profile = detail?.profile || member;
  const publications = detail?.publications || [];
  const orcidHref = safeUrl(profile.orcidUrl);
  const websiteHref = safeUrl(profile.websiteUrl);
  const roleLabel = formatMemberRoleLabel(profile.designation, profile.role);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-popup-name"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto shadow-elevated">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-hairline bg-surface px-6 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="teal">{roleLabel}</Badge>
            {profile.isFoundingMember && (
              <Badge tone="info">Founding Member</Badge>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline text-inkMuted transition-colors hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="space-y-6 p-6 sm:p-7">
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
            <Avatar
              src={profile.photoUrl}
              name={profile.displayName}
              size="xl"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <h2
                id="member-popup-name"
                className="text-2xl font-bold tracking-tight text-ink"
              >
                {profile.displayName}
              </h2>
              {profile.affiliation && (
                <p className="whitespace-pre-line text-sm leading-relaxed text-inkSecondary">
                  {profile.affiliation}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2 pt-2 sm:justify-start">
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
                    title="ORCID"
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3 py-1.5 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                  >
                    <span>ORCID</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                )}
                {websiteHref && (
                  <a
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Personal Website"
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3 py-1.5 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                  >
                    <Globe className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Website</span>
                  </a>
                )}
                {profile.publicEmail && (
                  <a
                    href={`mailto:${profile.publicEmail}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surfaceSubtle px-3 py-1.5 text-xs font-medium text-inkSecondary transition-colors hover:border-midTeal/40 hover:text-ink"
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>Email</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {profile.bio && (
            <div className="rounded-xl border border-hairline bg-surfaceSubtle p-4">
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-midTeal dark:text-accentTeal">
                Description
              </h3>
              <p className="whitespace-pre-line text-sm leading-relaxed text-inkSecondary">
                {profile.bio}
              </p>
            </div>
          )}

          {profile.researchInterests && profile.researchInterests.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-inkMuted">
                Research Interests
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.researchInterests.map((topic) => (
                  <Badge key={topic} tone="neutral">
                    {topic}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {isDbProfile && (
            <div className="space-y-3 border-t border-hairline pt-4">
              <div className="flex items-center justify-between">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <BookOpen
                    className="h-4 w-4 text-midTeal dark:text-accentTeal"
                    strokeWidth={1.75}
                  />
                  <span>
                    Publications ({loading ? "…" : publications.length})
                  </span>
                </h3>
                <Link
                  href={`/profile/${profile._id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-midTeal hover:underline dark:text-accentTeal"
                >
                  <span>Full Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </Link>
              </div>

              {loading && (
                <p className="text-xs text-inkMuted">
                  Loading mapped publications…
                </p>
              )}

              {!loading && publications.length === 0 && (
                <p className="text-xs text-inkMuted">
                  No published NEDAAS papers matched to this profile yet.
                </p>
              )}

              {!loading && publications.length > 0 && (
                <div className="space-y-2.5">
                  {publications.slice(0, 4).map((pub) => {
                    const pubHref = safeUrl(pub.link);
                    return (
                      <div
                        key={pub._id}
                        className="rounded-xl border border-hairline bg-surfaceSubtle p-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <Link
                            href={`/publications/${pub._id}`}
                            onClick={onClose}
                            className="text-xs font-semibold text-ink hover:text-midTeal dark:hover:text-accentTeal"
                          >
                            {pub.title}
                          </Link>
                          <Badge tone="teal">{pub.tag}</Badge>
                        </div>
                        <div className="mt-1 text-[11px] text-inkMuted">
                          {pub.meta}
                        </div>
                        <div className="mt-1 text-[11px] text-inkSecondary">
                          <AuthorsList authorsStr={pub.authors} />
                        </div>
                        {pubHref && (
                          <a
                            href={pubHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-midTeal hover:underline dark:text-accentTeal"
                          >
                            <span>{pub.linkLabel || "View paper"}</span>
                            <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
