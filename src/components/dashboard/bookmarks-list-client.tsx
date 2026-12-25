"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceCard } from "@/components/resources/resource-card";
import type { Resource } from "@/types/database";

export function BookmarksListClient({
  initialResources,
  userId,
}: {
  initialResources: Resource[];
  userId: string;
}) {
  const [resources, setResources] = useState(initialResources);

  if (resources.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No bookmarks left"
        description="Explore the library to save notes and question papers for quick access."
        action={
          <Link href="/resources">
            <Button size="sm">Explore Resources</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {resources.map((resource) => (
        <ResourceCard
          key={resource.id}
          resource={resource}
          userId={userId}
          isBookmarked
          onBookmarkChange={(id, isBm) => {
            if (!isBm) {
              setResources((prev) => prev.filter((r) => r.id !== id));
            }
          }}
        />
      ))}
    </div>
  );
}
