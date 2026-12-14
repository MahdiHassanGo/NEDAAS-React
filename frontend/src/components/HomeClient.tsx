"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Brain,
  Building2,
  Compass,
  Cpu,
  FileText,
  HeartPulse,
  Leaf,
  Network,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";
import Layout from "@/components/Layout";
import { MemberCard } from "@/components/MemberCard";
import { MemberPopupModal } from "@/components/MemberPopupModal";
import { PublicationCard } from "@/components/PublicationCard";
import { Alert } from "@/components/ui/Alert";
import { Button, LinkButton } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  getPublicTeam,
  getPublicationsPublic,
  type PublicProfileDto,
  type PublicationDto,
  type TeamDirectoryResponse,
} from "@/lib/api";
import { buildFallbackTeamDirectory } from "@/lib/teamDefaults";

function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M13.5 22v-8h2.6l.4-3h-3V9.1c0-.87.25-1.46 1.5-1.46H16.7V5.02c-.3-.04-1.34-.12-2.54-.12-2.5 0-4.21 1.52-4.21 4.32V11H7.1v3h2.84v8h3.56Z" />
    </svg>
  );
}

function LinkedinIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M6.94 8.5H3.56V20h3.38V8.5Zm-1.7-5.38A1.96 1.96 0 0 0 3.3 5.08c0 1.1.81 1.96 1.9 1.96h.02c1.12 0 1.96-.86 1.96-1.96-.02-1.12-.84-1.96-1.94-1.96ZM20.7 12.62c0-3.37-1.8-4.93-4.2-4.93-1.94 0-2.8 1.06-3.28 1.8V8.5H9.84c.04.66 0 11.5 0 11.5h3.38v-6.42c0-.34.02-.68.12-.92.27-.67.89-1.36 1.93-1.36 1.36 0 1.9 1.02 1.9 2.5V20H20.7v-7.38Z" />
    </svg>
  );
}

type ResearchTrack = {
  code: string;
  name: string;
  icon: LucideIcon;
  blurb: string;
};

const researchGroups: Array<{ title: string; range: string; tracks: ResearchTrack[] }> = [
  {
    title: "Core Foundations",
    range: "01–04",
    tracks: [
      {
        code: "01",
        name: "Neural Engineering",
        icon: Brain,
        blurb: "Neural signal processing, neurophysiology-inspired models, and brain–machine interfaces.",
      },
      {
        code: "02",
        name: "Brain–Computer Interfaces",
        icon: Cpu,
        blurb: "Non-invasive BCIs for assistive communication and human–machine interaction.",
      },
      {
        code: "03",
        name: "Machine Learning & AI",
        icon: Network,
        blurb: "Supervised, unsupervised, and deep learning applied to complex real-world data.",
      },
      {
        code: "04",
        name: "Explainable AI",
        icon: ScanSearch,
        blurb: "Model transparency, algorithmic fairness, and human-interpretable decision support.",
      },
    ],
  },
  {
    title: "Applied Domains",
    range: "05–08",
    tracks: [
      {
        code: "05",
        name: "Data Analytics",
        icon: BarChart3,
        blurb: "Descriptive, predictive, and prescriptive analytics on high-dimensional datasets.",
      },
      {
        code: "06",
        name: "Healthcare & Well-being",
        icon: HeartPulse,
        blurb: "Clinical decision support, digital health systems, and remote well-being monitoring.",
      },
      {
        code: "07",
        name: "Smart Cities & Mobility",
        icon: Building2,
        blurb: "Urban data intelligence, intelligent transport, and sustainable infrastructure.",
      },
      {
        code: "08",
        name: "Sustainable Development",
        icon: Leaf,
        blurb: "Energy, climate, and SDG-aligned socio-technical solutions for a better world.",
      },
    ],
  },
];

const labPillars: Array<{ code: string; label: string; icon: LucideIcon }> = [
  { code: "AI", label: "Intelligence", icon: Network },
  { code: "BCI", label: "Interfaces", icon: Cpu },
  { code: "XAI", label: "Transparency", icon: ScanSearch },
  { code: "SDG", label: "Global Impact", icon: Leaf },
];

function FadeInSection({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <div>{children}</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function GridOverlay({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: "radial-gradient(rgba(33,182,197,0.14) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  );
}

function GlowRule() {
  return (
    <div className="relative h-px min-w-0 flex-1 bg-gradient-to-r from-accentTeal/50 via-midTeal/30 to-transparent" />
  );
}

function NeuronPath({
  top,
  left,
  width,
  rotation,
  delay,
}: {
  top: string;
  left: string;
  width: string;
  rotation: number;
  delay: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="absolute"
      style={{
        top,
        left,
        width,
        transform: `rotate(${rotation}deg)`,
        transformOrigin: "0 50%",
      }}
    >
      <div className="h-[1px] w-full bg-gradient-to-r from-cyan-300/45 via-accentTeal/30 to-sky-300/0" />
      <motion.div
        className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-cyan-200/90"
        animate={
          reduceMotion
            ? { opacity: 0.7 }
            : { x: ["0%", "100%"], opacity: [0, 0.9, 0.15] }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay }
        }
      />
    </div>
  );
}

function BrainOrbit() {
  const reduceMotion = useReducedMotion();

  const neuronNodes = [
    { top: "35%", left: "30%" },
    { top: "32%", left: "60%" },
    { top: "42%", left: "44%" },
    { top: "52%", left: "70%" },
    { top: "60%", left: "52%" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto aspect-square w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px] xl:max-w-[390px]"
    >
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-accentTeal/35 bg-gradient-to-br from-deepTeal via-[#072630] to-[#04141a] shadow-elevated">
        <div className="absolute inset-0 opacity-65 bg-[radial-gradient(circle_at_top,rgba(33,182,197,0.24),transparent_60%),radial-gradient(circle_at_bottom,rgba(19,138,156,0.2),transparent_55%)]" />
        <div className="absolute inset-0 opacity-30 bg-[linear-gradient(115deg,rgba(148,163,184,0.10)_1px,transparent_1px),linear-gradient(205deg,rgba(148,163,184,0.10)_1px,transparent_1px)] bg-[length:26px_26px]" />

        <div className="absolute inset-[14%] flex items-center justify-center rounded-[45%] border border-white/15 bg-gradient-to-br from-accentTeal/20 via-midTeal/25 to-deepTeal/30 backdrop-blur-[2px]">
          <motion.div
            className="relative z-10 w-full transform-gpu"
            style={{ willChange: "transform" }}
            animate={reduceMotion ? {} : { rotate: [-1.5, 1.5, -1.5] }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 10, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <Image
              src="/Images/Brain2.png"
              alt="NEDAAS neural engineering visualisation"
              width={420}
              height={236}
              preload
              fetchPriority="high"
              sizes="(max-width: 640px) 220px, (max-width: 1024px) 280px, 340px"
              className="h-auto w-full mix-blend-screen"
            />
          </motion.div>
        </div>

        {neuronNodes.map((node, idx) => (
          <motion.div
            key={idx}
            className="absolute h-2.5 w-2.5 rounded-full border border-white/60 bg-cyan-200"
            style={{ top: node.top, left: node.left }}
            animate={
              reduceMotion
                ? { opacity: 0.85 }
                : { scale: [1, 1.2, 1], opacity: [0.7, 1, 0.7] }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: idx * 0.2 }
            }
          />
        ))}

        <NeuronPath top="28%" left="28%" width="42%" rotation={10} delay={0} />
        <NeuronPath top="40%" left="34%" width="38%" rotation={-18} delay={0.4} />
        <NeuronPath top="55%" left="38%" width="40%" rotation={16} delay={0.8} />

        <motion.div
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 22, repeat: Infinity, ease: "linear" }
          }
          style={{ willChange: "transform" }}
          className="absolute inset-[8%] rounded-full border border-accentTeal/20 transform-gpu"
        >
          <span className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-accentTeal" />
        </motion.div>

        <motion.div
          animate={reduceMotion ? {} : { rotate: -360 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 30, repeat: Infinity, ease: "linear" }
          }
          style={{ willChange: "transform" }}
          className="absolute inset-[18%] rounded-full border border-midTeal/20 transform-gpu"
        >
          <span className="absolute left-1 top-[12%] h-2 w-2 rounded-full bg-cyan-200" />
        </motion.div>

        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2 text-[10px] text-cyan-100/80 sm:inset-x-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="font-mono leading-snug">
              Neural Engineering ·
              <br />
              Data Analytics &amp; Applied Science
            </span>
          </div>

          <div className="flex flex-col gap-0.5 sm:items-end">
            <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-200/80">
              Lab Status
            </span>
            <div className="flex items-center gap-1.5 font-mono text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              <span>ACTIVE</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function HomeClient({
  initialPublications = null,
  initialTeam = null,
}: {
  initialPublications?: PublicationDto[] | null;
  initialTeam?: TeamDirectoryResponse | null;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [canTilt, setCanTilt] = useState(false);

  const [publications, setPublications] = useState<PublicationDto[]>(
    initialPublications ?? []
  );
  const [pubLoading, setPubLoading] = useState(initialPublications === null);
  const [pubError, setPubError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [selectedQuarter, setSelectedQuarter] = useState("All");
  const [selectedPublisher, setSelectedPublisher] = useState("All");
  const [scopusFilter, setScopusFilter] = useState("All");

  const [teamData, setTeamData] = useState<TeamDirectoryResponse>(
    initialTeam ?? buildFallbackTeamDirectory()
  );
  const [selectedMember, setSelectedMember] =
    useState<PublicProfileDto | null>(null);

  const itemsPerPage = 6;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const handleChange = () => setCanTilt(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    if (initialPublications !== null) return;
    let isMounted = true;
    const loadPublications = async () => {
      try {
        setPubLoading(true);
        setPubError(null);
        const data = await getPublicationsPublic();
        if (!isMounted) return;
        setPublications(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!isMounted) return;
        setPubError(err instanceof Error ? err.message : "Failed to load publications.");
      } finally {
        if (isMounted) setPubLoading(false);
      }
    };
    loadPublications();
    return () => {
      isMounted = false;
    };
  }, [initialPublications]);

  useEffect(() => {
    let isMounted = true;
    const loadTeam = async () => {
      try {
        const res = await getPublicTeam();
        if (!isMounted) return;
        if (res && res.groups && (res.totalUsers ?? res.totalProfiles) > 0) {
          setTeamData(res);
        }
      } catch {
        // Keep SSR/fallback directory if remote API is temporarily unreachable
      }
    };
    loadTeam();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredPublications = useMemo(() => {
    return publications.filter((pub) => {
      const matchesQuarter =
        selectedQuarter === "All" || pub.quarter === selectedQuarter;
      const matchesPublisher =
        selectedPublisher === "All" || pub.publisher === selectedPublisher;
      const matchesScopus =
        scopusFilter === "All" ||
        (scopusFilter === "Scopus" && pub.scopusIndexed) ||
        (scopusFilter === "Non-Scopus" && !pub.scopusIndexed);
      return matchesQuarter && matchesPublisher && matchesScopus;
    });
  }, [publications, selectedQuarter, selectedPublisher, scopusFilter]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredPublications.length / itemsPerPage)),
    [filteredPublications.length]
  );

  const currentPage = Math.min(page, totalPages);

  const paginatedPublications = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredPublications.slice(start, start + itemsPerPage);
  }, [currentPage, filteredPublications]);

  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const timer = setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, []);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    document.getElementById("publications")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const enableTilt = canTilt && !reduceMotion;
  const groups = teamData.groups;

  return (
    <Layout fullWidth>
      <div className="relative overflow-x-clip">
        <GridOverlay className="z-0 opacity-45" />

        <section
          id="home"
          className="relative isolate flex min-h-[calc(100svh-80px)] items-center overflow-hidden py-12 sm:py-16 lg:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 select-none text-center font-outfit text-[18vw] font-black leading-none tracking-tighter text-deepTeal/[0.04] dark:text-accentTeal/[0.05]"
          >
            NEDAAS
          </div>

          <Container className="relative z-10">
            <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,390px)] xl:grid-cols-[minmax(0,1fr)_minmax(340px,400px)] xl:gap-12">
              <div className="min-w-0 max-w-[760px] space-y-6 sm:space-y-8">
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-midTeal/25 bg-surface/80 px-4 py-2 shadow-card backdrop-blur-sm"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-accentTeal" />
                  <span className="text-xs font-semibold tracking-wide text-midTeal dark:text-accentTeal">
                    Interdisciplinary Research Lab · Bangladesh
                  </span>
                </motion.div>

                <motion.h1
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-3xl text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-4xl md:text-5xl lg:text-[3rem] xl:text-[3.3rem]"
                >
                  Where{" "}
                  <span className="relative inline-block text-midTeal dark:text-accentTeal">
                    research
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.4, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes meaningful,{" "}
                  <span className="relative inline-block text-midTeal dark:text-accentTeal">
                    creativity
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.4, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes science, and{" "}
                  <span className="relative inline-block text-midTeal dark:text-accentTeal">
                    science
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.4, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes service to humanity.
                </motion.h1>

                <motion.p
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-2xl text-sm leading-relaxed text-inkSecondary sm:text-base"
                >
                  Neural engineering, data analytics, and applied science for real-world impact across health, intelligence, and sustainable systems.
                </motion.p>

                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
                >
                  <Button
                    size="lg"
                    pill
                    onClick={() => scrollToSection("about")}
                    className="w-full sm:w-auto"
                  >
                    <span>Explore Our Mission</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                  </Button>

                  <Button
                    variant="outline"
                    size="lg"
                    pill
                    onClick={() => scrollToSection("publications")}
                    className="w-full sm:w-auto"
                  >
                    <span>View Research Outputs</span>
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </motion.div>
              </div>

              <div className="flex min-w-0 items-center justify-center lg:justify-end">
                <BrainOrbit />
              </div>
            </div>
          </Container>
        </section>

        <FadeInSection delay={0.04}>
          <section id="about" className="py-20 sm:py-24">
            <Container>
              <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
                <div className="flex flex-col justify-between lg:col-span-7">
                  <div>
                    <div className="mb-4 flex items-center gap-3">
                      <span className="h-4 w-[3px] rounded-full bg-midTeal dark:bg-accentTeal" />
                      <span className="text-xs font-semibold tracking-wide text-midTeal dark:text-accentTeal">
                        About the Lab
                      </span>
                    </div>

                    <h2 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl md:text-[42px]">
                      Where{" "}
                      <span className="text-midTeal dark:text-accentTeal">
                        neural engineering
                      </span>
                      , data science &amp; applied research converge.
                    </h2>

                    <div className="mt-4 h-[2px] w-12 rounded-full bg-midTeal/70 dark:bg-accentTeal/70" />
                  </div>

                  <div className="mt-6 max-w-2xl space-y-4 text-[15px] leading-relaxed text-inkSecondary">
                    <p>
                      NEDAAS — Neural Engineering, Data Analytics &amp; Applied Science — is a research-driven community where students and faculty explore the intersection of{" "}
                      <span className="font-semibold text-ink">
                        brain science, artificial intelligence, and sustainable development
                      </span>
                      . We design experiments, build prototypes, and produce impactful work that bridges advanced technology with real human, social, and environmental challenges.
                    </p>
                    <p>
                      From brain–computer interfaces and healthcare analytics to smart-city intelligence and renewable-energy forecasting, our mission is to turn{" "}
                      <span className="font-semibold text-ink">creativity into science</span> and{" "}
                      <span className="font-semibold text-ink">science into service for humanity</span>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                  <div className="rounded-2xl border border-deepTeal/15 bg-deepTeal p-6 text-white shadow-card">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-accentTeal">
                      <Compass className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                      <span>Research Philosophy</span>
                    </div>

                    <p className="text-base font-medium leading-relaxed text-white/95">
                      We build research that is technically rigorous, socially relevant, and deeply connected to the future of intelligent systems.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-hairline bg-hairline shadow-card">
                    {labPillars.map(({ code, label, icon: Icon }) => (
                      <div
                        key={code}
                        className="flex items-start justify-between gap-3 bg-surface px-4 py-4"
                      >
                        <div className="min-w-0">
                          <div className="text-lg font-semibold tracking-tight text-ink tabular-nums">
                            {code}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-inkMuted">
                            {label}
                          </div>
                        </div>
                        <Icon
                          className="mt-0.5 h-4 w-4 shrink-0 text-midTeal dark:text-accentTeal"
                          strokeWidth={1.75}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-12 grid gap-6 lg:grid-cols-2">
                {researchGroups.map((group) => (
                  <Card key={group.title} className="overflow-hidden">
                    <div className="flex items-center justify-between border-b border-hairline bg-surfaceSubtle px-6 py-4">
                      <h3 className="text-sm font-semibold text-ink">
                        {group.title}
                      </h3>
                      <span className="font-mono text-xs font-medium text-inkMuted tabular-nums">
                        {group.range}
                      </span>
                    </div>

                    <div className="divide-y divide-hairline">
                      {group.tracks.map((track) => {
                        const Icon = track.icon;
                        return (
                          <div
                            key={track.code}
                            className="flex items-start gap-4 px-6 py-4 transition-colors duration-150 hover:bg-surfaceSubtle/70"
                          >
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surfaceSubtle text-midTeal dark:text-accentTeal">
                              <Icon className="h-4 w-4" strokeWidth={1.75} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-3">
                                <span className="text-sm font-semibold text-ink">
                                  {track.name}
                                </span>
                                <span className="font-mono text-xs font-medium text-inkMuted tabular-nums">
                                  {track.code}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-inkSecondary">
                                {track.blurb}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                ))}
              </div>
            </Container>
          </section>
        </FadeInSection>

        <FadeInSection delay={0.04}>
          <section id="publications" className="py-20">
            <Container>
              <SectionHeading
                label="Research Outputs"
                title="Publications"
                sub="Peer-reviewed contributions across neural engineering, AI, and applied data science."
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
                            onClick={() => {
                              setSelectedQuarter(option);
                              setPage(1);
                            }}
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
                            onClick={() => {
                              setSelectedPublisher(option);
                              setPage(1);
                            }}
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
                            onClick={() => {
                              setScopusFilter(option);
                              setPage(1);
                            }}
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
                    <>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={currentPage}
                          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
                        >
                          {paginatedPublications.map((pub, i) => (
                            <PublicationCard
                              key={pub._id || `${pub.title}-${i}`}
                              pub={pub}
                              index={i}
                            />
                          ))}
                        </motion.div>
                      </AnimatePresence>

                      {totalPages > 1 && (
                        <div className="mt-10 flex flex-col gap-4 border-t border-hairline pt-6 sm:flex-row sm:items-center sm:justify-between">
                          <Button
                            variant="outline"
                            size="sm"
                            pill
                            onClick={() => goToPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                          >
                            Previous
                          </Button>

                          <span className="text-center text-sm text-inkMuted tabular-nums">
                            Page <strong className="text-ink">{currentPage}</strong> /{" "}
                            <strong className="text-ink">{totalPages}</strong>
                          </span>

                          <Button
                            variant="primary"
                            size="sm"
                            pill
                            onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                          >
                            Next
                          </Button>
                        </div>
                      )}

                      <div className="mt-10 flex justify-center border-t border-hairline pt-6">
                        <Button
                          size="lg"
                          pill
                          onClick={() => router.push("/publications")}
                        >
                          <span>See All Publications</span>
                          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                        </Button>
                      </div>
                    </>
                  )}
                </>
              )}
            </Container>
          </section>
        </FadeInSection>

        <FadeInSection delay={0.04}>
          <section id="team" className="py-20">
            <Container>
              <SectionHeading
                label="Our People"
                title="Meet the Team"
                sub="The researchers, advisors, and members behind NEDAAS — select any profile to explore publications and Google Scholar links."
              />

              {(groups.director.length > 0 || groups.deputyDirectors.length > 0) && (
                <div className="mb-14">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                      Lab Leadership
                    </span>
                    <GlowRule />
                  </div>

                  {groups.director.length > 0 && (
                    <div
                      className={`mx-auto mb-6 grid gap-5 ${
                        groups.director.length > 1
                          ? "max-w-4xl md:grid-cols-2"
                          : "max-w-xl"
                      }`}
                    >
                      {groups.director.map((m) => (
                        <MemberCard
                          key={m._id}
                          member={m}
                          size="lg"
                          enableTilt={enableTilt}
                          onSelect={setSelectedMember}
                        />
                      ))}
                    </div>
                  )}

                  {groups.deputyDirectors.length > 0 && (
                    <div className="grid gap-5 md:grid-cols-2">
                      {groups.deputyDirectors.map((m) => (
                        <MemberCard
                          key={m._id}
                          member={m}
                          size="lg"
                          enableTilt={enableTilt}
                          onSelect={setSelectedMember}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {(
                [
                  {
                    key: "advisors",
                    label: "Senior Researchers",
                    members: groups.advisors,
                    cols: "sm:grid-cols-2 lg:grid-cols-3",
                    size: "lg" as const,
                  },
                  {
                    key: "leads",
                    label: "Research Leads",
                    members: groups.leads,
                    cols: "sm:grid-cols-2 lg:grid-cols-3",
                    size: "md" as const,
                  },
                  {
                    key: "associates",
                    label: "Research Associates",
                    members: groups.associates,
                    cols: "sm:grid-cols-2 lg:grid-cols-4",
                    size: "md" as const,
                  },
                  {
                    key: "members",
                    label: "Lab Members",
                    members: groups.members,
                    cols: "sm:grid-cols-2 lg:grid-cols-4",
                    size: "md" as const,
                  },
                ]
              )
                .filter((section) => section.members.length > 0)
                .map(({ key, label, members, cols, size }) => (
                  <div key={key} className="mb-14">
                    <div className="mb-6 flex items-center gap-3">
                      <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                        {label}
                      </span>
                      <GlowRule />
                    </div>

                    <div className={`grid gap-5 ${cols}`}>
                      {members.map((m) => (
                        <MemberCard
                          key={m._id}
                          member={m}
                          size={size}
                          enableTilt={enableTilt}
                          onSelect={setSelectedMember}
                        />
                      ))}
                    </div>
                  </div>
                ))}

              {(groups.hrm.length > 0 ||
                groups.designer.length > 0 ||
                groups.it.length > 0) && (
                <div>
                  <div className="mb-6 flex items-center gap-3">
                    <span className="whitespace-nowrap text-xs font-semibold text-midTeal dark:text-accentTeal">
                      Operations &amp; Support
                    </span>
                    <GlowRule />
                  </div>

                  <div className="grid gap-5 md:grid-cols-3">
                    {[
                      { label: "Human Resource & Events", members: groups.hrm },
                      { label: "Public Relations", members: groups.designer },
                      { label: "Information Technology", members: groups.it },
                    ]
                      .filter((g) => g.members.length > 0)
                      .map((group) => (
                        <div
                          key={group.label}
                          className="flex h-full min-w-0 flex-col gap-3"
                        >
                          <div className="text-xs font-medium text-inkMuted">
                            {group.label}
                          </div>
                          <div className="grid flex-1 gap-4">
                            {group.members.map((m) => (
                              <MemberCard
                                key={m._id}
                                member={m}
                                size="md"
                                enableTilt={enableTilt}
                                onSelect={setSelectedMember}
                              />
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {groups.director.length === 0 &&
                groups.deputyDirectors.length === 0 &&
                groups.advisors.length === 0 &&
                groups.leads.length === 0 &&
                groups.associates.length === 0 &&
                groups.members.length === 0 &&
                groups.hrm.length === 0 &&
                groups.designer.length === 0 &&
                groups.it.length === 0 && (
                  <p className="py-6 text-center text-sm text-inkMuted">
                    No team profiles are currently selected for homepage display.
                  </p>
                )}

              <div className="mt-14 flex justify-center">
                <LinkButton href="/founding-members" variant="secondary" size="lg" pill>
                  <span>Discover NEDAAS Founding Members</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                </LinkButton>
              </div>
            </Container>
          </section>
        </FadeInSection>

        <FadeInSection delay={0.04}>
          <section id="contact" className="py-20">
            <Container>
              <SectionHeading
                label="Get in Touch"
                title="Contact Us"
                sub="We welcome inquiries from students, researchers, and industry partners alike."
              />

              <div className="grid max-w-3xl gap-6 md:grid-cols-2">
                <Card className="p-6 sm:p-7">
                  <div className="space-y-3">
                    {[
                      {
                        href: "https://www.facebook.com/nedaas.lab",
                        label: "Facebook",
                        sub: "facebook.com/nedaas.lab",
                        icon: FacebookIcon,
                        color: "bg-[#1877F2]/10 text-[#1877F2]",
                      },
                      {
                        href: "https://www.linkedin.com/company/nedaas",
                        label: "LinkedIn",
                        sub: "linkedin.com/company/nedaas",
                        icon: LinkedinIcon,
                        color: "bg-[#0A66C2]/10 text-[#0A66C2] dark:text-sky-400",
                      },
                    ].map(({ href, label, sub, icon: Icon, color }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-4 rounded-xl border border-hairline p-4 transition-colors duration-150 hover:border-midTeal/35 hover:bg-surfaceSubtle"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-ink transition-colors group-hover:text-midTeal dark:group-hover:text-accentTeal">
                            {label}
                          </div>
                          <div className="break-all text-xs text-inkMuted sm:break-normal">
                            {sub}
                          </div>
                        </div>

                        <ArrowUpRight
                          className="ml-auto h-4 w-4 text-inkMuted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accentTeal"
                          strokeWidth={1.75}
                        />
                      </a>
                    ))}
                  </div>
                </Card>

                <div className="relative overflow-hidden rounded-2xl border border-accentTeal/20 bg-gradient-to-br from-deepTeal via-[#082c37] to-[#04141a]">
                  <GridOverlay className="opacity-35" />
                  <div className="relative flex h-full flex-col p-6 sm:p-7">
                    <div className="mb-4 flex items-center gap-2">
                      <span className="h-px w-4 bg-accentTeal" />
                      <span className="text-xs font-semibold text-accentTeal">
                        Open to Collaboration
                      </span>
                    </div>

                    <p className="flex-1 text-sm leading-relaxed text-slate-200">
                      We actively partner with universities, hospitals, NGOs, and technology organisations on research that creates measurable scientific and social impact.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {[
                        "Joint Research",
                        "Student Exchange",
                        "Industry Projects",
                      ].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-cyan-100"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <footer className="mt-20 border-t border-hairline pt-8">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-[3px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal" />
                    <div>
                      <div className="text-sm font-bold tracking-wide text-ink">
                        NEDAAS Lab
                      </div>
                      <div className="text-xs text-inkMuted">
                        Neural Engineering · Data Analytics · Applied Science
                      </div>
                    </div>
                  </div>

                  <div className="space-y-0.5 text-center text-xs text-inkMuted sm:text-right">
                    <p>Built for research, creativity, and service to humanity.</p>
                    <p>© {new Date().getFullYear()} NEDAAS. All rights reserved.</p>
                  </div>
                </div>
              </footer>
            </Container>
          </section>
        </FadeInSection>
      </div>

      <MemberPopupModal
        member={selectedMember}
        onClose={() => setSelectedMember(null)}
      />
    </Layout>
  );
}
