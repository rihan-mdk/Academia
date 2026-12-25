"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, CheckSquare, Eye, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { createClient } from "@/lib/supabase/client";
import { formatDate, formatFileSize, getResourceTypeLabel } from "@/lib/utils";
import type { Resource } from "@/types/database";

export function ApprovalsClient({
  initialPending,
  reviewerId,
}: {
  initialPending: Resource[];
  reviewerId: string;
}) {
  const [items, setItems] = useState(initialPending);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleDecision(
    resourceId: string,
    decision: "approved" | "rejected"
  ) {
    setBusyId(resourceId);
    const supabase = createClient();

    const { error } = await supabase
      .from("resources")
      .update({
        approval_status: decision,
        is_verified: decision === "approved",
      })
      .eq("id", resourceId);

    if (!error) {
      await supabase
        .from("resource_submissions")
        .update({
          status: decision,
          reviewed_by: reviewerId,
        })
        .eq("resource_id", resourceId);

      setItems((prev) => prev.filter((item) => item.id !== resourceId));
    }

    setBusyId(null);
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={CheckSquare}
        title="All caught up!"
        description="There are no pending student submissions waiting for review."
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map((r) => (
        <div
          key={r.id}
          className="bento-card p-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="warning">Pending Review</Badge>
              <Badge variant="default">
                {getResourceTypeLabel(r.resource_type)}
              </Badge>
              {r.academic_year ? (
                <Badge variant="outline">{r.academic_year}</Badge>
              ) : null}
            </div>
            <h3 className="text-base font-bold text-[#2A1508]">{r.title}</h3>
            {r.description ? (
              <p className="text-xs text-[#6B5647]">{r.description}</p>
            ) : null}
            <p className="text-xs text-[#6B5647]">
              {r.department?.code} · Sem {r.semester?.semester_number} ·{" "}
              {r.subject?.subject_code} {r.subject?.name} ·{" "}
              {formatFileSize(r.file_size)} · Submitted {formatDate(r.created_at)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link href={`/resources/${r.id}`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                Preview
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleDecision(r.id, "approved")}
              disabled={busyId === r.id}
              className="gap-1.5"
            >
              <Check className="h-3.5 w-3.5" />
              Approve &amp; Verify
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDecision(r.id, "rejected")}
              disabled={busyId === r.id}
              className="gap-1.5"
            >
              <X className="h-3.5 w-3.5" />
              Reject
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
