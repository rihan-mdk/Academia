"use client";

import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import { Progress } from "@/components/ui/progress-1";

const INTRO_SESSION_KEY = "academia_intro_seen_v1";

export function IntroSplash() {
  const [phase, setPhase] = useState<"playing" | "exiting" | "done">("playing");
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    try {
      const seen = window.sessionStorage.getItem(INTRO_SESSION_KEY);
      if (seen) {
        setPhase("done");
        return;
      }
    } catch {
      // Ignore sessionStorage errors
    }

    const t1 = window.setTimeout(() => setProgress(45), 220);
    const t2 = window.setTimeout(() => setProgress(82), 850);
    const t3 = window.setTimeout(() => setProgress(100), 1500);

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, 2150);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      } catch {
        // Ignore
      }
      setPhase("done");
    }, 2700);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FBF5E0] px-6 transition-all duration-550 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === "exiting"
          ? "-translate-y-4 opacity-0 pointer-events-none"
          : "translate-y-0 opacity-100"
      }`}
      aria-label="Academia loading"
    >
      {/* Centerpiece: Stitch Logo + Radix Progress Line */}
      <div className="relative flex flex-col items-center justify-center gap-6">
        <div className="animate-logo-enter flex flex-col items-center gap-3.5">
          <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#4B1D6E] text-[#FBF5E0] shadow-md">
            <GraduationCap className="h-8 w-8" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
            ACADEMIA
          </span>
        </div>

        <Progress
          value={progress}
          className="h-[3.5px] w-48 bg-[#2A1508]/10 sm:w-56"
          indicatorClassName="duration-700 ease-out bg-gradient-to-r from-[#F5D328] via-[#8B458F] to-[#4B1D6E]"
        />
      </div>
    </div>
  );
}
