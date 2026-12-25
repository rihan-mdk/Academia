import { createClient } from "@/lib/supabase/server";
import { SemestersClient } from "@/components/admin/semesters-client";
import type { Semester } from "@/types/database";

export const metadata = {
  title: "Semesters — Admin",
};

export default async function AdminSemestersPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("semesters")
    .select("*")
    .order("semester_number");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Semesters
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Configure available academic semesters.
        </p>
      </div>

      <SemestersClient initialSemesters={(data as Semester[]) ?? []} />
    </div>
  );
}
