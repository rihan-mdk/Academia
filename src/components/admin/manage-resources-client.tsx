"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Eye,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import {
  formatDate,
  formatFileSize,
  getResourceTypeLabel,
} from "@/lib/utils";
import type { Resource, ResourceType } from "@/types/database";

export function ManageResourcesClient({
  initialResources,
}: {
  initialResources: Resource[];
}) {
  const [resources, setResources] = useState(initialResources);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editType, setEditType] = useState<ResourceType>("notes");
  const [editYear, setEditYear] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = resources.filter((r) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      r.title.toLowerCase().includes(q) ||
      (r.subject?.name ?? "").toLowerCase().includes(q) ||
      (r.subject?.subject_code ?? "").toLowerCase().includes(q)
    );
  });

  function startEdit(r: Resource) {
    setEditingId(r.id);
    setEditTitle(r.title);
    setEditType(r.resource_type);
    setEditYear(r.academic_year ?? "");
  }

  async function saveEdit(id: string) {
    setBusyId(id);
    const supabase = createClient();
    const { error } = await supabase
      .from("resources")
      .update({
        title: editTitle.trim(),
        resource_type: editType,
        academic_year: editYear.trim() || null,
      })
      .eq("id", id);

    if (!error) {
      setResources((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                title: editTitle.trim(),
                resource_type: editType,
                academic_year: editYear.trim() || null,
              }
            : r
        )
      );
      setEditingId(null);
    }
    setBusyId(null);
  }

  async function handleDelete(r: Resource) {
    setBusyId(r.id);
    const supabase = createClient();
    await supabase.storage.from("academic-resources").remove([r.file_path]);
    const { error } = await supabase.from("resources").delete().eq("id", r.id);
    if (!error) {
      setResources((prev) => prev.filter((item) => item.id !== r.id));
    }
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
      <Input
        placeholder="Filter resources by title or subject..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      <div className="bento-card divide-y divide-[#2A1508]/8">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5647]">No resources found.</p>
        ) : (
          filtered.map((r) => {
            const isEditing = editingId === r.id;
            return (
              <div
                key={r.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="max-w-xs"
                    />
                    <Select
                      value={editType}
                      onChange={(e) =>
                        setEditType(e.target.value as ResourceType)
                      }
                      className="w-44"
                    >
                      <option value="notes">Notes</option>
                      <option value="question_paper">Question Paper</option>
                      <option value="internal_paper">Internal Paper</option>
                      <option value="lab_resource">Lab Resource</option>
                      <option value="question_bank">Question Bank</option>
                    </Select>
                    <Input
                      value={editYear}
                      onChange={(e) => setEditYear(e.target.value)}
                      placeholder="Academic Year"
                      className="w-28"
                    />
                    <Button
                      size="sm"
                      onClick={() => saveEdit(r.id)}
                      disabled={busyId === r.id}
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditingId(null)}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#2A1508]">
                          {r.title}
                        </span>
                        <Badge variant="default">
                          {getResourceTypeLabel(r.resource_type)}
                        </Badge>
                        {r.is_verified ? (
                          <Badge variant="verified">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified
                          </Badge>
                        ) : (
                          <Badge variant="muted">{r.approval_status}</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6B5647]">
                        {r.department?.code} · Sem {r.semester?.semester_number}{" "}
                        · {r.subject?.subject_code} {r.subject?.name} ·{" "}
                        {formatFileSize(r.file_size)} ·{" "}
                        {formatDate(r.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link href={`/resources/${r.id}`}>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEdit(r)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(r)}
                        disabled={busyId === r.id}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
