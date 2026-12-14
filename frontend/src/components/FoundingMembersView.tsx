"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Layout from "@/components/Layout";
import { MemberCard } from "@/components/MemberCard";
import { MemberPopupModal } from "@/components/MemberPopupModal";
import { LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getPublicTeam, type PublicProfileDto } from "@/lib/api";
import { buildFallbackTeamDirectory } from "@/lib/teamDefaults";

function GroupRule() {
  return (
    <div className="relative h-px min-w-0 flex-1 bg-gradient-to-r from-accentTeal/50 via-midTeal/30 to-transparent" />
  );
}

export function FoundingMembersView({
  initialFounding = null,
}: {
  initialFounding?: PublicProfileDto[] | null;
}) {
  const reduceMotion = useReducedMotion();
  const [members, setMembers] = useState<PublicProfileDto[]>(
    initialFounding ?? buildFallbackTeamDirectory().foundingMembers
  );
  const [selectedMember, setSelectedMember] =
    useState<PublicProfileDto | null>(null);

  useEffect(() => {
    document.title = "Founding Members | NEDAAS Research Lab";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const res = await getPublicTeam();
        if (!active) return;
        if (res.foundingMembers && res.foundingMembers.length > 0) {
          setMembers(res.foundingMembers);
        }
      } catch {
        // Keep SSR/fallback founding members if remote API is unreachable
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const grouped = useMemo(() => {
    return {
      directors: members.filter((m) => m.teamGroup === "director"),
      deputies: members.filter((m) => m.teamGroup === "deputy_director"),
      leads: members.filter((m) => m.teamGroup === "lead"),
      hrm: members.filter((m) => m.teamGroup === "hrm"),
      pr: members.filter((m) => m.teamGroup === "pr"),
      it: members.filter((m) => m.teamGroup === "it"),
      others: members.filter(
        (m) =>
          !["director", "deputy_director", "lead", "hrm", "pr", "it"].includes(
            m.teamGroup
          )
      ),
    };
  }, [members]);

  return (
    <Layout fullWidth>
      <div className="relative min-h-screen overflow-hidden py-12 sm:py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(rgba(33,182,197,0.14) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <Container className="relative z-10">
          <div className="mb-8">
            <LinkButton href="/" variant="secondary" size="sm" pill>
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Back to Home</span>
            </LinkButton>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <SectionHeading
              as="h1"
              label="Origin & Foundation"
              title="Founding Members"
              sub="Honoring the foundational leadership, domain architects, and pioneering members who conceptualized, shaped, and established the Neural Engineering and Data-Driven Applied Science (NEDAAS) Research Lab."
            />
          </motion.div>

          {grouped.directors.length > 0 && (
            <div className="mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                  Lab Director &amp; Founder
                </span>
                <GroupRule />
              </div>

              <div
                className={`mx-auto grid w-full gap-5 ${
                  grouped.directors.length > 1
                    ? "max-w-4xl md:grid-cols-2"
                    : "max-w-xl"
                }`}
              >
                {grouped.directors.map((m) => (
                  <MemberCard
                    key={m._id}
                    member={m}
                    size="lg"
                    badge="Founding Member"
                    onSelect={setSelectedMember}
                  />
                ))}
              </div>
            </div>
          )}

          {grouped.deputies.length > 0 && (
            <div className="mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                  Founding Leadership
                </span>
                <GroupRule />
              </div>

              <div
                className={`mx-auto grid w-full gap-5 ${
                  grouped.deputies.length > 1
                    ? "max-w-4xl md:grid-cols-2"
                    : "max-w-xl"
                }`}
              >
                {grouped.deputies.map((m) => (
                  <MemberCard
                    key={m._id}
                    member={m}
                    size="lg"
                    badge="Founding Member"
                    onSelect={setSelectedMember}
                  />
                ))}
              </div>
            </div>
          )}

          {grouped.leads.length > 0 && (
            <div className="mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                  Founding Research Leads
                </span>
                <GroupRule />
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.leads.map((m) => (
                  <MemberCard
                    key={m._id}
                    member={m}
                    badge="Founding Member"
                    onSelect={setSelectedMember}
                  />
                ))}
              </div>
            </div>
          )}

          {(grouped.hrm.length > 0 ||
            grouped.pr.length > 0 ||
            grouped.it.length > 0) && (
            <div className="mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                  Founding Operations &amp; Core Support
                </span>
                <GroupRule />
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {[
                  { label: "Human Resource & Events", members: grouped.hrm },
                  { label: "Public Relations", members: grouped.pr },
                  { label: "Information Technology", members: grouped.it },
                ]
                  .filter((g) => g.members.length > 0)
                  .map((group) => (
                  <div key={group.label} className="flex h-full min-w-0 flex-col gap-3">
                    <div className="text-xs font-medium text-inkMuted">
                      {group.label}
                    </div>
                    <div className="grid flex-1 gap-4">
                      {group.members.map((m) => (
                        <MemberCard
                          key={m._id}
                          member={m}
                          badge="Founding Member"
                          onSelect={setSelectedMember}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {grouped.others.length > 0 && (
            <div className="mb-14">
              <div className="mb-6 flex items-center gap-3">
                <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                  Founding Researchers
                </span>
                <GroupRule />
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {grouped.others.map((m) => (
                  <MemberCard
                    key={m._id}
                    member={m}
                    badge="Founding Member"
                    onSelect={setSelectedMember}
                  />
                ))}
              </div>
            </div>
          )}

          <Card className="relative overflow-hidden border-accentTeal/20 bg-gradient-to-r from-deepTeal via-[#0e4859] to-deepTeal p-8 text-white sm:p-10">
            <div className="relative z-10 max-w-2xl">
              <span className="text-xs font-semibold text-accentTeal">
                The Genesis of NEDAAS
              </span>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Building the Future of Neural Engineering
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Established with an ambitious mission to unite advanced computational intelligence, bioinformatics, and embedded intelligence for human well-being and national scientific advancement.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <LinkButton href="/#team" variant="primary" size="sm" pill>
                  <span>View Current Team</span>
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </LinkButton>
                <Link
                  href="/publications"
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span>Explore Research</span>
                </Link>
              </div>
            </div>
          </Card>
        </Container>
      </div>

      <MemberPopupModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </Layout>
  );
}
