import Link from "next/link";
import {
  CheckSquare,
  Download,
  Files,
  UploadCloud,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { RESOURCE_SELECT } from "@/lib/queries/resources";
import { formatDate, getResourceTypeLabel } from "@/lib/utils";
import type { Resource } from "@/types/database";

export const metadata = {
  title: "Admin Overview",
};

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [studentsRes, resourcesRes, downloadsRes, pendingRes, recentRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student"),
      supabase
        .from("resources")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("downloads")
        .select("id", { count: "exact", head: true }),
      supabase
        .from("resources")
        .select("id", { count: "exact", head: true })
        .eq("approval_status", "pending"),
      supabase
        .from("resources")
        .select(RESOURCE_SELECT)
        .order("created_at", { ascending: false })
        .limit(6),
    ]);

  const recentResources = (recentRes.data as Resource[]) ?? [];

  const stats = [
    {
      label: "Total Students",
      value: studentsRes.count ?? 0,
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Total Resources",
      value: resourcesRes.count ?? 0,
      icon: Files,
      href: "/admin/resources",
    },
    {
      label: "Total Downloads",
      value: downloadsRes.count ?? 0,
      icon: Download,
      href: "/admin/resources",
    },
    {
      label: "Pending Submissions",
      value: pendingRes.count ?? 0,
      icon: CheckSquare,
      href: "/admin/approvals",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508] sm:text-3xl">
            Admin Overview
          </h1>
          <p className="mt-1 text-sm text-[#6B5647]">
            Manage academic structures, verify student submissions, and publish
            official resources.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/admin/approvals">
            <Button variant="outline" size="sm">
              Review Pending ({pendingRes.count ?? 0})
            </Button>
          </Link>
          <Link href="/admin/upload">
            <Button size="sm" className="gap-1.5">
              <UploadCloud className="h-4 w-4" />
              Upload Resource
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href} className="bento-card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B5647]">
                  {stat.label}
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5D328]/30 text-[#4B1D6E]">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-extrabold text-[#2A1508]">
                {stat.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recently Uploaded Resources */}
      <div className="bento-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#2A1508]">
            Recently Uploaded Resources
          </h2>
          <Link
            href="/admin/resources"
            className="text-xs font-semibold text-[#4B1D6E] hover:underline"
          >
            Manage all →
          </Link>
        </div>

        {recentResources.length === 0 ? (
          <p className="text-sm text-[#6B5647]">No resources uploaded yet.</p>
        ) : (
          <div className="divide-y divide-[#2A1508]/8">
            {recentResources.map((r) => (
              <div
                key={r.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <Link
                    href={`/resources/${r.id}`}
                    className="font-semibold text-sm text-[#2A1508] hover:text-[#4B1D6E] truncate block"
                  >
                    {r.title}
                  </Link>
                  <p className="text-xs text-[#6B5647]">
                    {r.subject?.subject_code} · {r.subject?.name} ·{" "}
                    {formatDate(r.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="default">
                    {getResourceTypeLabel(r.resource_type)}
                  </Badge>
                  <Badge
                    variant={
                      r.approval_status === "approved"
                        ? "verified"
                        : r.approval_status === "rejected"
                        ? "destructive"
                        : "warning"
                    }
                  >
                    {r.approval_status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
