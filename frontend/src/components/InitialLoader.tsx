"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";

const MIN_LOADER_MS = 450;
const MAX_LOADER_MS = 3000;

export default function InitialLoader() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<"loading" | "fading" | "done">("loading");
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    let finished = false;
    const startTime = Date.now();
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;

    const complete = () => {
      if (finished) return;
      finished = true;
      setProgress(100);

      const elapsed = Date.now() - startTime;
      const waitMs = Math.max(0, MIN_LOADER_MS - elapsed);

      fadeTimer = setTimeout(() => {
        setPhase("fading");
        fadeTimer = setTimeout(() => setPhase("done"), reduceMotion ? 0 : 280);
      }, waitMs);
    };

    const hardCapTimer = setTimeout(complete, MAX_LOADER_MS);

    const checkAssetsReady = () => {
      const docReady = document.readyState === "complete";
      const imgs = Array.from(document.images);
      const pendingImgs = imgs.filter((img) => !img.complete).length;
      const ratio =
        imgs.length > 0
          ? Math.round(((imgs.length - pendingImgs) / imgs.length) * 65)
          : 65;

      setProgress((prev) => Math.max(prev, (docReady ? 30 : 18) + ratio));
      return docReady && pendingImgs === 0;
    };

    let pollTimer: ReturnType<typeof setInterval> | undefined;

    const runChecks = async () => {
      try {
        if (document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((r) => setTimeout(r, 1500)),
          ]);
        }
      } catch {
        // Ignore font readiness errors and rely on load/cap timers
      }

      if (finished) return;

      if (checkAssetsReady()) {
        complete();
        return;
      }

      pollTimer = setInterval(() => {
        if (checkAssetsReady()) {
          if (pollTimer) clearInterval(pollTimer);
          complete();
        }
      }, 120);
    };

    const onLoad = () => {
      if (checkAssetsReady()) complete();
    };

    window.addEventListener("load", onLoad, { once: true });
    runChecks();

    return () => {
      finished = true;
      window.removeEventListener("load", onLoad);
      clearTimeout(hardCapTimer);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (pollTimer) clearInterval(pollTimer);
    };
  }, [reduceMotion]);

  if (phase === "done") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading NEDAAS Lab"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-lightBg transition-opacity duration-300 ${
        phase === "fading" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="flex flex-col items-center gap-5 px-6 text-center">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <span
            className={`absolute inset-0 rounded-full border-2 border-slate-200 border-t-midTeal ${
              reduceMotion ? "" : "animate-spin"
            }`}
          />
          <Image
            src="/Images/logo.png"
            alt="NEDAAS Lab"
            width={34}
            height={34}
            sizes="32px"
            className="h-8 w-8 object-contain"
          />
        </div>

        <div className="space-y-1">
          <p className="font-outfit text-base font-bold tracking-tight text-deepTeal">
            NEDAAS Lab
          </p>
          <p className="text-xs font-medium text-slate-500">
            Loading workspace &amp; assets
          </p>
        </div>

        <div className="h-[3px] w-48 overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-midTeal to-accentTeal transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
