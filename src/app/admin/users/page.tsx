import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";
import { UsersClient } from "@/components/admin/users-client";
import type { Profile } from "@/types/database";

export const metadata = {
  title: "Users — Admin",
};

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const [profile, usersRes] = await Promise.all([
    getCurrentProfile(supabase),
    supabase
      .from("profiles")
      .select(
        `
        *,
        department:departments(id, name, code),
        semester:semesters(id, semester_number)
      `
      )
      .order("created_at", { ascending: false }),
  ]);

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Users &amp; Roles
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          View registered students and manage administrator access.
        </p>
      </div>

      <UsersClient
        initialUsers={(usersRes.data as Profile[]) ?? []}
        currentUserId={profile.id}
      />
    </div>
  );
}
