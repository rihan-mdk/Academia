import { createClient } from "@/lib/supabase/server";
import { ModulesClient } from "@/components/admin/modules-client";
import type { Module, Subject } from "@/types/database";

export const metadata = {
  title: "Modules — Admin",
};

export default async function AdminModulesPage() {
  const supabase = await createClient();
  const [modRes, subRes] = await Promise.all([
    supabase
      .from("modules")
      .select(
        `
        *,
        subject:subjects(id, name, subject_code)
      `
      )
      .order("module_number"),
    supabase.from("subjects").select("*").order("subject_code"),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Modules
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Organize subjects into syllabus modules.
        </p>
      </div>

      <ModulesClient
        initialModules={(modRes.data as Module[]) ?? []}
        subjects={(subRes.data as Subject[]) ?? []}
      />
    </div>
  );
}
