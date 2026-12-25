"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceCard } from "@/components/resources/resource-card";
import type { Resource } from "@/types/database";

const SAVED_CATEGORIES = [
  { value: "", label: "All" },
  { value: "notes", label: "Notes" },
  { value: "question_paper", label: "PYQs" },
  { value: "internal_paper", label: "IA Papers" },
  { value: "lab_resource", label: "Lab" },
];

export function BookmarksListClient({
  initialResources,
  userId,
}: {
  initialResources: Resource[];
  userId: string;
}) {
  const [resources, setResources] = useState(initialResources);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (category && r.resource_type !== category) return false;
      if (q) {
        const hay = `${r.title} ${r.subject?.name ?? ""} ${
          r.subject?.subject_code ?? ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, query, category]);

  if (resources.length === 0) {
    return (
      <EmptyState
        icon={Bookmark}
        title="No saved resources"
        description="Bookmark notes or papers from the library to keep them here."
        action={
          <Link href="/resources">
            <Button size="sm" className="rounded-full md:rounded-xl">
              Browse Library
            </Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Searchbar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5647]" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search saved notes, codes..."
          className="pl-10 rounded-xl bg-[#FFFDF7]"
        />
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:flex-wrap md:overflow-visible">
        {SAVED_CATEGORIES.map((cat) => (
          <button
            key={cat.value || "all"}
            type="button"
            onClick={() => setCategory(cat.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              category === cat.value
                ? "bg-[#4B1D6E] text-[#FBF5E0]"
                : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647]"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((resource) => (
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
      ) : (
        <EmptyState
          icon={Bookmark}
          title="No matching saved resources"
          description="Try clearing your search or switching categories."
        />
      )}
    </div>
  );
}
