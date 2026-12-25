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
import { ResourceCard } from "@/components/resources/resource-card";
import { RecentlyViewedSection } from "@/components/dashboard/recently-viewed";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getCurrentProfile,
  getUserBookmarkedIds,
  RESOURCE_SELECT,
} from "@/lib/queries/resources";
import type { Announcement, Resource } from "@/types/database";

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

  const recentQuery = supabase
    .from("resources")
    .select(RESOURCE_SELECT)
    .eq("approval_status", "approved")
    .order("created_at", { ascending: false })
    .limit(4);

  if (deptId) {
    notesQuery.eq("department_id", deptId);
    qpQuery.eq("department_id", deptId);
    iaQuery.eq("department_id", deptId);
    recentQuery.eq("department_id", deptId);
  }

  const [
    notesCountRes,
    qpCountRes,
    iaCountRes,
    bookmarkIds,
    recentRes,
    recommendedRes,
    announcementsRes,
  ] = await Promise.all([
    notesQuery,
    qpQuery,
    iaQuery,
    getUserBookmarkedIds(supabase, profile.id),
    recentQuery,
    profile.department_id && profile.semester_id
      ? supabase
          .from("resources")
          .select(RESOURCE_SELECT)
          .eq("approval_status", "approved")
          .eq("department_id", profile.department_id)
          .eq("semester_id", profile.semester_id)
          .order("created_at", { ascending: false })
          .limit(4)
      : Promise.resolve({ data: [] as Resource[] }),
    supabase
      .from("announcements")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2),
  ]);

  const recentResources = (recentRes.data as Resource[]) ?? [];
  const recommendedResources = (recommendedRes.data as Resource[]) ?? [];
  const announcements = (announcementsRes.data as Announcement[]) ?? [];
  const bookmarkSet = new Set(bookmarkIds);

  const stats = [
    {
      label: "Available Notes",
      value: notesCountRes.count ?? 0,
      icon: BookOpen,
      href: "/resources?type=notes",
      accent: "bg-[#F5D328]/30 text-[#2A1508]",
    },
    {
      label: "Question Papers",
      value: qpCountRes.count ?? 0,
      icon: FileText,
      href: "/resources?type=question_paper",
      accent: "bg-[#4B1D6E]/10 text-[#4B1D6E]",
    },
    {
      label: "Internal Papers",
      value: iaCountRes.count ?? 0,
      icon: ClipboardList,
      href: "/resources?type=internal_paper",
      accent: "bg-[#F5D328]/20 text-[#2A1508]",
    },
    {
      label: "Saved Resources",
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
      title: "Previous Papers",
      description: "University exam archives",
      href: "/resources?type=question_paper",
      icon: FileText,
    },
    {
      title: "Internal Papers",
      description: "IA 1, IA 2 & IA 3 papers",
      href: "/resources?type=internal_paper",
      icon: ClipboardList,
    },
    {
      title: "Lab Resources",
      description: "Lab manuals & viva guides",
      href: "/resources?type=lab_resource",
      icon: FlaskConical,
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Welcome Header */}
      <section className="bento-card p-6 sm:p-7 glass-surface">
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
            <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508] sm:text-3xl">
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

      {/* 2. Bento Statistics Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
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

      {/* 3. Quick Access & Recently Viewed */}
      <section className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="text-base font-bold text-[#2A1508]">Quick Access</h2>
          <div className="grid grid-cols-2 gap-3.5">
            {quickAccess.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="bento-card p-4 group"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5D328]/25 text-[#4B1D6E] group-hover:bg-[#F5D328] transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[#2A1508]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B5647]">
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

      {/* 4. Recommended for Department & Semester */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#2A1508]">
              Recommended for Your Semester
            </h2>
            <p className="text-xs text-[#6B5647]">
              Curated for {profile.department?.code ?? "your department"}{" "}
              {profile.semester?.semester_number
                ? `· Semester ${profile.semester.semester_number}`
                : ""}
            </p>
          </div>
          <Link
            href="/resources"
            className="text-xs font-semibold text-[#4B1D6E] hover:underline"
          >
            View all →
          </Link>
        </div>

        {recommendedResources.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recommendedResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                userId={profile.id}
                isBookmarked={bookmarkSet.has(resource.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No semester-specific resources yet"
            description="Resources uploaded for your department and semester will automatically appear here."
            action={
              <Link href="/resources">
                <Button variant="outline" size="sm">
                  Browse All Resources
                </Button>
              </Link>
            }
          />
        )}
      </section>

      {/* 5. Recently Added Resources */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#2A1508]">
            Recently Added Resources
          </h2>
          <Link
            href="/resources"
            className="text-xs font-semibold text-[#4B1D6E] hover:underline"
          >
            Explore all →
          </Link>
        </div>

        {recentResources.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {recentResources.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                userId={profile.id}
                isBookmarked={bookmarkSet.has(resource.id)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FileText}
            title="Library is ready for uploads"
            description="Approved notes, question papers, and lab manuals will show up here once uploaded."
          />
        )}
      </section>
    </div>
  );
}
