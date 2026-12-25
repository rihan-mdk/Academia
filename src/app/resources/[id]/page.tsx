import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { ResourceDetailView } from "@/components/resources/resource-detail-view";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { RESOURCE_SELECT } from "@/lib/queries/resources";
import type { Resource } from "@/types/database";

export default async function ResourceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isSupabaseConfigured()) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: resourceData } = await supabase
    .from("resources")
    .select(RESOURCE_SELECT)
    .eq("id", id)
    .single();

  if (!resourceData) {
    notFound();
  }

  const resource = resourceData as Resource;

  const [signedRes, bookmarkRes] = await Promise.all([
    supabase.storage
      .from("academic-resources")
      .createSignedUrl(resource.file_path, 3600),
    user
      ? supabase
          .from("bookmarks")
          .select("id")
          .eq("user_id", user.id)
          .eq("resource_id", resource.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  return (
    <AppShell isAuthenticated={Boolean(user)}>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <ResourceDetailView
          resource={resource}
          signedUrl={signedRes.data?.signedUrl ?? null}
          initialBookmarked={Boolean(bookmarkRes.data)}
          userId={user?.id ?? null}
        />
      </main>
    </AppShell>
  );
}
