import type { ReactNode } from "react";
import Navbar from "./Navbar";

export default function Layout({
  children,
  fullWidth = false,
}: {
  children: ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />
      <main
        className={
          fullWidth
            ? "w-full pt-20"
            : "mx-auto max-w-7xl px-4 pt-24 pb-10 sm:px-6 lg:px-8"
        }
      >
        {children}
      </main>
    </div>
  );
}
