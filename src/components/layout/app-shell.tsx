"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  FolderTree,
  Home,
  Info,
  LayoutDashboard,
  LogIn,
  Menu,
  UserPlus,
  X,
} from "lucide-react";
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

const MOBILE_NAV_LINKS = [
  { id: "/", label: "Home", icon: Home },
  { id: "/resources", label: "Resource Library", icon: Compass },
  { id: "/subjects", label: "Subjects & Modules", icon: FolderTree },
  { id: "/#about", label: "About", icon: Info },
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
      </header>

      {/* Mobile Slide-Over Navigation Drawer (Stitch UI) */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-[100] flex md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#1E1A20]/45 backdrop-blur-[2px]"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Primary navigation"
              className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between border-r border-[#2A1508]/12 bg-[#FBF5E0] p-4 overflow-y-auto shadow-2xl"
            >
              <div className="space-y-5">
                {/* Drawer Brand Header */}
                <div className="flex items-center justify-between border-b border-[#2A1508]/10 pb-3">
                  <AcademiaLogo size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A1508]/12 bg-[#FFFDF7] text-[#2A1508] hover:bg-[#F3EAD0] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Navigation Links */}
                <nav aria-label="Main menu" className="flex flex-col gap-1">
                  {MOBILE_NAV_LINKS.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <Link
                        key={item.id}
                        href={item.id}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold transition-colors ${
                          active
                            ? "bg-[#4B1D6E] text-[#FBF5E0] shadow-xs"
                            : "text-[#2A1508] hover:bg-[#F3EAD0]/80"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 shrink-0 ${
                            active ? "text-[#FBF5E0]" : "text-[#6B5647]"
                          }`}
                        />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}

                  {isAuthenticated ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-semibold text-[#2A1508] hover:bg-[#F3EAD0]/80 transition-colors"
                    >
                      <LayoutDashboard className="h-5 w-5 shrink-0 text-[#4B1D6E]" />
                      <span>Student Dashboard</span>
                    </Link>
                  ) : null}
                </nav>
              </div>

              {/* Drawer Footer */}
              <div className="space-y-3 border-t border-[#2A1508]/10 pt-4">
                {!isAuthenticated ? (
                  <div className="flex flex-col gap-2">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <Button
                        variant="outline"
                        className="w-full h-10 rounded-full bg-[#FFFDF7] gap-2"
                      >
                        <LogIn className="h-4 w-4" />
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setMobileOpen(false)}>
                      <Button
                        variant="secondary"
                        className="w-full h-10 rounded-full gap-2"
                      >
                        <UserPlus className="h-4 w-4" />
                        Get Started
                      </Button>
                    </Link>
                  </div>
                ) : null}
                <p className="px-2 text-xs text-[#6B5647]">
                  academics@academia-campus.edu
                </p>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      <div className="flex-1 flex flex-col">{children}</div>
      <Footer />
    </div>
  );
}
