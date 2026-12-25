import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { SubjectDetailClient } from "@/components/subjects/subject-detail-client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getUserBookmarkedIds,
  RESOURCE_SELECT,
} from "@/lib/queries/resources";
import type { Module, Resource, Subject } from "@/types/database";

export default async function SubjectDetailPage({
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

  const { data: subjectData } = await supabase
    .from("subjects")
    .select(
      `
      *,
      department:departments(id, name, code),
      semester:semesters(id, semester_number)
    `
    )
    .eq("id", id)
    .single();

  if (!subjectData) {
    notFound();
  }

  const subject = subjectData as Subject;

  const [modRes, resRes, bmIds] = await Promise.all([
    supabase
      .from("modules")
      .select("*")
      .eq("subject_id", id)
      .order("module_number"),
    supabase
      .from("resources")
      .select(RESOURCE_SELECT)
      .eq("subject_id", id)
      .eq("approval_status", "approved")
      .order("created_at", { ascending: false }),
    getUserBookmarkedIds(supabase, user?.id),
  ]);

  return (
    <AppShell isAuthenticated={Boolean(user)}>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <div className="space-y-3">
          <Link
            href="/subjects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B1D6E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Subjects
          </Link>

          <div className="bento-card p-6 glass-surface">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#6B5647]">
              <span>{subject.department?.name ?? "Department"}</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span>
                Semester {subject.semester?.semester_number ?? "—"}
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="text-[#4B1D6E]">{subject.subject_code}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508] sm:text-3xl">
                {subject.name}
              </h1>
              <Badge variant="default" className="font-mono">
                {subject.subject_code}
              </Badge>
            </div>

            {subject.description ? (
              <p className="mt-2 max-w-3xl text-sm text-[#6B5647]">
                {subject.description}
              </p>
            ) : null}
          </div>
        </div>

        <SubjectDetailClient
          modules={(modRes.data as Module[]) ?? []}
          resources={(resRes.data as Resource[]) ?? []}
          bookmarkedIds={bmIds}
          userId={user?.id}
        />
      </main>
    </AppShell>
  );
}
