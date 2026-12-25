import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Department, Semester } from "@/types/database";

export const metadata = {
  title: "Student Registration",
};

export default async function RegisterPage() {
  const configured = isSupabaseConfigured();
  let departments: Department[] = [];
  let semesters: Semester[] = [];

  if (configured) {
    try {
      const supabase = await createClient();
      const [deptRes, semRes] = await Promise.all([
        supabase.from("departments").select("*").order("code"),
        supabase.from("semesters").select("*").order("semester_number"),
      ]);
      departments = deptRes.data ?? [];
      semesters = semRes.data ?? [];
    } catch {
      // Handled gracefully
    }
  }

  return (
    <AuthShell
      title="Create your student account"
      subtitle="Personalize Academia with your department and semester."
    >
      <div className="space-y-4">
        {!configured ? <SupabaseSetupBanner /> : null}
        <RegisterForm
          configured={configured}
          departments={departments}
          semesters={semesters}
        />
      </div>
    </AuthShell>
  );
}
