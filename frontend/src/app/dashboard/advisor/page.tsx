"use client";

import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AdvisorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["advisor", "admin"]}>
      <Layout>
        <div>
          <h1 className="text-4xl font-bold text-deepTeal mb-4">
            Advisor Dashboard
          </h1>
          <p className="text-lg text-gray-700">
            Welcome to the Advisor Dashboard. This dashboard provides access to research guidance tools,
            project reviews, and advisory resources for lab members.
          </p>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
