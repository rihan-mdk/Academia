"use client";

import { useState } from "react";
import { Megaphone, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Announcement, Department, Semester } from "@/types/database";

export function AnnouncementsClient({
  initialAnnouncements,
  departments,
  semesters,
}: {
  initialAnnouncements: Announcement[];
  departments: Department[];
  semesters: Semester[];
}) {
  const [items, setItems] = useState(initialAnnouncements);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDept, setTargetDept] = useState("");
  const [targetSem, setTargetSem] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase
      .from("announcements")
      .insert({
        title: title.trim(),
        description: description.trim(),
        target_department: targetDept || null,
        target_semester: targetSem || null,
      })
      .select(
        `
        *,
        department:departments(id, name, code),
        semester:semesters(id, semester_number)
      `
      )
      .single();

    if (!error && data) {
      setItems((prev) => [data as Announcement, ...prev]);
      setTitle("");
      setDescription("");
      setTargetDept("");
      setTargetSem("");
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("announcements")
      .delete()
      .eq("id", id);
    if (!error) {
      setItems((prev) => prev.filter((a) => a.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bento-card p-5 space-y-4 h-fit"
      >
        <h2 className="text-base font-bold text-[#2A1508]">
          Publish Announcement
        </h2>

        <div className="space-y-1.5">
          <Label htmlFor="annTitle">Title</Label>
          <Input
            id="annTitle"
            placeholder="e.g., Semester 4 IA-2 Question Banks Added"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="annDesc">Message</Label>
          <Textarea
            id="annDesc"
            placeholder="Details for students..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="annDept">Target Department</Label>
            <Select
              id="annDept"
              value={targetDept}
              onChange={(e) => setTargetDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="annSem">Target Semester</Label>
            <Select
              id="annSem"
              value={targetSem}
              onChange={(e) => setTargetSem(e.target.value)}
            >
              <option value="">All Semesters</option>
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  Sem {s.semester_number}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <Button type="submit" disabled={loading} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Publish Announcement
        </Button>
      </form>

      <div className="lg:col-span-7 space-y-3">
        {items.length === 0 ? (
          <div className="bento-card p-6 text-sm text-[#6B5647]">
            No announcements published yet.
          </div>
        ) : (
          items.map((a) => (
            <div
              key={a.id}
              className="bento-card p-4 flex items-start justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Megaphone className="h-4 w-4 text-[#4B1D6E]" />
                  <span className="font-bold text-sm text-[#2A1508]">
                    {a.title}
                  </span>
                  <Badge variant="muted">{formatDate(a.created_at)}</Badge>
                </div>
                <p className="text-xs text-[#6B5647]">{a.description}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(a.id)}
                className="text-[#B42318] hover:bg-[#B42318]/10 shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
