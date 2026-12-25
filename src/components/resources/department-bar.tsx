"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { triggerNavigationLoader } from "@/components/ui/navigation-loader";
import type { Department } from "@/types/database";

interface DepartmentBarProps {
  departments: Department[];
  activeDepartment: Department;
  basePath: "/resources" | "/subjects";
}

export function DepartmentBar({
  departments,
  activeDepartment,
  basePath,
}: DepartmentBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function handleSwitch(deptId: string) {
    if (!deptId || deptId === activeDepartment.id) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("dept", deptId);
    params.delete("subject");
    params.delete("module");
    triggerNavigationLoader();
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <>
      {/* Mobile Stitch-style compact department chip bar */}
      <div className="flex md:hidden items-center justify-between gap-2">
        <Badge variant="default" className="font-mono px-3 py-1">
          <Building2 className="h-3.5 w-3.5 text-[#4B1D6E]" />
          {activeDepartment.code}
        </Badge>
        <Select
          value={activeDepartment.id}
          onChange={(e) => handleSwitch(e.target.value)}
          className="h-9 w-auto max-w-[200px] rounded-full text-xs font-semibold"
          aria-label="Switch department"
        >
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.code} — {d.name}
            </option>
          ))}
        </Select>
      </div>

      {/* Desktop Department Bar (Untouched) */}
      <div className="hidden md:flex bento-card p-4 flex-row items-center justify-between glass-surface">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4B1D6E] text-[#F5D328]">
            <Building2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Badge variant="default" className="font-mono">
                {activeDepartment.code}
              </Badge>
              <span className="text-xs font-medium text-[#6B5647]">
                Active Department
              </span>
            </div>
            <p className="truncate text-sm font-bold text-[#2A1508] mt-0.5">
              {activeDepartment.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold text-[#6B5647] whitespace-nowrap">
            Switch Dept:
          </span>
          <Select
            value={activeDepartment.id}
            onChange={(e) => handleSwitch(e.target.value)}
            className="w-56"
            aria-label="Switch department"
          >
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.code} — {d.name}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </>
  );
}
