"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { triggerNavigationLoader } from "@/components/ui/navigation-loader";
import type { Department } from "@/types/database";

interface DepartmentSelectorGateProps {
  departments: Department[];
  basePath: "/resources" | "/subjects";
  userId?: string | null;
  saveToProfile?: boolean;
}

export function DepartmentSelectorGate({
  departments,
  basePath,
  userId,
  saveToProfile = false,
}: DepartmentSelectorGateProps) {
  const router = useRouter();
  const [selectingId, setSelectingId] = useState<string | null>(null);

  async function handleSelect(deptId: string) {
    setSelectingId(deptId);
    triggerNavigationLoader();

    if (saveToProfile && userId) {
      try {
        const supabase = createClient();
        await supabase
          .from("profiles")
          .update({ department_id: deptId })
          .eq("id", userId);
      } catch {
        // Proceed with URL parameter even if profile update fails
      }
    }

    router.push(`${basePath}?dept=${deptId}`);
    router.refresh();
  }

  return (
    <div className="bento-card p-6 sm:p-8 space-y-6">
      <div className="space-y-2 max-w-xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#4B1D6E]/10 px-3 py-1 text-xs font-semibold text-[#4B1D6E]">
          <Building2 className="h-3.5 w-3.5" />
          <span>Step 1 · Select Your Department</span>
        </div>
        <h2 className="text-xl font-extrabold tracking-tight text-[#2A1508] sm:text-2xl">
          Choose your department to view tailored resources
        </h2>
        <p className="text-sm text-[#6B5647]">
          Resources are organized by department so you only see notes,
          question papers, and lab manuals relevant to your branch.
        </p>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {departments.map((dept) => (
          <button
            key={dept.id}
            type="button"
            disabled={selectingId !== null}
            onClick={() => handleSelect(dept.id)}
            className="bento-card p-5 text-left flex flex-col justify-between gap-4 group cursor-pointer disabled:opacity-60"
          >
            <div className="space-y-2">
              <Badge variant="secondary" className="font-mono">
                {dept.code}
              </Badge>
              <p className="text-base font-bold text-[#2A1508] group-hover:text-[#4B1D6E] transition-colors">
                {dept.name}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-[#2A1508]/8 pt-3 text-xs font-semibold text-[#4B1D6E]">
              <span>View {dept.code} Resources</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
