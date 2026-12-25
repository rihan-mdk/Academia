import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile, Resource } from "@/types/database";

export const RESOURCE_SELECT = `
  *,
  department:departments(id, name, code),
  semester:semesters(id, semester_number),
  subject:subjects(id, name, subject_code, department_id, semester_id),
  module:modules(id, module_number, module_name)
`;

export async function getCurrentProfile(
  supabase: SupabaseClient
): Promise<Profile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      *,
      department:departments(id, name, code),
      semester:semesters(id, semester_number)
    `
    )
    .eq("id", user.id)
    .maybeSingle();

  if (data) {
    return data as Profile;
  }

  if (error) {
    const { data: plainProfile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();

    if (plainProfile) {
      return plainProfile as Profile;
    }
  }

  // Fallback if user exists in auth.users but profile row hasn't been created yet
  return {
    id: user.id,
    full_name:
      (user.user_metadata?.full_name as string) ||
      user.email?.split("@")[0] ||
      "Student",
    email: user.email ?? "",
    department_id: (user.user_metadata?.department_id as string) ?? null,
    semester_id: (user.user_metadata?.semester_id as string) ?? null,
    role: "student",
    created_at: user.created_at,
    department: null,
    semester: null,
  };
}

export async function getUserBookmarkedIds(
  supabase: SupabaseClient,
  userId?: string | null
): Promise<string[]> {
  if (!userId) return [];
  const { data } = await supabase
    .from("bookmarks")
    .select("resource_id")
    .eq("user_id", userId);
  return (data ?? []).map((b) => b.resource_id);
}

export async function getApprovedResources(
  supabase: SupabaseClient,
  limit = 50,
  departmentId?: string | null
): Promise<Resource[]> {
  let query = supabase
    .from("resources")
    .select(RESOURCE_SELECT)
    .eq("approval_status", "approved");

  if (departmentId) {
    query = query.eq("department_id", departmentId);
  }

  const { data } = await query
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data as Resource[]) ?? [];
}
