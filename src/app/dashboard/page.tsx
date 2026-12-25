import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  ClipboardList,
  FileText,
  FlaskConical,
  Megaphone,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { RecentlyViewedSection } from "@/components/dashboard/recently-viewed";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getCurrentProfile,
  getUserBookmarkedIds,
} from "@/lib/queries/resources";
import type { Announcement } from "@/types/database";

export const metadata = {
  title: "Student Dashboard",
};

export default async function StudentDashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <EmptyState
        icon={Sparkles}
        title="Configure Supabase to unlock your dashboard"
        description="Once your Supabase credentials and schema are in place, your personalized student dashboard will load here."
      />
    );
  }

  const supabase = await createClient();
  const profile = await getCurrentProfile(supabase);

  if (!profile) {
    return null;
  }

  const deptId = profile.department_id;

  const notesQuery = supabase
    .from("resources")
    .select("id", { count: "exact", head: true })
    .eq("approval_status", "approved")
    .eq("resource_type", "notes");

  const qpQuery = supabase
    .from("resources")
    .select("id", { count: "exact", head: true })
    .eq("approval_status", "approved")
    .eq("resource_type", "question_paper");

  const iaQuery = supabase
    .from("resources")
    .select("id", { count: "exact", head: true })
    .eq("approval_status", "approved")
    .eq("resource_type", "internal_paper");

  if (deptId) {
    notesQuery.eq("department_id", deptId);
    qpQuery.eq("department_id", deptId);
    iaQuery.eq("department_id", deptId);
  }

  const [
    notesCountRes,
    qpCountRes,
    iaCountRes,
    bookmarkIds,
    announcementsRes,
  ] = await Promise.all([
    notesQuery,
    qpQuery,
    iaQuery,
    getUserBookmarkedIds(supabase, profile.id),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2),
  ]);

  const announcements = (announcementsRes.data as Announcement[]) ?? [];

  const stats = [
    {
      label: "Available Notes",
      shortLabel: "Notes",
      value: notesCountRes.count ?? 0,
      icon: BookOpen,
      href: "/resources?type=notes",
      accent: "bg-[#F5D328]/30 text-[#2A1508]",
    },
    {
      label: "Question Papers",
      shortLabel: "PYQs",
      value: qpCountRes.count ?? 0,
      icon: FileText,
      href: "/resources?type=question_paper",
      accent: "bg-[#4B1D6E]/10 text-[#4B1D6E]",
    },
    {
      label: "Internal Papers",
      shortLabel: "IA",
      value: iaCountRes.count ?? 0,
      icon: ClipboardList,
      href: "/resources?type=internal_paper",
      accent: "bg-[#F5D328]/20 text-[#2A1508]",
    },
    {
      label: "Saved Resources",
      shortLabel: "Saved",
      value: bookmarkIds.length,
      icon: Bookmark,
      href: "/dashboard/bookmarks",
      accent: "bg-[#4B1D6E] text-[#FBF5E0]",
    },
  ];

  const quickAccess = [
    {
      title: "Notes",
      description: "Module-wise lecture notes",
      href: "/resources?type=notes",
      icon: BookOpen,
    },
    {
      title: "PYQs",
      desktopTitle: "Previous Papers",
      description: "University exam archives",
      href: "/resources?type=question_paper",
      icon: FileText,
    },
    {
      title: "IA Papers",
      desktopTitle: "Internal Papers",
      description: "IA 1, IA 2 & IA 3 papers",
      href: "/resources?type=internal_paper",
      icon: ClipboardList,
    },
    {
      title: "Lab",
      desktopTitle: "Lab Resources",
      description: "Lab manuals & viva guides",
      href: "/resources?type=lab_resource",
      icon: FlaskConical,
    },
  ];

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Mobile Editorial Welcome (Stitch UI) */}
      <section className="md:hidden space-y-4">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#4B1D6E]">
            {profile.department?.code ?? "DEPT"} ·{" "}
            {profile.semester?.semester_number
              ? `SEMESTER ${profile.semester.semester_number}`
              : "SEMESTER —"}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
            Welcome back, {profile.full_name}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Link href="/resources">
            <Button className="w-full h-10 rounded-full gap-1.5 text-sm">
              Explore Library
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/subjects">
            <Button
              variant="outline"
              className="w-full h-10 rounded-full bg-[#FFFDF7] text-sm"
            >
              Browse Subjects
            </Button>
          </Link>
        </div>
      </section>

      {/* Desktop Welcome Header (Untouched) */}
      <section className="hidden md:block bento-card p-7 glass-surface">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">
                {profile.department?.name ?? "Department not set"}
              </Badge>
              {profile.semester?.semester_number ? (
                <Badge variant="default">
                  Semester {profile.semester.semester_number}
                </Badge>
              ) : null}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#2A1508]">
              Welcome back, {profile.full_name}
            </h1>
            <p className="text-sm text-[#6B5647]">
              Everything academic for your semester, organized in one place.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link href="/subjects">
              <Button variant="outline" size="sm">
                Browse Subjects
              </Button>
            </Link>
            <Link href="/resources">
              <Button size="sm" className="gap-1.5">
                Explore Library
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Announcements (if any) */}
      {announcements.length > 0 ? (
        <section className="grid gap-3 sm:grid-cols-2">
          {announcements.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 rounded-2xl border border-[#4B1D6E]/15 bg-[#4B1D6E]/6 p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4B1D6E] text-[#F5D328]">
                <Megaphone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#2A1508]">{item.title}</p>
                <p className="mt-0.5 text-xs text-[#6B5647] line-clamp-2">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {/* Mobile Compact 4-Metric Strip (Stitch UI) */}
      <section
        aria-label="Library overview"
        className="grid grid-cols-4 md:hidden rounded-2xl border border-[#2A1508]/12 bg-[#FFFDF7] p-3"
      >
        {stats.map((stat, idx) => (
          <Link
            key={stat.label}
            href={stat.href}
            className={`flex flex-col items-center gap-0.5 ${
              idx > 0 ? "border-l border-[#2A1508]/10" : ""
            }`}
          >
            <span
              className={`text-lg font-extrabold tabular-nums ${
                idx === 0 ? "text-[#4B1D6E]" : "text-[#2A1508]"
              }`}
            >
              {stat.value}
            </span>
            <span className="text-[11px] font-semibold text-[#6B5647]">
              {stat.shortLabel}
            </span>
          </Link>
        ))}
      </section>

      {/* Desktop Bento Statistics Cards (Untouched) */}
      <section className="hidden md:grid grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="bento-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B5647]">
                  {stat.label}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#2A1508]">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </section>

      {/* Quick Access & Continue Reading */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <h2 className="text-base font-bold text-[#2A1508]">Quick Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-3.5">
            {quickAccess.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="bento-card p-3.5 md:p-4 group flex items-center gap-3 md:block"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5D328]/25 text-[#4B1D6E] group-hover:bg-[#F5D328] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="md:mt-3 text-sm font-bold text-[#2A1508]">
                    <span className="md:hidden">{item.title}</span>
                    <span className="hidden md:inline">
                      {item.desktopTitle ?? item.title}
                    </span>
                  </p>
                  <p className="hidden md:block mt-0.5 text-xs text-[#6B5647]">
                    {item.description}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-base font-bold text-[#2A1508]">Continue Reading</h2>
          <RecentlyViewedSection />
        </div>
      </section>
    </div>
  );
}
