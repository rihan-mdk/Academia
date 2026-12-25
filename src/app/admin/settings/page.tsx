import { CheckCircle2, Database, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = {
  title: "Settings — Admin",
};

export default function AdminSettingsPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#2A1508]">
          Platform Settings
        </h1>
        <p className="mt-1 text-sm text-[#6B5647]">
          Phase 1 environment status and security checklist.
        </p>
      </div>

      <div className="bento-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-[#4B1D6E]" />
            <div>
              <p className="text-sm font-bold text-[#2A1508]">
                Supabase Connection
              </p>
              <p className="text-xs text-[#6B5647]">
                PostgreSQL, Auth, and Storage Bucket (academic-resources)
              </p>
            </div>
          </div>
          <Badge variant={configured ? "verified" : "warning"}>
            {configured ? "Connected" : "Not Configured"}
          </Badge>
        </div>

        <div className="border-t border-[#2A1508]/10 pt-4 space-y-2.5 text-xs text-[#6B5647]">
          <p className="flex items-center gap-2 text-[#2A1508] font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#4B1D6E]" />
            Security &amp; RLS Posture
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#4B1D6E]" />
            Row Level Security enabled on all 10 tables.
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#4B1D6E]" />
            Service-role key is never exposed to frontend client code.
          </p>
          <p className="flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#4B1D6E]" />
            Student submissions default to pending until approved by an admin.
          </p>
        </div>
      </div>
    </div>
  );
}
