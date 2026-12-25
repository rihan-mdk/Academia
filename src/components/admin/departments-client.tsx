"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import type { Department } from "@/types/database";

export function DepartmentsClient({
  initialDepartments,
}: {
  initialDepartments: Department[];
}) {
  const [departments, setDepartments] = useState(initialDepartments);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("departments")
      .insert({
        name: name.trim(),
        code: code.trim().toUpperCase(),
      })
      .select("*")
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    if (data) {
      setDepartments((prev) =>
        [...prev, data as Department].sort((a, b) =>
          a.code.localeCompare(b.code)
        )
      );
      setName("");
      setCode("");
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("departments")
      .delete()
      .eq("id", id);
    if (!delError) {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bento-card p-5 space-y-4 h-fit"
      >
        <h2 className="text-base font-bold text-[#2A1508]">Add Department</h2>
        {error ? (
          <p className="text-xs text-[#B42318]">{error}</p>
        ) : null}
        <div className="space-y-1.5">
          <Label htmlFor="deptName">Department Name</Label>
          <Input
            id="deptName"
            placeholder="e.g., Artificial Intelligence & Machine Learning"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="deptCode">Department Code</Label>
          <Input
            id="deptCode"
            placeholder="e.g., AIML"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={loading} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Add Department
        </Button>
      </form>

      <div className="lg:col-span-7 bento-card divide-y divide-[#2A1508]/8">
        {departments.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5647]">No departments yet.</p>
        ) : (
          departments.map((d) => (
            <div
              key={d.id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Badge variant="secondary" className="font-mono">
                  {d.code}
                </Badge>
                <span className="truncate text-sm font-semibold text-[#2A1508]">
                  {d.name}
                </span>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDelete(d.id)}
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
