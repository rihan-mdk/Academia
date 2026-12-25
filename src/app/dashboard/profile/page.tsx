import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";
import { ProfileForm } from "@/components/dashboard/profile-form";
import type { Department, Semester } from "@/types/database";

export const metadata = {
  title: "My Profile",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const [profile, deptRes, semRes] = await Promise.all([
    getCurrentProfile(supabase),
    supabase.from("departments").select("*").order("code"),
    supabase.from("semesters").select("*").order("semester_number"),
  ]);

  if (!profile) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Keep your department and semester up to date for personalized resource
          recommendations.
        </p>
      </div>

      <ProfileForm
        profile={profile}
        departments={(deptRes.data as Department[]) ?? []}
        semesters={(semRes.data as Semester[]) ?? []}
      />
    </div>
  );
}
