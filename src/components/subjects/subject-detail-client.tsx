"use client";

import { useMemo, useState } from "react";
import { BookOpen, Layers } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceCard } from "@/components/resources/resource-card";
import type { Module, Resource } from "@/types/database";

interface SubjectDetailClientProps {
  modules: Module[];
  resources: Resource[];
  bookmarkedIds: string[];
  userId?: string | null;
}

const TABS = [
  { value: "", label: "All Resources" },
  { value: "notes", label: "Notes" },
  { value: "question_paper", label: "Previous Papers" },
  { value: "internal_paper", label: "Internal Papers" },
  { value: "question_bank", label: "Question Banks" },
  { value: "lab_resource", label: "Lab Resources" },
];

export function SubjectDetailClient({
  modules,
  resources,
  bookmarkedIds,
  userId,
}: SubjectDetailClientProps) {
  const [selectedType, setSelectedType] = useState("");
  const [selectedModuleId, setSelectedModuleId] = useState("");
  const [bookmarkSet, setBookmarkSet] = useState(() => new Set(bookmarkedIds));

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (selectedType && r.resource_type !== selectedType) return false;
      if (selectedModuleId && r.module_id !== selectedModuleId) return false;
      return true;
    });
  }, [resources, selectedType, selectedModuleId]);

  return (
    <div className="space-y-6">
      {/* Modules Strip */}
      {modules.length > 0 ? (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#6B5647]">
            <Layers className="h-3.5 w-3.5 text-[#4B1D6E]" />
            <span>Modules</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:flex-wrap md:overflow-visible md:pb-0">
            <button
              type="button"
              onClick={() => setSelectedModuleId("")}
              className={`shrink-0 rounded-full md:rounded-xl px-4 md:px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                selectedModuleId === ""
                  ? "bg-[#F5D328] text-[#2A1508] shadow-xs"
                  : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647] hover:text-[#2A1508]"
              }`}
            >
              All Modules
            </button>
            {modules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                onClick={() => setSelectedModuleId(mod.id)}
                className={`shrink-0 rounded-full md:rounded-xl px-4 md:px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  selectedModuleId === mod.id
                    ? "bg-[#F5D328] text-[#2A1508] shadow-xs"
                    : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647] hover:text-[#2A1508]"
                }`}
              >
                Mod {mod.module_number}: {mod.module_name}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Resource Type Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#2A1508]/10 pb-3 md:flex-wrap md:overflow-visible">
        {TABS.map((tab) => (
          <button
            key={tab.value || "all"}
            type="button"
            onClick={() => setSelectedType(tab.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedType === tab.value
                ? "bg-[#4B1D6E] text-[#FBF5E0]"
                : "text-[#6B5647] hover:bg-[#F3EAD0] hover:text-[#2A1508]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Resource Cards */}
      {filtered.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              userId={userId}
              isBookmarked={bookmarkSet.has(resource.id)}
              onBookmarkChange={(id, isBm) => {
                setBookmarkSet((prev) => {
                  const next = new Set(prev);
                  if (isBm) next.add(id);
                  else next.delete(id);
                  return next;
                });
              }}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No resources in this category yet"
          description="Try switching modules or resource tabs, or check back after an admin approves new uploads."
        />
      )}
    </div>
  );
}
