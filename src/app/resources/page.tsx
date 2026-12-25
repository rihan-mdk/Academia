import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { ResourceLibraryClient } from "@/components/resources/resource-library-client";
import { DepartmentSelectorGate } from "@/components/resources/department-selector-gate";
import { DepartmentBar } from "@/components/resources/department-bar";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getApprovedResources,
  getCurrentProfile,
  getUserBookmarkedIds,
} from "@/lib/queries/resources";
import type { Department, Module, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Academic Resource Library",
};

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ dept?: string }>;
}) {
  const { dept } = await searchParams;
  const configured = isSupabaseConfigured();

  let isAuthenticated = false;
  let userId: string | null = null;
  let profileDeptId: string | null = null;
  let resources: Awaited<ReturnType<typeof getApprovedResources>> = [];
  let departments: Department[] = [];
  let semesters: Semester[] = [];
  let subjects: Subject[] = [];
  let modules: Module[] = [];
  let bookmarkedIds: string[] = [];

  if (configured) {
    const supabase = await createClient();
    const [profile, deptRes] = await Promise.all([
      getCurrentProfile(supabase),
      supabase.from("departments").select("*").order("code"),
    ]);

    isAuthenticated = Boolean(profile);
    userId = profile?.id ?? null;
    profileDeptId = profile?.department_id ?? null;
    departments = (deptRes.data as Department[]) ?? [];

    const activeDepartmentId = dept || profileDeptId || null;

    if (activeDepartmentId) {
      const [resList, semRes, subRes, modRes, bmIds] = await Promise.all([
        getApprovedResources(supabase, 200, activeDepartmentId),
        supabase.from("semesters").select("*").order("semester_number"),
        supabase
          .from("subjects")
          .select("*")
          .eq("department_id", activeDepartmentId)
          .order("name"),
        supabase.from("modules").select("*").order("module_number"),
        getUserBookmarkedIds(supabase, userId),
      ]);

      resources = resList;
      semesters = (semRes.data as Semester[]) ?? [];
      subjects = (subRes.data as Subject[]) ?? [];
      modules = (modRes.data as Module[]) ?? [];
      bookmarkedIds = bmIds;
    }
  }

  const activeDepartmentId = dept || profileDeptId || null;
  const activeDepartment = departments.find((d) => d.id === activeDepartmentId) ?? null;

  return (
    <AppShell isAuthenticated={isAuthenticated}>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:py-8 sm:px-6 lg:px-8 space-y-5 md:space-y-6">
        <div className="flex items-center justify-between gap-3 md:block md:space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#2A1508]">
            <span className="md:hidden">Resource Library</span>
            <span className="hidden md:inline">Academic Resource Library</span>
          </h1>
          <p className="hidden md:block text-sm text-[#6B5647]">
            Discover verified notes, previous university question papers, IA
            papers, question banks, and lab manuals for your department.
          </p>
          {activeDepartment ? (
            <span className="md:hidden font-mono text-xs font-semibold text-[#6B5647] tabular-nums shrink-0">
              {resources.length} {resources.length === 1 ? "resource" : "resources"}
            </span>
          ) : null}
        </div>

        {!configured ? (
          <SupabaseSetupBanner />
        ) : !activeDepartment ? (
          <DepartmentSelectorGate
            departments={departments}
            basePath="/resources"
            userId={userId}
            saveToProfile={isAuthenticated && !profileDeptId}
          />
        ) : (
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-[#FFFDF7]" />
            }
          >
            <DepartmentBar
              departments={departments}
              activeDepartment={activeDepartment}
              basePath="/resources"
            />
            <ResourceLibraryClient
              resources={resources}
              semesters={semesters}
              subjects={subjects}
              modules={modules}
              bookmarkedIds={bookmarkedIds}
              userId={userId}
            />
          </Suspense>
        )}
      </main>
    </AppShell>
  );
}
