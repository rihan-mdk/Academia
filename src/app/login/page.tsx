import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { SupabaseSetupBanner } from "@/components/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = {
  title: "Login",
};

export default function LoginPage() {
  const configured = isSupabaseConfigured();

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your department notes, question papers, and bookmarks."
    >
      <div className="space-y-4">
        {!configured ? <SupabaseSetupBanner /> : null}
        <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-[#F3EAD0]" />}>
          <LoginForm configured={configured} />
        </Suspense>
      </div>
    </AuthShell>
  );
}
