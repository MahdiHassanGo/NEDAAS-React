"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  AlertTriangle,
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
import { AuthorsList } from "@/components/AuthorsList";
import { getPublicationsPublic, type PublicationDto } from "@/lib/api";
import { safeUrl } from "@/lib/safeUrl";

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

interface TeamMember {
  name: string;
  role: string;
  affiliation?: string;
  image: string;
}

const teamMembers: Record<string, TeamMember[]> = {
  director: [
    {
      name: "Md. Mortuza Ahmmed",
      role: "Lab Director & Founder",
      affiliation:
        "Associate Professor, Department of Mathematics, American International University-Bangladesh",
      image: "/Images/Leader.png",
    },
  ],
  deputyDirectors: [
    {
      name: "K M Tahsin Kabir",
      role: "Deputy Director",
      affiliation:
        "Lecturer, Department of Computer Science and Engineering, Uttara University",
      image: "/Images/Tahsin.png",
    },
    {
      name: "Dr. Md. Obaidur Rahaman",
      role: "Deputy Director",
      affiliation:
        "Professor, Department of Computer Science and Engineering, Uttara University, Dhaka, Bangladesh",
      image: "/Images/senior 2.jpeg",
    },
  ],
  advisors: [
    {
      name: "Dr Syed Mohammed Shamsul Islam",
      role: "Senior Advisor",
      affiliation:
        "Senior Lecturer, Discipline of Computing and Security, School of Science, Edith Cowan University, Perth, Western Australia\n\nAdjunct Senior Lecturer, Department of Computer Science and Software Engineering, The University of Western Australia",
      image: "/Images/senior 1.jpeg",
    },
    {
      name: "Dr. Jasim Uddin",
      role: "Senior Advisor",
      affiliation:
        "Senior Lecturer (Associate Professor) in Electronics Engineering, School of Technologies, Cardiff Metropolitan University, UK\n\nLead, EM-RFMic Engineering Group",
      image: "/Images/JasimUddin.png",
    },
    {
      name: "Dr. Md. Ashraful Babu",
      role: "Senior Advisor",
      affiliation:
        "Assistant Professor, Department of Physical Sciences, Independent University, Bangladesh",
      image: "/Images/advisor2.jpg",
    },
  ],
  leads: [
    { name: "Mahin Montasir Afif", role: "CVPR & Bioinformatics", image: "/Images/Afif.jpeg" },
    { name: "Sunipun Seemanta", role: "NLP & Applied Science", image: "/Images/Sunipun.png" },
    { name: "Hasin Almas Sifat", role: "Deep Learning", image: "/Images/SIFAT.jpg" },
    { name: "Md. Moynul Islam", role: "Machine Learning", image: "/Images/MOYNUL.png" },
    { name: "Koushik Biswas Arko", role: "IoT, Robotics & Signal Processing", image: "/Images/Arko.png" },
  ],
  associates: [
    {
      name: "Ishtiak Mahmud Saad",
      role: "Research Associate",
      affiliation:
        "Bsc in Material Science & Engineering,\nRajshahi University of Engineering & Technology,Rajshahi,Bangladesh",
      image: "/Images/IshtiakSaad.jpeg",
    },
    {
      name: "Mahdi Ul Bari",
      role: "Research Associate",
      affiliation:
        "Clinical Physiotherapist,\n Centre for the Rehabilitation of the Paralysed (CRP), Dhaka Bangladesh",
      image: "/Images/MahdiBari.jpeg",
    },
    {
      name: "Ariful Islam Riad",
      role: "Research Associate",
      affiliation:
        "Bsc in Mechatronics,\nRajshahi University of Engineering & Technology,Rajshahi,Bangladesh",
      image: "/Images/ArifulRiad.jpeg",
    },
    {
      name: "Abid Yeasar Shadman",
      role: "Research Associate",
      affiliation: "Msc. In Economics\nUniversity of Copenhagen,Denmark",
      image: "/Images/Abid.jpeg",
    },
  ],
  hrm: [{ name: "Tamim Hasan Apurbo", role: "Human Resource Management & Events", image: "/Images/tamim.png" }],
  designer: [{ name: "Arizit Chaki Artha", role: "Public Relations", image: "/Images/chaki.jpeg" }],
  it: [{ name: "Mahdi Hassan Noor Asif", role: "Information Technology", image: "/Images/Asif.png" }],
};

function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

function FadeInSection({ children }: { children: ReactNode; delay?: number }) {
  return <div>{children}</div>;
}

function GridOverlay({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: "radial-gradient(rgba(45,212,191,0.12) 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
    />
  );
}

function GlowRule() {
  return (
    <div className="relative h-px min-w-0 flex-1">
      <div className="absolute inset-0 bg-gradient-to-r from-accentTeal/50 via-midTeal/30 to-transparent" />
    </div>
  );
}

function SectionHeading({
  label,
  title,
  sub,
}: {
  label: string;
  title: ReactNode;
  sub?: string;
}) {
  return (
    <div className="mb-10 sm:mb-14">
      <div className="mb-4 flex items-center gap-2">
        <div className="h-5 w-[3px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal" />
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-accentTeal sm:tracking-[0.28em]">
          {label}
        </span>
        <div className="h-px w-10 bg-gradient-to-r from-accentTeal/50 to-transparent" />
      </div>

      <h2 className="text-3xl font-bold leading-tight text-deepTeal sm:text-4xl md:text-5xl">
        {title}
      </h2>

      {sub && <p className="mt-3 max-w-2xl text-sm text-gray-500 sm:text-base">{sub}</p>}

      <div className="mt-5 h-[2px] w-14 rounded-full bg-gradient-to-r from-midTeal to-accentTeal" />
    </div>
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
      <div className="h-[1px] w-full bg-gradient-to-r from-cyan-300/45 via-emerald-300/30 to-sky-300/0" />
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
            : { duration: 1.6, repeat: Infinity, ease: "easeInOut", delay }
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
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto aspect-square w-full max-w-[280px] sm:max-w-[320px] lg:max-w-[360px] xl:max-w-[390px]"
    >
      <motion.div
        animate={reduceMotion ? {} : { y: [0, -6, 0] }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 5, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ willChange: "transform" }}
        className="relative h-full w-full overflow-hidden rounded-[2rem] border border-accentTeal/35 bg-gradient-to-br from-deepTeal via-slate-950 to-black transition-transform duration-300 transform-gpu"
      >
        <div className="absolute inset-0 opacity-65 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.22),transparent_60%),radial-gradient(circle_at_bottom,rgba(20,184,166,0.18),transparent_55%)]" />
        <div className="absolute inset-0 opacity-35 bg-[linear-gradient(115deg,rgba(148,163,184,0.10)_1px,transparent_1px),linear-gradient(205deg,rgba(148,163,184,0.10)_1px,transparent_1px)] bg-[length:26px_26px]" />

        <motion.div
          animate={reduceMotion ? {} : { scale: [1, 1.015, 1] }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute inset-[14%] flex items-center justify-center rounded-[45%] border border-white/20 bg-gradient-to-br from-cyan-300/20 via-accentTeal/30 to-violet-500/25 backdrop-blur-[3px]"
        >
          <motion.div
            className="relative z-10 w-full transform-gpu"
            style={{ willChange: "transform" }}
            animate={reduceMotion ? {} : { rotate: [-2, 2, -2] }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 8, repeat: Infinity, ease: "easeInOut" }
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
        </motion.div>

        {neuronNodes.map((node, idx) => (
          <motion.div
            key={idx}
            className="absolute h-3 w-3 rounded-full border border-white/60 bg-cyan-200"
            style={{ top: node.top, left: node.left }}
            animate={
              reduceMotion
                ? { opacity: 0.85 }
                : { scale: [1, 1.25, 1], opacity: [0.75, 1, 0.75] }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: idx * 0.2 }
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
              : { duration: 18, repeat: Infinity, ease: "linear" }
          }
          style={{ willChange: "transform" }}
          className="absolute inset-[8%] rounded-full border border-cyan-400/15 transform-gpu"
        >
          <motion.span
            className="absolute -right-1 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-cyan-300/90"
            animate={reduceMotion ? {} : { scale: [1, 1.15, 1] }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
            }
          />
        </motion.div>

        <motion.div
          animate={reduceMotion ? {} : { rotate: -360 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 26, repeat: Infinity, ease: "linear" }
          }
          style={{ willChange: "transform" }}
          className="absolute inset-[18%] rounded-full border border-accentTeal/15 transform-gpu"
        >
          <motion.span
            className="absolute left-1 top-[12%] h-2.5 w-2.5 rounded-full bg-accentTeal"
            animate={reduceMotion ? {} : { y: [0, -4, 0] }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
            }
          />
        </motion.div>

        <motion.div
          animate={reduceMotion ? {} : { rotate: 360 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 32, repeat: Infinity, ease: "linear" }
          }
          style={{ willChange: "transform" }}
          className="absolute inset-[28%] rounded-full border border-sky-400/15 transform-gpu"
        >
          <motion.span
            className="absolute bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-sky-300"
            animate={reduceMotion ? {} : { x: [0, 3, 0] }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.4, repeat: Infinity, ease: "easeInOut" }
            }
          />
        </motion.div>

        <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2 text-[9px] text-cyan-100/70 sm:inset-x-6 sm:flex-row sm:items-end sm:justify-between sm:text-[10px]">
          <div className="flex flex-col gap-1">
            <span className="text-[8px] uppercase tracking-[0.18em] text-cyan-200/80 sm:text-[9px]">
              
            </span>
            <span className="font-mono">
              Neural Engineering ·
              <br />
              Data Analytics &amp; Applied Science
            </span>
          </div>

          <div className="flex flex-col gap-1 sm:items-end">
            <span className="text-[8px] uppercase tracking-[0.18em] text-emerald-200/80 sm:text-[9px]">
              Lab Status
            </span>
            <div className="flex items-center gap-1.5 font-mono text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
              <span>ACTIVE</span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function TiltCard({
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
  const rotX = useTransform(my, [-0.5, 0.5], [4, -4]);
  const rotY = useTransform(mx, [-0.5, 0.5], [-4, 4]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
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
      whileHover={disabled ? undefined : { scale: 1.015 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function MemberCard({
  member,
  size = "md",
  enableTilt = false,
}: {
  member: TeamMember;
  size?: "md" | "lg";
  index?: number;
  enableTilt?: boolean;
}) {
  const isLg = size === "lg";
  const imgCls = isLg ? "h-24 w-24 sm:h-28 sm:w-28" : "h-20 w-20";

  return (
    <div className="h-full">
      <TiltCard className="h-full" disabled={!enableTilt}>
        <div className="group relative flex h-full flex-col items-center overflow-hidden rounded-3xl border border-white/60 bg-white/80 p-5 text-center shadow-sm backdrop-blur-md transition-shadow duration-300 hover:shadow-xl sm:p-6">
          <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-transparent via-accentTeal to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className={`${imgCls} relative mb-4 shrink-0`}>
            <Image
              src={member.image}
              alt={member.name}
              width={112}
              height={112}
              sizes={isLg ? "(max-width: 640px) 96px, 112px" : "80px"}
              className={`${imgCls} rounded-full object-cover ring-2 ring-accentTeal/20 ring-offset-2 transition-all duration-300 group-hover:ring-accentTeal/55`}
            />
          </div>

          <h3
            className={`mb-1 break-words font-bold leading-snug text-deepTeal ${
              isLg ? "text-base sm:text-[17px]" : "text-sm"
            }`}
          >
            {member.name}
          </h3>

          <div className="mt-1 flex items-center gap-1.5 text-center">
            <div className="h-1 w-1 shrink-0 rounded-full bg-accentTeal" />
            <span className="break-words text-[9px] font-black uppercase tracking-[0.14em] text-midTeal sm:text-[10px] sm:tracking-[0.2em]">
              {member.role}
            </span>
          </div>

          {member.affiliation && (
            <p className="mt-2 max-w-full text-[11px] leading-relaxed text-gray-400 whitespace-pre-line">
              {member.affiliation}
            </p>
          )}
        </div>
      </TiltCard>
    </div>
  );
}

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

export default function HomeClient({
  initialPublications = null,
}: {
  initialPublications?: PublicationDto[] | null;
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

  return (
    <Layout fullWidth>
      <div className="relative overflow-x-clip">
        <GridOverlay className="absolute opacity-45 z-0 pointer-events-none" />

        <section
          id="home"
          className="relative isolate flex min-h-[calc(100svh-76px)] items-center overflow-hidden py-10 sm:py-16 lg:py-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 text-center text-[18vw] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-deepTeal/[0.06] to-transparent select-none font-outfit"
          >
            NEDAAS
          </div>
          <div className="pointer-events-none absolute -left-40 -top-48 h-[420px] w-[420px] rounded-full bg-cyan-300/12 blur-[100px] sm:h-[480px] sm:w-[480px]" />
          <div className="pointer-events-none absolute -bottom-48 -right-20 h-[420px] w-[420px] rounded-full bg-teal-400/12 blur-[100px] sm:h-[480px] sm:w-[480px]" />

          {!reduceMotion && (
            <motion.div
              animate={{ y: ["0vh", "100vh"] }}
              transition={{ duration: 8, repeat: Infinity, ease: "linear", repeatDelay: 6 }}
              className="pointer-events-none absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-accentTeal/30 to-transparent"
            />
          )}

          <Container className="relative z-10">
            <div className="grid w-full items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,390px)] xl:grid-cols-[minmax(0,1fr)_minmax(340px,400px)] xl:gap-12">
              <div className="min-w-0 max-w-[760px] space-y-7 sm:space-y-8">
                <motion.div
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.45 }}
                  className="inline-flex max-w-full items-center gap-3 rounded-full border border-accentTeal/25 bg-white/60 px-4 py-2 shadow-sm backdrop-blur-md"
                >
                  {!reduceMotion && (
                    <motion.span
                      animate={{ scale: [1, 1.5, 1], opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="h-1.5 w-1.5 shrink-0 rounded-full bg-accentTeal"
                    />
                  )}

                  {reduceMotion && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accentTeal" />
                  )}

                  <span className="text-[9px] font-black uppercase tracking-[0.18em] text-accentTeal sm:text-[10px] sm:tracking-[0.24em]">
                    Interdisciplinary Research Lab · Bangladesh
                  </span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                  className="max-w-3xl text-3xl font-bold leading-[1.08] tracking-tight text-deepTeal sm:text-4xl md:text-5xl lg:text-[3rem] xl:text-[3.3rem]"
                >
                  Where{" "}
                  <span className="relative inline-block">
                    <span className="bg-gradient-to-r from-midTeal to-accentTeal bg-clip-text text-transparent">
                      research
                    </span>
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.45, delay: 0.45 }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes meaningful,{" "}
                  <span className="relative inline-block">
                    <span className="bg-gradient-to-r from-midTeal to-accentTeal bg-clip-text text-transparent">
                      creativity
                    </span>
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.45, delay: 0.6 }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes science, and{" "}
                  <span className="relative inline-block">
                    <span className="bg-gradient-to-r from-midTeal to-accentTeal bg-clip-text text-transparent">
                      science
                    </span>
                    {!reduceMotion && (
                      <motion.span
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.45, delay: 0.75 }}
                        className="absolute bottom-0.5 left-0 right-0 h-[2px] origin-left rounded-full bg-gradient-to-r from-midTeal to-accentTeal"
                      />
                    )}
                  </span>{" "}
                  becomes service to humanity.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.12 }}
                  className="max-w-2xl text-sm leading-relaxed text-gray-500 sm:text-base"
                >
                  Neural engineering, data analytics, and applied science for real-world impact across health, intelligence, and sustainable systems.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.18 }}
                  className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection("about")}
                    className="relative inline-flex w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-accentTeal/20 transition-all duration-200 hover:scale-[1.02] hover:shadow-xl hover:shadow-accentTeal/30 active:scale-[0.98] sm:w-auto sm:px-7"
                  >
                    <span className="relative z-10 inline-flex items-center gap-2">
                      Explore Our Mission
                      <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                    </span>

                    {!reduceMotion && (
                      <motion.div
                        animate={{ x: ["110%", "-110%"] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
                        className="pointer-events-none absolute inset-0 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                      />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("publications")}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-midTeal px-6 py-3.5 text-sm font-black text-midTeal transition-all duration-200 hover:border-transparent hover:bg-midTeal hover:text-white sm:w-auto sm:px-7"
                  >
                    View Research Outputs
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  </button>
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
                      <span className="h-4 w-[3px] rounded-full bg-midTeal" />
                      <span className="text-xs font-semibold tracking-wide text-midTeal">
                        About the Lab
                      </span>
                    </div>

                    <h2 className="text-3xl font-bold leading-tight tracking-tight text-deepTeal sm:text-4xl md:text-[42px]">
                      Where <span className="text-midTeal">neural engineering</span>, data science &amp; applied research converge.
                    </h2>

                    <div className="mt-4 h-[2px] w-12 rounded-full bg-midTeal/70" />
                  </div>

                  <div className="mt-6 max-w-2xl space-y-4 text-[15px] leading-relaxed text-slate-600">
                    <p>
                      NEDAAS — Neural Engineering, Data Analytics &amp; Applied Science — is a research-driven community where students and faculty explore the intersection of{" "}
                      <span className="font-semibold text-deepTeal">
                        brain science, artificial intelligence, and sustainable development
                      </span>
                      . We design experiments, build prototypes, and produce impactful work that bridges advanced technology with real human, social, and environmental challenges.
                    </p>
                    <p>
                      From brain–computer interfaces and healthcare analytics to smart-city intelligence and renewable-energy forecasting, our mission is to turn{" "}
                      <span className="font-semibold text-deepTeal">creativity into science</span> and{" "}
                      <span className="font-semibold text-deepTeal">science into service for humanity</span>.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                  <div className="rounded-2xl border border-deepTeal/15 bg-deepTeal p-6 text-white">
                    <div className="mb-3 flex items-center gap-2 text-xs font-medium text-accentTeal">
                      <Compass className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                      <span>Research Philosophy</span>
                    </div>

                    <p className="text-base font-medium leading-relaxed text-white/95">
                      We build research that is technically rigorous, socially relevant, and deeply connected to the future of intelligent systems.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200">
                    {labPillars.map(({ code, label, icon: Icon }) => (
                      <div key={code} className="flex items-start justify-between gap-3 bg-white px-4 py-4">
                        <div className="min-w-0">
                          <div className="text-lg font-semibold tracking-tight text-deepTeal tabular-nums">
                            {code}
                          </div>
                          <div className="mt-0.5 text-xs font-medium text-slate-500">
                            {label}
                          </div>
                        </div>
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-midTeal" strokeWidth={1.6} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-12 grid gap-6 lg:grid-cols-2">
                {researchGroups.map((group) => (
                  <div
                    key={group.title}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
                      <h3 className="text-sm font-semibold text-deepTeal">
                        {group.title}
                      </h3>
                      <span className="text-xs font-medium text-slate-500 tabular-nums">
                        {group.range}
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {group.tracks.map((track) => {
                        const Icon = track.icon;
                        return (
                          <div
                            key={track.code}
                            className="flex items-start gap-4 px-6 py-4 transition-colors duration-150 hover:bg-slate-50/70"
                          >
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-midTeal">
                              <Icon className="h-4 w-4" strokeWidth={1.6} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-baseline justify-between gap-3">
                                <span className="text-sm font-semibold text-deepTeal">
                                  {track.name}
                                </span>
                                <span className="text-xs font-medium text-slate-400 tabular-nums">
                                  {track.code}
                                </span>
                              </div>
                              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
                                {track.blurb}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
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
                            onClick={() => {
                              setSelectedQuarter(option);
                              setPage(1);
                            }}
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
                            onClick={() => {
                              setSelectedPublisher(option);
                              setPage(1);
                            }}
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
                            onClick={() => {
                              setScopusFilter(option);
                              setPage(1);
                            }}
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
                    <>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={currentPage}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -12 }}
                          transition={{ duration: 0.22 }}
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
                        <div className="mt-10 flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                          <button
                            type="button"
                            onClick={() => goToPage(Math.max(1, currentPage - 1))}
                            disabled={currentPage === 1}
                            className="inline-flex items-center justify-center rounded-full border border-midTeal px-5 py-2.5 text-sm font-black text-midTeal transition-all duration-200 hover:bg-midTeal hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            Previous
                          </button>

                          <span className="text-center text-sm font-medium text-gray-400">
                            Page <strong className="text-deepTeal">{currentPage}</strong> /{" "}
                            <strong className="text-deepTeal">{totalPages}</strong>
                          </span>

                          <button
                            type="button"
                            onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                            disabled={currentPage === totalPages}
                            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-5 py-2.5 text-sm font-black text-white transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-accentTeal/20 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            Next
                          </button>
                        </div>
                      )}

                      <div className="mt-10 flex justify-center border-t border-gray-100 pt-6">
                        <button
                          type="button"
                          onClick={() => router.push("/publications")}
                          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-8 py-3 text-sm font-black text-white transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-accentTeal/20"
                        >
                          See All Publications
                          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
                        </button>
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
                sub="The researchers, advisors, and operators behind NEDAAS."
              />

              <div className="mb-14">
                <div className="mb-6 flex items-center gap-3">
                  <span className="whitespace-nowrap text-[9px] font-black uppercase tracking-[0.22em] text-midTeal sm:tracking-[0.26em]">
                    Lab Leadership
                  </span>
                  <GlowRule />
                </div>

                <div className="mb-6 flex justify-center">
                  <div className="w-full max-w-xl">
                    {teamMembers.director.map((m, i) => (
                      <MemberCard
                        key={`${m.name}-${i}`}
                        member={m}
                        size="lg"
                        index={i}
                        enableTilt={enableTilt}
                      />
                    ))}
                  </div>
                </div>

                {teamMembers.deputyDirectors && teamMembers.deputyDirectors.length > 0 && (
                  <div className="grid gap-5 md:grid-cols-2">
                    {teamMembers.deputyDirectors.map((m, i) => (
                      <MemberCard
                        key={`${m.name}-${i}`}
                        member={m}
                        size="lg"
                        index={i + 1}
                        enableTilt={enableTilt}
                      />
                    ))}
                  </div>
                )}
              </div>

              {(
                [
                  {
                    key: "advisors",
                    label: "Senior Researchers",
                    members: teamMembers.advisors,
                    cols: "sm:grid-cols-2 lg:grid-cols-3",
                    size: "lg" as const,
                  },
                  {
                    key: "leads",
                    label: "Research Leads",
                    members: teamMembers.leads,
                    cols: "sm:grid-cols-2 lg:grid-cols-3",
                    size: "md" as const,
                  },
                  {
                    key: "associates",
                    label: "Research Associates",
                    members: teamMembers.associates,
                    cols: "sm:grid-cols-2 lg:grid-cols-4",
                    size: "md" as const,
                  },
                ]
              ).map(({ key, label, members, cols, size }) => (
                <div key={key} className="mb-14">
                  <div className="mb-6 flex items-center gap-3">
                    <span className="whitespace-nowrap text-[9px] font-black uppercase tracking-[0.22em] text-midTeal sm:tracking-[0.26em]">
                      {label}
                    </span>
                    <GlowRule />
                  </div>

                  <div className={`grid gap-5 ${cols}`}>
                    {members.map((m, i) => (
                      <MemberCard
                        key={`${m.name}-${i}`}
                        member={m}
                        size={size}
                        index={i}
                        enableTilt={enableTilt}
                      />
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <div className="mb-6 flex items-center gap-3">
                  <span className="whitespace-nowrap text-[9px] font-black uppercase tracking-[0.22em] text-midTeal sm:tracking-[0.26em]">
                    Operations &amp; Support
                  </span>
                  <GlowRule />
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                  {[
                    { label: "Human Resource & Events", members: teamMembers.hrm },
                    { label: "Public Relations", members: teamMembers.designer },
                    { label: "Information Technology", members: teamMembers.it },
                  ].map((group, gi) => (
                    <div key={gi}>
                      <div className="mb-3 text-[9px] font-black uppercase tracking-[0.2em] text-gray-300 sm:tracking-widest">
                        {group.label}
                      </div>
                      {group.members.map((m, i) => (
                        <MemberCard
                          key={`${m.name}-${i}`}
                          member={m}
                          size="md"
                          index={i}
                          enableTilt={enableTilt}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-14 flex justify-center">
                <Link
                  href="/founding-members"
                  className="group inline-flex items-center gap-3 rounded-full border border-midTeal/30 bg-gradient-to-r from-midTeal/10 via-accentTeal/10 to-midTeal/10 px-6 py-3.5 text-xs font-bold text-deepTeal shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-midTeal hover:bg-gradient-to-r hover:from-midTeal hover:to-accentTeal hover:text-white hover:shadow-lg sm:text-sm"
                >
                  <span>Discover NEDAAS Founding Members</span>
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </Link>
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
                <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-7">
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
                        color: "bg-[#0A66C2]/10 text-[#0A66C2]",
                      },
                    ].map(({ href, label, sub, icon: Icon, color }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-4 rounded-xl border border-gray-100 p-4 transition-all duration-200 hover:border-midTeal/25 hover:bg-midTeal/3"
                      >
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${color}`}>
                          <Icon className="h-4 w-4" />
                        </div>

                        <div className="min-w-0">
                          <div className="text-sm font-bold text-deepTeal transition-colors group-hover:text-midTeal">
                            {label}
                          </div>
                          <div className="break-all text-[11px] text-gray-400 sm:break-normal">
                            {sub}
                          </div>
                        </div>

                        <ArrowUpRight className="ml-auto h-4 w-4 text-gray-200 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accentTeal" strokeWidth={1.75} />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl">
                  <div className="absolute inset-0 bg-gradient-to-br from-deepTeal via-slate-900 to-black" />
                  <GridOverlay className="opacity-35" />
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(45,212,191,0.18),transparent_65%)]" />

                  {!reduceMotion && (
                    <motion.div
                      animate={{ y: ["0%", "100%"] }}
                      transition={{ duration: 5, repeat: Infinity, ease: "linear", repeatDelay: 4 }}
                      className="pointer-events-none absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-accentTeal/35 to-transparent"
                    />
                  )}

                  <div className="relative flex h-full flex-col p-6 sm:p-7">
                    <div className="mb-5 flex items-center gap-2">
                      <div className="h-px w-3 bg-accentTeal" />
                      <span className="text-[9px] font-black uppercase tracking-[0.24em] text-accentTeal sm:tracking-[0.28em]">
                        Open to Collaboration
                      </span>
                    </div>

                    <p className="flex-1 text-sm leading-relaxed text-slate-300">
                      We actively partner with universities, hospitals, NGOs, and technology organisations on research that creates measurable scientific and social impact.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {["Joint Research", "Student Exchange", "Industry Projects"].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-white/10 bg-white/8 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-cyan-200/80 sm:tracking-widest"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <footer className="mt-20 border-t border-gray-100 pt-8">
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-[3px] rounded-full bg-gradient-to-b from-accentTeal to-midTeal" />
                    <div>
                      <div className="text-sm font-black tracking-wide text-deepTeal">
                        NEDAAS Lab
                      </div>
                      <div className="text-[11px] text-gray-400">
                        Neural Engineering · Data Analytics · Applied Science
                      </div>
                    </div>
                  </div>

                  <div className="space-y-0.5 text-center text-[11px] text-gray-400 sm:text-right">
                    <p>Built for research, creativity, and service to humanity.</p>
                    <p>© {new Date().getFullYear()} NEDAAS. All rights reserved.</p>
                  </div>
                </div>
              </footer>
            </Container>
          </section>
        </FadeInSection>
      </div>
    </Layout>
  );
}
