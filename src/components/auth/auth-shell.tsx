import { AcademiaLogo } from "@/components/brand/logo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-[#FBF5E0] bg-ecru-grid flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <AcademiaLogo size="lg" />
          <p className="mt-1.5 text-xs font-medium text-[#6B5647]">
            Everything Academic. One Place.
          </p>
          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-[#2A1508]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#6B5647]">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-[#2A1508]/10 bg-[#FFFDF7] p-6 shadow-[0_8px_30px_-8px_rgba(42,21,8,0.08)] sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
