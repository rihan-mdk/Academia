import { AppShell } from "@/components/layout/app-shell";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { SubjectsBrowserClient } from "@/components/subjects/subjects-browser-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Department, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Subjects & Modules",
};

export default async function SubjectsPage() {
  const configured = isSupabaseConfigured();

  let isAuthenticated = false;
  let departments: Department[] = [];
  let semesters: Semester[] = [];
  let subjects: Subject[] = [];

  if (configured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isAuthenticated = Boolean(user);

    const [deptRes, semRes, subRes] = await Promise.all([
      supabase.from("departments").select("*").order("code"),
      supabase.from("semesters").select("*").order("semester_number"),
      supabase
        .from("subjects")
        .select(
          `
          *,
          department:departments(id, name, code),
          semester:semesters(id, semester_number)
        `
        )
        .order("subject_code"),
    ]);

    departments = (deptRes.data as Department[]) ?? [];
    semesters = (semRes.data as Semester[]) ?? [];
    subjects = (subRes.data as Subject[]) ?? [];
  }

  return (
    <AppShell isAuthenticated={isAuthenticated}>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#2A1508]">
            Subjects &amp; Modules
          </h1>
          <p className="text-sm text-[#6B5647]">
            Navigate by department and semester to access module-wise notes,
            previous papers, internal assessments, and lab manuals.
          </p>
        </div>

        {!configured ? (
          <SupabaseSetupBanner />
        ) : (
          <SubjectsBrowserClient
            departments={departments}
            semesters={semesters}
            subjects={subjects}
          />
        )}
      </main>
    </AppShell>
  );
}
