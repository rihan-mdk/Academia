"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  ClipboardList,
  Compass,
  FileText,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UploadCloud,
  User,
} from "lucide-react";
import {
  Sidebar,
  SidebarBody,
  SidebarLink,
  useSidebar,
  type SidebarLinkItem,
} from "@/components/ui/sidebar";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

function DashboardBrand() {
  const { open } = useSidebar();
  return (
    <Link
      href="/dashboard"
      className="flex items-center justify-center md:justify-start px-0.5 py-1 focus:outline-none"
    >
      <Image
        src="/academia-logo.png"
        alt="Academia"
        width={120}
        height={78}
        priority
        unoptimized
        className={
          open
            ? "h-11 w-auto object-contain transition-all duration-200"
            : "h-8 w-auto object-contain transition-all duration-200"
        }
      />
    </Link>
  );
}

export function DashboardSidebar({ profile }: { profile: Profile | null }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const currentType = searchParams.get("type");

  const navItems: SidebarLinkItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="h-5 w-5 shrink-0" />,
      active: pathname === "/dashboard",
    },
    {
      label: "Explore Resources",
      href: "/resources",
      icon: <Compass className="h-5 w-5 shrink-0" />,
      active: pathname === "/resources" && !currentType,
    },
    {
      label: "Notes",
      href: "/resources?type=notes",
      icon: <BookOpen className="h-5 w-5 shrink-0" />,
      active: pathname === "/resources" && currentType === "notes",
    },
    {
      label: "Question Papers",
      href: "/resources?type=question_paper",
      icon: <FileText className="h-5 w-5 shrink-0" />,
      active: pathname === "/resources" && currentType === "question_paper",
    },
    {
      label: "Internal Papers",
      href: "/resources?type=internal_paper",
      icon: <ClipboardList className="h-5 w-5 shrink-0" />,
      active: pathname === "/resources" && currentType === "internal_paper",
    },
    {
      label: "Lab Resources",
      href: "/resources?type=lab_resource",
      icon: <FlaskConical className="h-5 w-5 shrink-0" />,
      active: pathname === "/resources" && currentType === "lab_resource",
    },
    {
      label: "Bookmarks",
      href: "/dashboard/bookmarks",
      icon: <Bookmark className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/dashboard/bookmarks"),
    },
    {
      label: "Contribute",
      href: "/dashboard/submit",
      icon: <UploadCloud className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/dashboard/submit"),
    },
    {
      label: "My Profile",
      href: "/dashboard/profile",
      icon: <User className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/dashboard/profile"),
    },
  ];

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Sidebar open={open} setOpen={setOpen}>
      <SidebarBody className="justify-between gap-4">
        <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <DashboardBrand />

          <div className="mt-5 flex flex-col gap-0.5">
            {navItems.map((link) => (
              <SidebarLink key={link.href} link={link} className="py-2" />
            ))}

            {profile?.role === "admin" ? (
              <SidebarLink
                link={{
                  label: "Admin Portal",
                  href: "/admin",
                  icon: <ShieldCheck className="h-5 w-5 shrink-0 text-[#4B1D6E]" />,
                }}
                className="mt-2 border border-[#4B1D6E]/20 bg-[#4B1D6E]/8 text-[#4B1D6E]"
              />
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-[#2A1508]/10 pt-3">
          {profile ? (
            <SidebarLink
              link={{
                label: profile.full_name,
                href: "/dashboard/profile",
                icon: (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4B1D6E] text-xs font-bold text-[#F5D328]">
                    {profile.full_name.charAt(0).toUpperCase()}
                  </div>
                ),
              }}
            />
          ) : null}
          <SidebarLink
            link={{
              label: "Logout",
              href: "#logout",
              icon: <LogOut className="h-5 w-5 shrink-0 text-[#B42318]" />,
              onClick: handleLogout,
            }}
            className="text-[#B42318] hover:bg-[#B42318]/10 hover:text-[#B42318]"
          />
        </div>
      </SidebarBody>
    </Sidebar>
  );
}
