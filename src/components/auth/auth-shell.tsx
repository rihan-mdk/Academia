import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AcademiaLogo } from "@/components/brand/logo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#FBF5E0] bg-ecru-grid flex flex-col justify-between px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          href="/resources"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B5647] hover:text-[#4B1D6E] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Library
        </Link>
      </div>

      <div className="mx-auto my-auto w-full max-w-md py-6 space-y-6">
        <div className="flex flex-col items-center text-center">
          <AcademiaLogo size="lg" stacked />
          <p className="mt-2 text-sm text-[#6B5647]">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-[#2A1508]/12 bg-[#FFFDF7] p-6 shadow-[0_8px_30px_-8px_rgba(42,21,8,0.08)] sm:p-7">
          {children}
        </div>
      </div>

      <div className="mx-auto w-full max-w-md text-center pt-2">
        <p className="text-xs text-[#6B5647]">
          Need help?{" "}
          <a
            href="mailto:academics@academia-campus.edu"
            className="font-semibold text-[#4B1D6E] hover:underline"
          >
            academics@academia-campus.edu
          </a>
        </p>
      </div>
    </div>
  );
}
