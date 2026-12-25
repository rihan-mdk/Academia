import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";
import { ResourceUploadForm } from "@/components/resources/resource-upload-form";
import type { Department, Module, Semester, Subject } from "@/types/database";

export const metadata = {
  title: "Upload Resources — Admin",
};

export default async function AdminUploadPage() {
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
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Upload Official Resource
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Resources uploaded here are immediately marked as approved and
          verified.
        </p>
      </div>

      <ResourceUploadForm
        mode="admin"
        userId={profile.id}
        departments={(deptRes.data as Department[]) ?? []}
        semesters={(semRes.data as Semester[]) ?? []}
        subjects={(subRes.data as Subject[]) ?? []}
        modules={(modRes.data as Module[]) ?? []}
      />
    </div>
  );
}
