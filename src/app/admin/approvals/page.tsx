import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, RESOURCE_SELECT } from "@/lib/queries/resources";
import { ApprovalsClient } from "@/components/admin/approvals-client";
import type { Resource } from "@/types/database";

export const metadata = {
  title: "Pending Approvals — Admin",
};

export default async function AdminApprovalsPage() {
  const supabase = await createClient();
  const [profile, pendingRes] = await Promise.all([
    getCurrentProfile(supabase),
    supabase
      .from("resources")
      .select(RESOURCE_SELECT)
      .eq("approval_status", "pending")
      .order("created_at", { ascending: true }),
  ]);

  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Pending Student Submissions
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Preview submitted PDFs and approve verified materials for public
          access.
        </p>
      </div>

      <ApprovalsClient
        initialPending={(pendingRes.data as Resource[]) ?? []}
        reviewerId={profile.id}
      />
    </div>
  );
}
