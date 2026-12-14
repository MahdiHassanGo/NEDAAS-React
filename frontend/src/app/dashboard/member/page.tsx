"use client";

import Link from "next/link";
import { useState } from "react";
import { LayoutDashboard, UserCircle, Users } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import Layout from "@/components/Layout";
import { ProfileEditor } from "@/components/ProfileEditor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";

export default function MemberDashboardPage() {
  const { backendUser } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");

  return (
    <ProtectedRoute>
      <Layout fullWidth>
        <DashboardShell
          title="Member Panel"
          activeSection={activeSection}
          onSelect={setActiveSection}
          items={[
            { id: "profile", label: "My Profile", icon: UserCircle },
            { id: "overview", label: "Team Overview", icon: LayoutDashboard },
          ]}
        >
          {activeSection === "profile" && <ProfileEditor />}

          {activeSection === "overview" && (
            <section className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                  Member Dashboard
                </h1>
                <p className="mt-1 text-sm text-inkSecondary">
                  View your assigned team lead and lab details.
                </p>
              </div>

              {backendUser?.lead ? (
                <Card className="max-w-lg p-6">
                  <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                    <Users className="h-4 w-4 text-midTeal dark:text-accentTeal" strokeWidth={1.75} />
                    <span>Your Research Lead</span>
                  </div>
                  <div className="text-base font-semibold text-ink">
                    {backendUser.lead.displayName || backendUser.lead.email}
                  </div>
                  <div className="mt-1 text-xs text-inkSecondary">
                    {backendUser.lead.email}
                  </div>
                  {backendUser.lead.mobile && (
                    <div className="mt-1 text-xs text-inkMuted">
                      Mobile: {backendUser.lead.mobile}
                    </div>
                  )}
                  <Link
                    href={`/profile/${backendUser.lead._id}`}
                    className="mt-4 inline-block text-xs font-semibold text-midTeal hover:underline dark:text-accentTeal"
                  >
                    View Lead Profile →
                  </Link>
                </Card>
              ) : (
                <Card className="max-w-lg p-6">
                  <p className="text-sm text-inkSecondary">
                    You are not currently assigned under a research lead.
                  </p>
                </Card>
              )}
            </section>
          )}
        </DashboardShell>
      </Layout>
    </ProtectedRoute>
  );
}
