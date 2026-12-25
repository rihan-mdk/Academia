import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookmarksListClient } from "@/components/dashboard/bookmarks-list-client";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile, RESOURCE_SELECT } from "@/lib/queries/resources";
import type { Resource } from "@/types/database";

export const metadata = {
  title: "Bookmarks",
};

export default async function BookmarksPage() {
  const supabase = await createClient();
  const profile = await getCurrentProfile(supabase);
  if (!profile) return null;

  const { data } = await supabase
    .from("bookmarks")
    .select(
      `
      id,
      resource_id,
      created_at,
      resource:resources(${RESOURCE_SELECT})
    `
    )
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  const resources = (data ?? [])
    .map((b) => b.resource as unknown as Resource | null)
    .filter((r): r is Resource => Boolean(r));

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="flex items-center justify-between gap-3 md:block">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Saved Resources
        </h1>
        <span className="md:hidden font-mono text-xs font-semibold text-[#6B5647] tabular-nums">
          {resources.length} saved
        </span>
        <p className="hidden md:block mt-1 text-sm text-[#6B5647]">
          Quick access to the notes, question papers, and lab manuals you
          bookmarked.
        </p>
      </div>

      {resources.length > 0 ? (
        <BookmarksListClient initialResources={resources} userId={profile.id} />
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No bookmarks yet"
          description="Bookmark any note, question paper, or lab manual in the library to keep it handy here."
          action={
            <Link href="/resources">
              <Button size="sm">Explore Resources</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
