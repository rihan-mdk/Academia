"use client";

import { useState } from "react";
import { ShieldCheck, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/types/database";

export function UsersClient({
  initialUsers,
  currentUserId,
}: {
  initialUsers: Profile[];
  currentUserId: string;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.full_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department?.code ?? "").toLowerCase().includes(q)
    );
  });

  async function toggleRole(user: Profile) {
    if (user.id === currentUserId) return;
    setBusyId(user.id);
    const nextRole = user.role === "admin" ? "student" : "admin";
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role: nextRole })
      .eq("id", user.id);

    if (!error) {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, role: nextRole } : u))
      );
    }
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
      <Input
        placeholder="Search users by name, email, or department..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-md"
      />

      <div className="bento-card divide-y divide-[#2A1508]/8">
        {filtered.length === 0 ? (
          <p className="p-6 text-sm text-[#6B5647]">No users found.</p>
        ) : (
          filtered.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-[#2A1508]">
                    {u.full_name}
                  </span>
                  <Badge
                    variant={u.role === "admin" ? "verified" : "muted"}
                    className="capitalize"
                  >
                    {u.role === "admin" ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : (
                      <User className="h-3 w-3" />
                    )}
                    {u.role}
                  </Badge>
                </div>
                <p className="text-xs text-[#6B5647]">
                  {u.email} · {u.department?.code ?? "No Dept"} ·{" "}
                  {u.semester?.semester_number
                    ? `Sem ${u.semester.semester_number}`
                    : "No Sem"}{" "}
                  · Joined {formatDate(u.created_at)}
                </p>
              </div>

              {u.id !== currentUserId ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleRole(u)}
                  disabled={busyId === u.id}
                >
                  {u.role === "admin" ? "Demote to Student" : "Make Admin"}
                </Button>
              ) : (
                <span className="text-xs font-medium text-[#6B5647]">
                  Current Admin
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
