"use client";

import { useState } from "react";
import { Compass, UserCircle } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import Layout from "@/components/Layout";
import { ProfileEditor } from "@/components/ProfileEditor";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Card } from "@/components/ui/Card";

export default function AdvisorDashboardPage() {
  const [activeSection, setActiveSection] = useState("profile");

  return (
    <ProtectedRoute allowedRoles={["advisor", "admin"]}>
      <Layout fullWidth>
        <DashboardShell
          title="Advisor Panel"
          activeSection={activeSection}
          onSelect={setActiveSection}
          items={[
            { id: "profile", label: "My Profile", icon: UserCircle },
            { id: "overview", label: "Advisor Overview", icon: Compass },
          ]}
        >
          {activeSection === "profile" && <ProfileEditor />}

          {activeSection === "overview" && (
            <section className="space-y-4">
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">
                Advisor Dashboard
              </h1>
              <Card className="max-w-2xl p-6">
                <p className="text-sm leading-relaxed text-inkSecondary">
                  Welcome to the Advisor Dashboard. Use the <strong className="text-ink">My Profile</strong> tab to manage your public researcher card, bio, affiliation, and Google Scholar link displayed on the NEDAAS homepage and publications.
                </p>
              </Card>
            </section>
          )}
        </DashboardShell>
      </Layout>
    </ProtectedRoute>
  );
}
