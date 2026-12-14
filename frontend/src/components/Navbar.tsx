"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, Menu, X } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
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
    <nav className="fixed left-0 right-0 top-0 z-50 border-b border-hairline bg-surface/85 backdrop-blur-md shadow-card transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-3 rounded-xl transition-opacity hover:opacity-90"
          >
            <Image
              src="/Images/logo.png"
              alt="NEDAAS Logo"
              width={64}
              height={64}
              loading="eager"
              sizes="(max-width: 640px) 40px, (max-width: 1024px) 48px, 64px"
              className="h-10 w-auto object-contain sm:h-12 lg:h-14"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden items-center gap-4 md:flex lg:gap-6">
            <div className="flex items-center gap-4 text-sm lg:gap-6 lg:text-[15px]">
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
                    className={`relative py-1 transition-colors hover:text-midTeal dark:hover:text-accentTeal after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-gradient-to-r after:from-midTeal after:to-accentTeal after:transition-[width] after:duration-200 ${
                      active
                        ? "font-semibold text-midTeal dark:text-accentTeal after:w-full"
                        : "font-medium text-ink after:w-0 hover:after:w-full"
                    }`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`relative py-1 transition-colors hover:text-midTeal dark:hover:text-accentTeal after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-gradient-to-r after:from-midTeal after:to-accentTeal after:transition-[width] after:duration-200 ${
                      active
                        ? "font-semibold text-midTeal dark:text-accentTeal after:w-full"
                        : "font-medium text-ink after:w-0 hover:after:w-full"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <ThemeToggle />

              {firebaseUser ? (
                <>
                  <Link
                    href={dashboardPath}
                    className={buttonClasses({ variant: "primary", size: "sm", pill: true })}
                  >
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className={buttonClasses({ variant: "outline", size: "sm", pill: true })}
                  >
                    {loading ? "..." : "Logout"}
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className={buttonClasses({ variant: "secondary", size: "sm", pill: true })}
                >
                  <LogIn className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Sign in</span>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile right side */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />

            {firebaseUser && (
              <Link
                href={dashboardPath}
                className={buttonClasses({ variant: "primary", size: "xs", pill: true })}
              >
                Dashboard
              </Link>
            )}

            <button
              type="button"
              onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-hairline bg-surfaceSubtle text-ink transition-colors hover:border-midTeal/40"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Menu className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={`overflow-hidden transition-[max-height,opacity] duration-200 md:hidden ${
            mobileOpen ? "max-h-[520px] pb-4 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="mt-2 rounded-2xl border border-hairline bg-surface p-3 shadow-card">
            <div className="flex flex-col gap-0.5">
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
                    className={`rounded-xl px-4 py-2.5 text-left text-sm transition-colors hover:bg-surfaceSubtle hover:text-midTeal dark:hover:text-accentTeal ${
                      active
                        ? "bg-surfaceSubtle font-semibold text-midTeal dark:text-accentTeal"
                        : "font-medium text-ink"
                    }`}
                  >
                    {link.label}
                  </Link>
                ) : (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToSection(link.id)}
                    className={`rounded-xl px-4 py-2.5 text-left text-sm transition-colors hover:bg-surfaceSubtle hover:text-midTeal dark:hover:text-accentTeal ${
                      active
                        ? "bg-surfaceSubtle font-semibold text-midTeal dark:text-accentTeal"
                        : "font-medium text-ink"
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 border-t border-hairline pt-3">
              {firebaseUser ? (
                <div className="flex flex-col gap-2">
                  <Link
                    href={dashboardPath}
                    onClick={() => setOpenPath(null)}
                    className={buttonClasses({ variant: "primary", size: "md", pill: true })}
                  >
                    Go to Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className={buttonClasses({ variant: "outline", size: "md", pill: true })}
                  >
                    {loading ? "..." : "Logout"}
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpenPath(null)}
                  className={buttonClasses({
                    variant: "secondary",
                    size: "md",
                    pill: true,
                    className: "w-full",
                  })}
                >
                  <LogIn className="h-4 w-4" strokeWidth={1.75} />
                  <span>Sign in to Portal</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
