"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import type { Department, Profile, Semester } from "@/types/database";

interface ProfileFormProps {
  profile: Profile;
  departments: Department[];
  semesters: Semester[];
}

export function ProfileForm({
  profile,
  departments,
  semesters,
}: ProfileFormProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name);
  const [departmentId, setDepartmentId] = useState(profile.department_id ?? "");
  const [semesterId, setSemesterId] = useState(profile.semester_id ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSaved(false);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          department_id: departmentId || null,
          semester_id: semesterId || null,
        })
        .eq("id", profile.id);

      if (updateError) {
        setError(updateError.message);
        setLoading(false);
        return;
      }

      setSaved(true);
      setLoading(false);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update profile."
      );
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bento-card p-6 space-y-5">
      <div className="flex items-center justify-between border-b border-[#2A1508]/10 pb-4">
        <div>
          <p className="text-sm font-bold text-[#2A1508]">{profile.email}</p>
          <p className="text-xs text-[#6B5647]">Registered college account</p>
        </div>
        <Badge variant="secondary" className="capitalize">
          {profile.role}
        </Badge>
      </div>

      {error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#B42318]/25 bg-[#B42318]/8 p-3 text-xs text-[#B42318]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      {saved ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-[#4B1D6E]/25 bg-[#4B1D6E]/8 p-3 text-xs text-[#4B1D6E]">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Profile updated successfully.</span>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="department">Department</Label>
          <Select
            id="department"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            <option value="">Select department</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.code} — {dept.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="semester">Semester</Label>
          <Select
            id="semester"
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value)}
          >
            <option value="">Select semester</option>
            {semesters.map((sem) => (
              <option key={sem.id} value={sem.id}>
                Semester {sem.semester_number}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="pt-2">
        <Button type="submit" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  );
}
