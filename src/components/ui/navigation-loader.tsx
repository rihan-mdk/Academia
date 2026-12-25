"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Swirling } from "@/components/ui/swirling";

export function triggerNavigationLoader() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("academia:nav-start"));
  }
}

export function NavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Stop loading when route or search params change
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  useEffect(() => {
    let safetyTimer: number | undefined;

    const startLoader = () => {
      setNavigating(true);
      if (safetyTimer) window.clearTimeout(safetyTimer);
      safetyTimer = window.setTimeout(() => setNavigating(false), 8000);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;

        // Ignore same-page hash links or identical URL
        if (
          nextUrl.pathname === window.location.pathname &&
          nextUrl.search === window.location.search
        ) {
          return;
        }

        startLoader();
      } catch {
        // Ignore invalid URLs
      }
    };

    window.addEventListener("click", handleClick, true);
    window.addEventListener("academia:nav-start", startLoader);

    return () => {
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener("academia:nav-start", startLoader);
      if (safetyTimer) window.clearTimeout(safetyTimer);
    };
  }, []);

  if (!navigating) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#FBF5E0]/55 backdrop-blur-[3px] transition-opacity duration-200"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="flex items-center justify-center rounded-2xl border border-[#2A1508]/10 bg-[#FFFDF7]/95 p-5 shadow-lg">
        <Swirling className="size-10 text-[#4B1D6E]" />
      </div>
    </div>
  );
}
