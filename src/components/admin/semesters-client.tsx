"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import type { Semester } from "@/types/database";

export function SemestersClient({
  initialSemesters,
}: {
  initialSemesters: Semester[];
}) {
  const [semesters, setSemesters] = useState(initialSemesters);
  const [semesterNumber, setSemesterNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(semesterNumber);
    if (!Number.isInteger(num) || num < 1 || num > 12) {
      setError("Enter a semester number between 1 and 12.");
      return;
    }

    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("semesters")
      .insert({ semester_number: num })
      .select("*")
      .single();

    if (insertError) {
      setError(insertError.message);
      setLoading(false);
      return;
    }

    if (data) {
      setSemesters((prev) =>
        [...prev, data as Semester].sort(
          (a, b) => a.semester_number - b.semester_number
        )
      );
      setSemesterNumber("");
    }
    setLoading(false);
  }

  async function handleDelete(id: string) {
    const supabase = createClient();
    const { error: delError } = await supabase
      .from("semesters")
      .delete()
      .eq("id", id);
    if (!delError) {
      setSemesters((prev) => prev.filter((s) => s.id !== id));
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleAdd}
        className="lg:col-span-5 bento-card p-5 space-y-4 h-fit"
      >
        <h2 className="text-base font-bold text-[#2A1508]">Add Semester</h2>
        {error ? <p className="text-xs text-[#B42318]">{error}</p> : null}
        <div className="space-y-1.5">
          <Label htmlFor="semNum">Semester Number (1–12)</Label>
          <Input
            id="semNum"
            type="number"
            min={1}
            max={12}
            placeholder="e.g., 5"
            value={semesterNumber}
            onChange={(e) => setSemesterNumber(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={loading} className="w-full gap-1.5">
          <Plus className="h-4 w-4" />
          Add Semester
        </Button>
      </form>

      <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:grid-cols-4 h-fit">
        {semesters.map((s) => (
          <div
            key={s.id}
            className="bento-card p-4 flex items-center justify-between"
          >
            <span className="text-sm font-bold text-[#2A1508]">
              Sem {s.semester_number}
            </span>
            <button
              type="button"
              onClick={() => handleDelete(s.id)}
              className="text-[#B42318] hover:opacity-75 cursor-pointer"
              aria-label={`Delete semester ${s.semester_number}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
