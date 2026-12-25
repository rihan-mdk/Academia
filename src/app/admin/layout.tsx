import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-[#FBF5E0] p-6">
        <div className="mx-auto max-w-3xl space-y-4">
          <SupabaseSetupBanner />
          {children}
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const profile = await getCurrentProfile(supabase);

  if (!profile) {
    redirect("/login?next=/admin");
  }

  if (profile.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF5E0] px-4 py-12 text-[#2A1508]">
        <div className="bento-card max-w-lg p-6 sm:p-8 space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#4B1D6E] text-[#F5D328]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight text-[#2A1508]">
            Admin Access Required
          </h1>
          <p className="text-sm text-[#6B5647]">
            You are signed in as{" "}
            <strong className="text-[#2A1508]">{profile.email}</strong> with
            role{" "}
            <code className="rounded bg-[#2A1508]/10 px-1.5 py-0.5 font-mono text-xs">
              {profile.role}
            </code>
            . Only administrators can access the Admin Portal.
          </p>
          <div className="rounded-xl border border-[#2A1508]/10 bg-[#FBF5E0] p-3.5 text-xs text-[#2A1508] space-y-1.5">
            <p className="font-semibold">
              To promote this account in Supabase SQL Editor:
            </p>
            <pre className="overflow-x-auto font-mono text-[11px] text-[#4B1D6E]">
{`insert into public.profiles (id, full_name, email, role)
select id, coalesce(raw_user_meta_data->>'full_name', split_part(email, '@', 1)), email, 'admin'
from auth.users
where lower(email) = lower('${profile.email}')
on conflict (id) do update set role = 'admin';`}
            </pre>
          </div>
          <div className="pt-2">
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" className="gap-1.5">
                <ArrowLeft className="h-4 w-4" />
                Back to Student Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#FBF5E0] text-[#2A1508]">
      <AdminSidebar profile={profile} />
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
