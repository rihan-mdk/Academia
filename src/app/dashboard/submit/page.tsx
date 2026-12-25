import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";
import { ResourceUploadForm } from "@/components/resources/resource-upload-form";
import type { Department, Module, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Contribute Resource",
};

export default async function StudentSubmitPage() {
  const supabase = await createClient();
  const [profile, deptRes, semRes, subRes, modRes] = await Promise.all([
    getCurrentProfile(supabase),
    supabase.from("departments").select("*").order("code"),
    supabase.from("semesters").select("*").order("semester_number"),
    supabase.from("subjects").select("*").order("name"),
    supabase.from("modules").select("*").order("module_number"),
  ]);

  if (!profile) return null;

  return (
    <div className="max-w-2xl space-y-5 md:space-y-6">
      <div className="space-y-1">
        <p className="md:hidden font-mono text-xs font-semibold uppercase tracking-wider text-[#4B1D6E]">
          CONTRIBUTE
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Contribute Resource
        </h1>
        <p className="text-sm text-[#6B5647]">
          Share verified notes, past papers, or lab manuals with your peers.
        </p>
      </div>

      <ResourceUploadForm
        mode="student"
        userId={profile.id}
        defaultDepartmentId={profile.department_id ?? ""}
        defaultSemesterId={profile.semester_id ?? ""}
        departments={(deptRes.data as Department[]) ?? []}
        semesters={(semRes.data as Semester[]) ?? []}
        subjects={(subRes.data as Subject[]) ?? []}
        modules={(modRes.data as Module[]) ?? []}
      />
    </div>
  );
}
