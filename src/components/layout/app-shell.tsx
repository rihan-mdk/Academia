"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Menu, X } from "lucide-react";
import { AcademiaLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Tabs, type Tab } from "@/components/ui/vercel-tabs";
import { triggerNavigationLoader } from "@/components/ui/navigation-loader";
import { Footer } from "@/components/layout/footer";

const NAV_TABS: Tab[] = [
  { id: "/", label: "Home" },
  { id: "/resources", label: "Explore Resources" },
  { id: "/subjects", label: "Subjects" },
  { id: "/#about", label: "About" },
];

export function AppShell({
  children,
  isAuthenticated = false,
}: {
  children: React.ReactNode;
  isAuthenticated?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeTab = pathname.startsWith("/resources")
    ? "/resources"
    : pathname.startsWith("/subjects")
    ? "/subjects"
    : "/";

  function handleTabChange(tabId: string) {
    if (tabId !== pathname) {
      triggerNavigationLoader();
    }
    router.push(tabId);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FBF5E0] text-[#2A1508]">
      <header className="sticky top-0 z-40 w-full glass-nav">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <AcademiaLogo size="sm" />

          {/* Desktop Vercel Tabs Navigation */}
          <div className="hidden md:flex items-center">
            <Tabs
              tabs={NAV_TABS}
              activeTab={activeTab}
              onTabChange={handleTabChange}
            />
          </div>

          {/* Desktop Auth Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#2A1508]/12 bg-[#FFFDF7] text-[#2A1508] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="md:hidden border-t border-[#2A1508]/10 bg-[#FBF5E0]/95 backdrop-blur-md px-4 py-4 space-y-2">
            {NAV_TABS.map((tab) => (
              <Link
                key={tab.id}
                href={tab.id}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#F5D328]/35 text-[#2A1508] font-semibold"
                    : "text-[#2A1508] hover:bg-[#F3EAD0]"
                }`}
              >
                {tab.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-col gap-2 border-t border-[#2A1508]/10">
              {isAuthenticated ? (
                <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}>
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}>
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        ) : null}
      </header>

      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
    </div>
  );
}
