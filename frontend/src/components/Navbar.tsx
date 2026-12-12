"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/api";

function getDashboardPath(role: UserRole | null): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "director":
      return "/dashboard/director";
    case "advisor":
      return "/dashboard/advisor";
    case "lead":
      return "/dashboard/lead";
    case "member":
    default:
      return "/dashboard/member";
  }
}

function MenuIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={className}
    >
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { firebaseUser, role, logout, loading } = useAuth();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [currentHash, setCurrentHash] = useState("");
  const mobileOpen = openPath === pathname;

  const dashboardPath = getDashboardPath(role);

  useEffect(() => {
    let cancelled = false;
    const syncHash = () => {
      if (!cancelled) setCurrentHash(window.location.hash);
    };
    Promise.resolve().then(syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => {
      cancelled = true;
      window.removeEventListener("hashchange", syncHash);
    };
  }, [pathname]);

  const scrollToSection = (sectionId: string) => {
    setOpenPath(null);

    if (pathname === "/") {
      setCurrentHash(`#${sectionId}`);
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      router.push(`/#${sectionId}`);
    }
  };

  const navLinks = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "publications", label: "Publications" },
    { id: "team", label: "Team" },
    { id: "founding-members", label: "Founding Members", path: "/founding-members" },
    { id: "contact", label: "Contact" },
  ];

  const handleLogout = async () => {
    await logout();
    setOpenPath(null);
    router.replace("/");
  };

  return (
    <nav
      className="fixed left-0 right-0 top-0 z-50 border-b border-white/20 bg-white/70 backdrop-blur-md shadow-sm transition-all duration-300 transform-gpu"
      style={{ willChange: "transform, backdrop-filter" }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 transition-transform hover:scale-105"
          >
            <Image
              src="/Images/logo.png"
              alt="NEDAAS Logo"
              width={64}
              height={64}
              loading="eager"
              sizes="(max-width: 640px) 40px, (max-width: 1024px) 48px, 64px"
              className="h-10 w-auto object-contain sm:h-12 lg:h-16 drop-shadow-sm"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-4 lg:gap-6 md:flex">
            <div className="flex items-center gap-4 lg:gap-6 text-sm lg:text-base">
              {navLinks.map((link) => {
                const isRouteActive = Boolean(link.path && pathname === link.path);
                const isSectionActive =
                  !link.path &&
                  pathname === "/" &&
                  ((!currentHash && link.id === "home") ||
                    currentHash === `#${link.id}`);
                const active = isRouteActive || isSectionActive;

                return link.path ? (
                  <Link
                    key={link.id}
                    href={link.path}
                    className={`relative transition-colors hover:text-midTeal after:absolute after:bottom-[-6px] after:left-0 after:h-0.5 after:transition-all after:bg-gradient-to-r after:from-midTeal after:to-accentTeal ${
                      active
                        ? "text-midTeal font-bold after:w-full"
                        : "text-deepTeal hover:after:w-full"
                    }`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`relative transition-colors hover:text-midTeal after:absolute after:bottom-[-6px] after:left-0 after:h-0.5 after:transition-all after:bg-gradient-to-r after:from-midTeal after:to-accentTeal ${
                      active
                        ? "text-midTeal font-bold after:w-full"
                        : "text-deepTeal hover:after:w-full"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            {firebaseUser ? (
              <div className="flex items-center gap-2">
                <Link
                  href={dashboardPath}
                  className="rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-4 py-2 text-sm font-medium text-white transition-shadow hover:shadow-lg"
                >
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="rounded-full border border-midTeal px-3 py-2 text-sm text-midTeal transition-colors hover:bg-midTeal hover:text-white"
                >
                  {loading ? "..." : "Logout"}
                </button>
              </div>
            ) : (
              <Link href="/login" />
            )}
          </div>

          {/* Mobile right side */}
          <div className="flex items-center gap-2 md:hidden">
            {firebaseUser && (
              <Link
                href={dashboardPath}
                className="rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-3 py-2 text-xs font-medium text-white"
              >
                Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-deepTeal transition-colors hover:bg-slate-50"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`overflow-hidden transition-all duration-300 md:hidden ${
            mobileOpen ? "max-h-[520px] pb-4 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="flex flex-col">
              {navLinks.map((link) => {
                const isRouteActive = Boolean(link.path && pathname === link.path);
                const isSectionActive =
                  !link.path &&
                  pathname === "/" &&
                  ((!currentHash && link.id === "home") ||
                    currentHash === `#${link.id}`);
                const active = isRouteActive || isSectionActive;

                return link.path ? (
                  <Link
                    key={link.id}
                    href={link.path}
                    onClick={() => setOpenPath(null)}
                    className={`rounded-xl px-4 py-3 text-left transition-colors hover:bg-slate-50 hover:text-midTeal ${
                      active ? "bg-slate-50 font-bold text-midTeal" : "text-deepTeal"
                    }`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`rounded-xl px-4 py-3 text-left transition-colors hover:bg-slate-50 hover:text-midTeal ${
                      active ? "bg-slate-50 font-bold text-midTeal" : "text-deepTeal"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-slate-100 pt-3">
              {firebaseUser ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href={dashboardPath}
                    onClick={() => setOpenPath(null)}
                    className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-midTeal to-accentTeal px-4 py-3 text-sm font-medium text-white"
                  >
                    Go to Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-full border border-midTeal px-4 py-3 text-sm font-medium text-midTeal transition-colors hover:bg-midTeal hover:text-white"
                  >
                    {loading ? "..." : "Logout"}
                  </button>
                </div>
              ) : (
                <Link href="/login" onClick={() => setOpenPath(null)} />
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
