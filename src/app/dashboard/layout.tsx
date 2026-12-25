import { Suspense } from "react";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/queries/resources";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();

  if (!configured) {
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
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#FBF5E0] text-[#2A1508]">
      <Suspense fallback={<div className="hidden md:block md:w-[68px]" />}>
        <DashboardSidebar profile={profile} />
      </Suspense>
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
