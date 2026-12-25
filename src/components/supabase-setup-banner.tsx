import { AlertTriangle } from "lucide-react";

export function SupabaseSetupBanner() {
  return (
    <div className="rounded-2xl border border-[#F5D328] bg-[#F5D328]/20 p-4 text-sm text-[#2A1508]">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#4B1D6E]" />
        <div className="space-y-1">
          <p className="font-bold">Supabase credentials not configured</p>
          <p className="text-[#6B5647]">
            Add <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
            and <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
            to <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">.env.local</code>, then run{" "}
            <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">supabase/schema.sql</code> and{" "}
            <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">supabase/seed.sql</code> in your Supabase SQL Editor.
          </p>
        </div>
      </div>
    </div>
  );
}
