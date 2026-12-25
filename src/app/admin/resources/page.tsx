import { createClient } from "@/lib/supabase/server";
import { RESOURCE_SELECT } from "@/lib/queries/resources";
import { ManageResourcesClient } from "@/components/admin/manage-resources-client";
import type { Resource } from "@/types/database";

export const metadata = {
  title: "Manage Resources — Admin",
};

export default async function AdminResourcesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("resources")
    .select(RESOURCE_SELECT)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Manage Resources
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Edit resource metadata, preview files, or remove outdated uploads.
        </p>
      </div>

      <ManageResourcesClient
        initialResources={(data as Resource[]) ?? []}
      />
    </div>
  );
}
