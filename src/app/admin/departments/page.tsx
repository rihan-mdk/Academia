import { createClient } from "@/lib/supabase/server";
import { DepartmentsClient } from "@/components/admin/departments-client";
import type { Department } from "@/types/database";

export const metadata = {
  title: "Departments — Admin",
};

export default async function AdminDepartmentsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("departments").select("*").order("code");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Departments
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Manage college departments and department codes.
        </p>
      </div>

      <DepartmentsClient
        initialDepartments={(data as Department[]) ?? []}
      />
    </div>
  );
}
