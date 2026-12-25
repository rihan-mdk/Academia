"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Building2,
  CalendarRange,
  CheckSquare,
  Files,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  UploadCloud,
  Users,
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

function AdminBrand() {
  const { open } = useSidebar();
  return (
    <Link
      href="/admin"
      className="flex items-center justify-center md:justify-start gap-2 px-0.5 py-1 focus:outline-none"
    >
      <Image
        src="/academia-logo.png"
        alt="Academia"
        width={110}
        height={70}
        priority
        unoptimized
        className={
          open
            ? "h-10 w-auto object-contain transition-all duration-200"
            : "h-8 w-auto object-contain transition-all duration-200"
        }
      />
      {open ? (
        <span className="rounded-md bg-[#4B1D6E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5D328]">
          Admin
        </span>
      ) : null}
    </Link>
  );
}

export function AdminSidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const adminLinks: SidebarLinkItem[] = [
    {
      label: "Overview",
      href: "/admin",
      icon: <LayoutDashboard className="h-5 w-5 shrink-0" />,
      active: pathname === "/admin",
    },
    {
      label: "Upload Resources",
      href: "/admin/upload",
      icon: <UploadCloud className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/upload"),
    },
    {
      label: "Manage Resources",
      href: "/admin/resources",
      icon: <Files className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/resources"),
    },
    {
      label: "Pending Approvals",
      href: "/admin/approvals",
      icon: <CheckSquare className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/approvals"),
    },
    {
      label: "Departments",
      href: "/admin/departments",
      icon: <Building2 className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/departments"),
    },
    {
      label: "Semesters",
      href: "/admin/semesters",
      icon: <CalendarRange className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/semesters"),
    },
    {
      label: "Subjects",
      href: "/admin/subjects",
      icon: <BookOpen className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/subjects"),
    },
    {
      label: "Modules",
      href: "/admin/modules",
      icon: <Layers className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/modules"),
    },
    {
      label: "Users",
      href: "/admin/users",
      icon: <Users className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/users"),
    },
    {
      label: "Announcements",
      href: "/admin/announcements",
      icon: <Megaphone className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/announcements"),
    },
    {
      label: "Settings",
      href: "/admin/settings",
      icon: <Settings className="h-5 w-5 shrink-0" />,
      active: pathname.startsWith("/admin/settings"),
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
          <AdminBrand />
          <div className="mt-4 flex flex-col gap-0.5">
            {adminLinks.map((link) => (
              <SidebarLink key={link.href} link={link} className="py-2" />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1 border-t border-[#2A1508]/10 pt-3">
          <SidebarLink
            link={{
              label: "Student Dashboard",
              href: "/dashboard",
              icon: <ArrowLeft className="h-5 w-5 shrink-0 text-[#4B1D6E]" />,
            }}
            className="text-[#4B1D6E]"
          />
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
