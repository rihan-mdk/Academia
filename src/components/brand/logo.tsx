import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

interface AcademiaLogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  iconOnly?: boolean;
  stacked?: boolean;
}

export function AcademiaLogo({
  href = "/",
  className,
  size = "md",
  showTagline = false,
  iconOnly = false,
  stacked = false,
}: AcademiaLogoProps) {
  const iconBoxClass =
    size === "lg"
      ? "h-12 w-12 rounded-xl"
      : size === "sm"
      ? "h-8 w-8 rounded-lg"
      : "h-9 w-9 rounded-lg";

  const iconClass =
    size === "lg" ? "h-6 w-6" : size === "sm" ? "h-4 w-4" : "h-5 w-5";

  const textClass =
    size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 group focus:outline-none",
        stacked && "flex-col gap-3",
        className
      )}
    >
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-[#4B1D6E] text-[#FBF5E0] shadow-xs transition-transform duration-200 group-hover:scale-[1.03]",
          iconBoxClass
        )}
      >
        <GraduationCap className={iconClass} />
      </span>

      {!iconOnly ? (
        <span
          className={cn(
            "font-extrabold tracking-tight text-[#2A1508] leading-none",
            textClass
          )}
        >
          ACADEMIA
        </span>
      ) : null}

      {showTagline ? (
        <span className="hidden sm:inline-block border-l border-[#2A1508]/15 pl-3 text-xs font-medium text-[#6B5647]">
          Everything Academic. One Place.
        </span>
      ) : null}
    </Link>
  );
}
