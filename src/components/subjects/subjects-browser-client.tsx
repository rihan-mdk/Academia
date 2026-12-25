"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, FolderTree, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { Semester, Subject } from "@/types/database";

interface SubjectsBrowserClientProps {
  semesters: Semester[];
  subjects: Subject[];
}

export function SubjectsBrowserClient({
  semesters,
  subjects,
}: SubjectsBrowserClientProps) {
  const [query, setQuery] = useState("");
  const [semesterId, setSemesterId] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return subjects.filter((s) => {
      if (semesterId && s.semester_id !== semesterId) return false;
      if (q) {
        const hay = `${s.name} ${s.subject_code} ${s.department?.code ?? ""} ${
          s.department?.name ?? ""
        }`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [subjects, query, semesterId]);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Mobile Stitch Searchbar + Scrollable Semester Filter Chips */}
      <div className="space-y-3 md:hidden">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5647]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subject or code..."
            className="pl-10 rounded-xl bg-[#FFFDF7]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSemesterId("")}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              semesterId === ""
                ? "bg-[#4B1D6E] text-[#FBF5E0] shadow-xs"
                : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647]"
            }`}
          >
            All Semesters
          </button>
          {semesters.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSemesterId(s.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                semesterId === s.id
                  ? "bg-[#4B1D6E] text-[#FBF5E0] shadow-xs"
                  : "border border-[#2A1508]/12 bg-[#FFFDF7] text-[#6B5647]"
              }`}
            >
              Sem {s.semester_number}
            </button>
          ))}
        </div>
      </div>

      {/* Desktop Filter Bar (Untouched) */}
      <div className="hidden md:grid bento-card p-5 gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B5647]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search subject or code..."
            className="pl-10"
          />
        </div>

        <Select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value)}
          aria-label="Filter by semester"
        >
          <option value="">All Semesters</option>
          {semesters.map((s) => (
            <option key={s.id} value={s.id}>
              Semester {s.semester_number}
            </option>
          ))}
        </Select>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subject) => (
            <Link
              key={subject.id}
              href={`/subjects/${subject.id}`}
              className="bento-card p-5 flex flex-col justify-between gap-4 group"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">
                    {subject.department?.code ?? "Dept"} · Sem{" "}
                    {subject.semester?.semester_number ?? "—"}
                  </Badge>
                  <span className="font-mono text-xs font-semibold text-[#6B5647]">
                    {subject.subject_code}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#2A1508] group-hover:text-[#4B1D6E] transition-colors">
                  {subject.name}
                </h2>
                {subject.description ? (
                  <p className="text-xs text-[#6B5647] line-clamp-2">
                    {subject.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-[#2A1508]/8 pt-3 text-xs font-semibold text-[#4B1D6E]">
                <span className="inline-flex items-center gap-1.5">
                  <FolderTree className="h-3.5 w-3.5" />
                  View Modules &amp; Resources
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={BookOpen}
          title="No subjects found"
          description="Try selecting a different semester or clearing your search."
        />
      )}
    </div>
  );
}
