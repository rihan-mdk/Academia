import { createClient } from "@/lib/supabase/server";
import { SubjectsClient } from "@/components/admin/subjects-client";
import type { Department, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Subjects — Admin",
};

export default async function AdminSubjectsPage() {
  const supabase = await createClient();
  const [subRes, deptRes, semRes] = await Promise.all([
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
    supabase.from("departments").select("*").order("code"),
    supabase.from("semesters").select("*").order("semester_number"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Subjects
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Create subjects and map them to departments and semesters.
        </p>
      </div>

      <SubjectsClient
        initialSubjects={(subRes.data as Subject[]) ?? []}
        departments={(deptRes.data as Department[]) ?? []}
        semesters={(semRes.data as Semester[]) ?? []}
      />
    </div>
  );
}
