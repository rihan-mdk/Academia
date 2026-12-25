"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AcademiaLogo } from "@/components/brand/logo";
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
    <AcademiaLogo
      href="/dashboard"
      size="md"
      iconOnly={!open}
      className="px-0.5 py-1 justify-center md:justify-start"
    />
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
          <div className="pb-3 border-b border-[#2A1508]/10 md:border-b-0 md:pb-0">
            <DashboardBrand />
          </div>

          {profile ? (
            <div className="mt-4 flex md:hidden items-center gap-3 rounded-xl border border-[#2A1508]/10 bg-[#FFFDF7] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4B1D6E] text-xs font-bold text-[#FBF5E0]">
                {profile.full_name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#2A1508]">
                  {profile.full_name}
                </p>
                <p className="truncate font-mono text-[11px] font-semibold text-[#6B5647]">
                  {profile.department?.code ?? "DEPT"} ·{" "}
                  {profile.semester?.semester_number
                    ? `Semester ${profile.semester.semester_number}`
                    : "Sem —"}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 md:mt-5 flex flex-col gap-0.5">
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
          <p className="md:hidden px-3 pt-1 text-xs text-[#6B5647]">
            academics@academia-campus.edu
          </p>
        </div>
      </SidebarBody>
    </Sidebar>
  );
}
