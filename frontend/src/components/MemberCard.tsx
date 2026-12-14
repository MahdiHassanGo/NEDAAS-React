"use client";

import Link from "next/link";
import { useRef, type MouseEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ResearcherSocialLogos } from "@/components/SocialBrandIcons";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  formatMemberRoleLabel,
  type PublicProfileDto,
} from "@/lib/teamDefaults";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;

function TiltFrame({
  children,
  className = "",
  disabled = false,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotX = useTransform(my, [-0.5, 0.5], [3, -3]);
  const rotY = useTransform(mx, [-0.5, 0.5], [-3, 3]);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (disabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={
        disabled
          ? undefined
          : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }
      }
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MemberCard({
  member,
  size = "md",
  badge,
  enableTilt = false,
  onSelect,
}: {
  member: PublicProfileDto;
  size?: "md" | "lg";
  badge?: string;
  enableTilt?: boolean;
  onSelect?: (member: PublicProfileDto) => void;
}) {
  const isLg = size === "lg";
  const hasDbProfile = OBJECT_ID_RE.test(member._id);
  const roleLabel = formatMemberRoleLabel(member.designation, member.role);

  const handleOpen = onSelect ? () => onSelect(member) : undefined;

  return (
    <div
      className={`h-full min-w-0 ${handleOpen ? "cursor-pointer" : ""}`}
      role={handleOpen ? "button" : undefined}
      tabIndex={handleOpen ? 0 : undefined}
      onClick={handleOpen}
      onKeyDown={
        handleOpen
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOpen();
              }
            }
          : undefined
      }
    >
      <TiltFrame className="h-full min-w-0" disabled={!enableTilt}>
        <Card
          interactive
          className="group relative flex h-full flex-col items-center overflow-hidden p-5 text-center sm:p-6"
        >
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accentTeal to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

          {badge && (
            <div className="mb-3">
              <Badge tone="teal">{badge}</Badge>
            </div>
          )}

          <div className="mb-4">
            <Avatar
              src={member.photoUrl}
              name={member.displayName}
              size={isLg ? "lg" : "md"}
            />
          </div>

          <h3
            className={`mb-1 break-words font-semibold leading-snug text-ink ${
              isLg ? "text-base sm:text-lg" : "text-sm sm:text-base"
            }`}
          >
            {member.displayName}
          </h3>

          <div className="mt-1 flex items-center justify-center gap-1.5 text-center">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accentTeal" />
            <span className="break-words text-xs font-medium text-midTeal dark:text-accentTeal">
              {roleLabel}
            </span>
          </div>

          {member.affiliation && (
            <p className="mt-2.5 max-w-full whitespace-pre-line text-xs leading-relaxed text-inkMuted">
              {member.affiliation}
            </p>
          )}

          {(handleOpen ||
            hasDbProfile ||
            member.scholarLink ||
            member.linkedinUrl ||
            member.researchGateUrl) && (
            <div className="mt-auto w-full pt-4">
              <div className="flex w-full flex-wrap items-center justify-center gap-2 border-t border-hairline pt-3.5">
                <ResearcherSocialLogos
                  links={{
                    scholarLink: member.scholarLink,
                    linkedinUrl: member.linkedinUrl,
                    researchGateUrl: member.researchGateUrl,
                  }}
                  variant="icon"
                  stopPropagation
                />
                {handleOpen ? (
                  <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-inkSecondary transition-colors group-hover:bg-surfaceSubtle group-hover:text-midTeal dark:group-hover:text-accentTeal">
                    <span>View Bio</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </span>
                ) : (
                  hasDbProfile && (
                    <Link
                      href={`/profile/${member._id}`}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-inkSecondary transition-colors hover:bg-surfaceSubtle hover:text-midTeal dark:hover:text-accentTeal"
                    >
                      <span>Profile</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  )
                )}
              </div>
            </div>
          )}
        </Card>
      </TiltFrame>
    </div>
  );
}
