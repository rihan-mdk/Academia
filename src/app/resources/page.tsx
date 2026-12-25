import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { ResourceLibraryClient } from "@/components/resources/resource-library-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getApprovedResources,
  getUserBookmarkedIds,
} from "@/lib/queries/resources";
import type { Department, Module, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Academic Resource Library",
};

export default async function ResourcesPage() {
  const configured = isSupabaseConfigured();

  let isAuthenticated = false;
  let userId: string | null = null;
  let resources: Awaited<ReturnType<typeof getApprovedResources>> = [];
  let departments: Department[] = [];
  let semesters: Semester[] = [];
  let subjects: Subject[] = [];
  let modules: Module[] = [];
  let bookmarkedIds: string[] = [];

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);
    userId = user?.id ?? null;

    const [resList, deptRes, semRes, subRes, modRes, bmIds] = await Promise.all([
      getApprovedResources(supabase, 200),
      supabase.from("departments").select("*").order("code"),
      supabase.from("semesters").select("*").order("semester_number"),
      supabase.from("subjects").select("*").order("name"),
      supabase.from("modules").select("*").order("module_number"),
      getUserBookmarkedIds(supabase, userId),
    ]);

    resources = resList;
    departments = (deptRes.data as Department[]) ?? [];
    semesters = (semRes.data as Semester[]) ?? [];
    subjects = (subRes.data as Subject[]) ?? [];
    modules = (modRes.data as Module[]) ?? [];
    bookmarkedIds = bmIds;
  }

  return (
    <AppShell isAuthenticated={isAuthenticated}>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#2A1508]">
            Academic Resource Library
          </h1>
          <p className="text-sm text-[#6B5647]">
            Discover verified notes, previous university question papers, IA
            papers, question banks, and lab manuals.
          </p>
        </div>

        {!configured ? (
          <SupabaseSetupBanner />
        ) : (
          <Suspense
            fallback={
              <div className="h-64 animate-pulse rounded-2xl bg-[#FFFDF7]" />
            }
          >
            <ResourceLibraryClient
              resources={resources}
              departments={departments}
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
