"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/api";

export default function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const { firebaseUser, role, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      const nextParam = pathname ? `?from=${encodeURIComponent(pathname)}` : "";
      router.replace(`/login${nextParam}`);
      return;
    }
    if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
      if (!role || !allowedRoles.includes(role)) {
        router.replace("/dashboard/member");
      }
    }
  }, [loading, firebaseUser, role, allowedRoles, router, pathname]);

  if (loading || !firebaseUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        Loading...
      </div>
    );
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    (!role || !allowedRoles.includes(role))
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}
