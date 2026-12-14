"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import Layout from "@/components/Layout";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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

function LoginInner() {
  const { loginWithGoogle, firebaseUser, role, loading, authError } = useAuth();
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | null>(null);
  const [attemptedLogin, setAttemptedLogin] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

  const handleGoogleLogin = async () => {
    setMessage("");
    setMessageType(null);
    setAttemptedLogin(true);

    try {
      await loginWithGoogle();
    } catch (err) {
      setMessage(
        "Login failed: " + (err instanceof Error ? err.message : "Unknown error")
      );
      setMessageType("error");
    }
  };

  const isLoggedIn = !loading && Boolean(firebaseUser && role);
  const displayMessage = isLoggedIn
    ? "Login successful!"
    : !loading && attemptedLogin && authError && !firebaseUser
    ? "Login failed: " + authError
    : message;
  const displayType: "success" | "error" | null = isLoggedIn
    ? "success"
    : !loading && attemptedLogin && authError && !firebaseUser
    ? "error"
    : messageType;

  useEffect(() => {
    if (!loading && firebaseUser && role) {
      const path = getDashboardPath(role);
      const rawFrom = searchParams.get("from");
      const from =
        typeof rawFrom === "string" &&
        rawFrom.startsWith("/") &&
        !rawFrom.startsWith("//")
          ? rawFrom
          : path;
      router.replace(from);
    }
  }, [loading, firebaseUser, role, router, searchParams]);

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center px-4">
      <Card className="w-full max-w-md p-8">
        <h1 className="mb-2 text-center text-2xl font-bold text-ink">
          NEDAAS Lab Login
        </h1>
        <p className="mb-6 text-center text-sm text-inkSecondary">
          Sign in with your authorized Google account to manage your profile and dashboard.
        </p>

        {displayMessage && (
          <div className="mb-4">
            <Alert tone={displayType === "success" ? "success" : "error"}>
              {displayMessage}
            </Alert>
          </div>
        )}

        <Button
          onClick={handleGoogleLogin}
          disabled={loading}
          size="lg"
          pill
          className="w-full"
        >
          <LogIn className="h-4 w-4" strokeWidth={1.75} />
          <span>{loading ? "Logging in..." : "Continue with Google"}</span>
        </Button>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Layout>
      <Suspense
        fallback={
          <div className="flex min-h-[60vh] items-center justify-center text-ink">
            Loading...
          </div>
        }
      >
        <LoginInner />
      </Suspense>
    </Layout>
  );
}
