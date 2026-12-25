"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { ResourceCard } from "@/components/resources/resource-card";
import type {
  Module,
  Resource,
  Semester,
  Subject,
} from "@/types/database";

interface ResourceLibraryClientProps {
  resources: Resource[];
  semesters: Semester[];
  subjects: Subject[];
  modules: Module[];
  bookmarkedIds: string[];
  userId?: string | null;
}

const RESOURCE_CATEGORIES = [
  { value: "", label: "All Categories" },
  { value: "notes", label: "Notes" },
  { value: "question_paper", label: "Previous Question Papers" },
  { value: "internal_paper", label: "Internal Assessment Papers" },
  { value: "lab_resource", label: "Lab Resources" },
  { value: "question_bank", label: "Question Banks" },
];

export function ResourceLibraryClient({
  resources,
  semesters,
  subjects,
  modules,
  bookmarkedIds,
  userId,
}: ResourceLibraryClientProps) {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [resourceType, setResourceType] = useState(
    searchParams.get("type") ?? ""
  );
  const [semesterId, setSemesterId] = useState(searchParams.get("sem") ?? "");
  const [subjectId, setSubjectId] = useState(searchParams.get("subject") ?? "");
  const [moduleId, setModuleId] = useState(searchParams.get("module") ?? "");
  const [academicYear, setAcademicYear] = useState(
    searchParams.get("year") ?? ""
  );
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [bookmarkSet, setBookmarkSet] = useState(() => new Set(bookmarkedIds));

  const academicYears = useMemo(() => {
    const years = new Set<string>();
    resources.forEach((r) => {
      if (r.academic_year) years.add(r.academic_year);
    });
    return Array.from(years).sort().reverse();
  }, [resources]);

  const availableSubjects = useMemo(
    () =>
      subjects.filter((s) => !semesterId || s.semester_id === semesterId),
    [subjects, semesterId]
  );

  const availableModules = useMemo(
    () =>
      subjectId
        ? modules.filter((m) => m.subject_id === subjectId)
        : modules.filter((m) =>
            availableSubjects.some((s) => s.id === m.subject_id)
          ),
    [modules, subjectId, availableSubjects]
  );

  const filteredResources = useMemo(() => {
    const q = query.trim().toLowerCase();

    return resources.filter((r) => {
      if (resourceType && r.resource_type !== resourceType) return false;
      if (semesterId && r.semester_id !== semesterId) return false;
      if (subjectId && r.subject_id !== subjectId) return false;
      if (moduleId && r.module_id !== moduleId) return false;
      if (academicYear && r.academic_year !== academicYear) return false;

      if (q) {
        const haystack = [
          r.title,
          r.description ?? "",
          r.subject?.name ?? "",
          r.subject?.subject_code ?? "",
          r.module?.module_name ?? "",
          r.department?.code ?? "",
          r.department?.name ?? "",
          r.academic_year ?? "",
        ]
          .join(" ")
          .toLowerCase();

        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [
    resources,
    query,
    resourceType,
    semesterId,
    subjectId,
    moduleId,
    academicYear,
  ]);

  function resetFilters() {
    setQuery("");
    setResourceType("");
    setSemesterId("");
    setSubjectId("");
    setModuleId("");
    setAcademicYear("");
  }

  const hasActiveFilters = Boolean(
    query ||
      resourceType ||
      semesterId ||
      subjectId ||
      moduleId ||
      academicYear
  );

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Mobile Stitch Search + Filter Toggle Bar */}
      <div className="flex md:hidden items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5647]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, codes, topics..."
            className="pl-10 rounded-xl bg-[#FFFDF7]"
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-label="Filter by semester and year"
          aria-expanded={mobileFiltersOpen}
          className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
            mobileFiltersOpen || hasActiveFilters
              ? "border-[#4B1D6E] bg-[#4B1D6E]/10 text-[#4B1D6E]"
              : "border-[#2A1508]/15 bg-[#FFFDF7] text-[#2A1508]"
          }`}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Mobile Collapsible Compact Filter Strip */}
      {mobileFiltersOpen ? (
        <div className="md:hidden rounded-xl border border-[#2A1508]/12 bg-[#FFFDF7] p-3 grid grid-cols-2 gap-2.5">
          <Select
            value={semesterId}
            onChange={(e) => {
              setSemesterId(e.target.value);
              setSubjectId("");
              setModuleId("");
            }}
            aria-label="Filter by semester"
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                Semester {s.semester_number}
              </option>
            ))}
          </Select>

          <Select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            aria-label="Filter by academic year"
          >
            <option value="">All Years</option>
            {academicYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </Select>

          <Select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setModuleId("");
            }}
            aria-label="Filter by subject"
          >
            <option value="">All Subjects</option>
            {availableSubjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.subject_code} — {sub.name}
              </option>
            ))}
          </Select>

          <Select
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value)}
            aria-label="Filter by module"
          >
            <option value="">All Modules</option>
            {availableModules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                Mod {mod.module_number}: {mod.module_name}
              </option>
            ))}
          </Select>

          {hasActiveFilters ? (
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="col-span-2 gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Category Pills (Single-Row Scrollable on Mobile, Wrapped on Desktop) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:flex-wrap md:overflow-visible md:pb-0">
        {RESOURCE_CATEGORIES.map((cat) => {
          const active = resourceType === cat.value;
          return (
            <button
              key={cat.value || "all"}
              type="button"
              onClick={() => setResourceType(cat.value)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-[#4B1D6E] text-[#FBF5E0] shadow-sm"
                  : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647] hover:border-[#4B1D6E]/30 hover:text-[#2A1508]"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Desktop Smart Search & Filters Bar (Untouched) */}
      <div className="hidden md:block bento-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5647]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, subject name, subject code, module, or topic..."
              className="pl-10"
            />
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters ? (
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            ) : null}

            <div className="flex items-center rounded-xl border border-[#2A1508]/12 bg-[#FBF5E0] p-1">
              <button
                type="button"
                onClick={() => setLayout("grid")}
                className={`rounded-lg p-1.5 cursor-pointer ${
                  layout === "grid"
                    ? "bg-[#F5D328] text-[#2A1508]"
                    : "text-[#6B5647]"
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout("list")}
                className={`rounded-lg p-1.5 cursor-pointer ${
                  layout === "list"
                    ? "bg-[#F5D328] text-[#2A1508]"
                    : "text-[#6B5647]"
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Select
            value={semesterId}
            onChange={(e) => {
              setSemesterId(e.target.value);
              setSubjectId("");
              setModuleId("");
            }}
            aria-label="Filter by semester"
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s.id} value={s.id}>
                Semester {s.semester_number}
              </option>
            ))}
          </Select>

          <Select
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setModuleId("");
            }}
            aria-label="Filter by subject"
          >
            <option value="">All Subjects</option>
            {availableSubjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.subject_code} — {sub.name}
              </option>
            ))}
          </Select>

          <Select
            value={moduleId}
            onChange={(e) => setModuleId(e.target.value)}
            aria-label="Filter by module"
          >
            <option value="">All Modules</option>
            {availableModules.map((mod) => (
              <option key={mod.id} value={mod.id}>
                Mod {mod.module_number}: {mod.module_name}
              </option>
            ))}
          </Select>

          <Select
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
            aria-label="Filter by academic year"
          >
            <option value="">All Years</option>
            {academicYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-[#6B5647]">
        <span className="inline-flex items-center gap-1.5">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#4B1D6E]" />
          Showing <strong className="text-[#2A1508]">{filteredResources.length}</strong>{" "}
          {filteredResources.length === 1 ? "resource" : "resources"}
        </span>
      </div>

      {/* Results */}
      {filteredResources.length > 0 ? (
        <div
          className={
            layout === "grid"
              ? "grid gap-4 md:grid-cols-2 lg:grid-cols-3"
              : "space-y-3"
          }
        >
          {filteredResources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              userId={userId}
              layout={layout}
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
          icon={Search}
          title="No matching academic resources found"
          description="Try clearing a filter or searching with a different subject code or keyword."
          action={
            hasActiveFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset All Filters
              </Button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
