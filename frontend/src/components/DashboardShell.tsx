"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

export function DashboardShell({
  title,
  items,
  activeSection,
  onSelect,
  children,
}: {
  title: string;
  items: DashboardNavItem[];
  activeSection: string;
  onSelect: (id: string) => void;
  children: ReactNode;
}) {
  const { backendUser, role } = useAuth();

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-[1440px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
      <aside className="w-full shrink-0 lg:w-64">
        <div className="sticky top-24 rounded-2xl border border-hairline bg-deepTeal p-4 text-white shadow-card">
          <div className="mb-4 flex items-center gap-3 border-b border-white/15 pb-4">
            <Avatar
              src={backendUser?.photoUrl}
              name={backendUser?.displayName || backendUser?.email || "User"}
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-white">
                {backendUser?.displayName || title}
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <Badge tone="teal" className="border-accentTeal/40 bg-accentTeal/15 text-cyan-100">
                  {role || "member"}
                </Badge>
              </div>
            </div>
          </div>

          <nav
            aria-label={`${title} navigation`}
            className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition-colors duration-150 ${
                    isActive
                      ? "bg-white/15 text-white shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-accentTeal" strokeWidth={1.75} />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
