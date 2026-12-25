"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type { Department, Semester, Subject } from "@/types/database";

interface SubjectsClientProps {
  initialSubjects: Subject[];
  departments: Department[];
  semesters: Semester[];
}

export function SubjectsClient({
  initialSubjects,
  departments,
  semesters,
}: SubjectsClientProps) {
  const [subjects, setSubjects] = useState(initialSubjects);
  const [name, setName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [semesterId, setSemesterId] = useState(semesters[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("subjects")
      .insert({
        name: name.trim(),
        subject_code: subjectCode.trim().toUpperCase(),
        department_id: departmentId,
        semester_id: semesterId,
        description: description.trim() || null,
      })
      .select(
        `
        *,
        department:departments(id, name, code),
        semester:semesters(id, semester_number)
      `
      )
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    if (data) {
      setSubjects((prev) => [data as Subject, ...prev]);
      setName("");
      setSubjectCode("");
      setDescription("");
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("subjects")
      .delete()
      .eq("id", id);
    if (!delError) {
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bento-card p-5 space-y-4 h-fit"
      >
        <h2 className="text-base font-bold text-[#2A1508]">Add Subject</h2>
        {error ? <p className="text-xs text-[#B42318]">{error}</p> : null}

        <div className="space-y-1.5">
          <Label htmlFor="subName">Subject Name</Label>
          <Input
            id="subName"
            placeholder="e.g., Operating Systems"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subCode">Subject Code</Label>
          <Input
            id="subCode"
            placeholder="e.g., 22AI41"
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="subDept">Department</Label>
            <Select
              id="subDept"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              required
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.code}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="subSem">Semester</Label>
            <Select
              id="subSem"
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              required
            >
              {semesters.map((s) => (
                <option key={s.id} value={s.id}>
                  Sem {s.semester_number}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="subDesc">Description (Optional)</Label>
          <Textarea
            id="subDesc"
            placeholder="Short syllabus overview..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <Button type="submit" disabled={loading} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Add Subject
        </Button>
      </form>

      <div className="lg:col-span-7 bento-card divide-y divide-[#2A1508]/8">
        {subjects.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5647]">No subjects yet.</p>
        ) : (
          subjects.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default" className="font-mono">
                    {s.subject_code}
                  </Badge>
                  <Badge variant="secondary">
                    {s.department?.code} · Sem {s.semester?.semester_number}
                  </Badge>
                </div>
                <p className="text-sm font-bold text-[#2A1508]">{s.name}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(s.id)}
                className="text-[#B42318] hover:bg-[#B42318]/10"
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
