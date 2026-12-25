"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Module, Subject } from "@/types/database";

export function ModulesClient({
  initialModules,
  subjects,
}: {
  initialModules: Module[];
  subjects: Subject[];
}) {
  const [modules, setModules] = useState(initialModules);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const [moduleNumber, setModuleNumber] = useState("1");
  const [moduleName, setModuleName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("modules")
      .insert({
        subject_id: subjectId,
        module_number: Number(moduleNumber),
        module_name: moduleName.trim(),
      })
      .select(
        `
        *,
        subject:subjects(id, name, subject_code)
      `
      )
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    if (data) {
      setModules((prev) => [data as Module, ...prev]);
      setModuleName("");
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("modules")
      .delete()
      .eq("id", id);
    if (!delError) {
      setModules((prev) => prev.filter((m) => m.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bento-card p-5 space-y-4 h-fit"
      >
        <h2 className="text-base font-bold text-[#2A1508]">Create Module</h2>
        {error ? <p className="text-xs text-[#B42318]">{error}</p> : null}

        <div className="space-y-1.5">
          <Label htmlFor="modSub">Subject</Label>
          <Select
            id="modSub"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            required
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.subject_code} — {s.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="modNum">Module Number</Label>
          <Input
            id="modNum"
            type="number"
            min={1}
            value={moduleNumber}
            onChange={(e) => setModuleNumber(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="modName">Module Name</Label>
          <Input
            id="modName"
            placeholder="e.g., Process Scheduling & Synchronization"
            value={moduleName}
            onChange={(e) => setModuleName(e.target.value)}
            required
          />
        </div>

        <Button type="submit" disabled={loading} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Add Module
        </Button>
      </form>

      <div className="lg:col-span-7 bento-card divide-y divide-[#2A1508]/8">
        {modules.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5647]">No modules yet.</p>
        ) : (
          modules.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="default">Module {m.module_number}</Badge>
                  <span className="font-mono text-xs text-[#6B5647]">
                    {m.subject?.subject_code}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#2A1508]">
                  {m.module_name}
                </p>
                <p className="text-xs text-[#6B5647]">{m.subject?.name}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(m.id)}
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
