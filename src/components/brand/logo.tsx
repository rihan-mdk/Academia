import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface AcademiaLogoProps {
  href?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
}

const SIZE_MAP = {
  sm: { width: 72, height: 46, imgClass: "h-10 w-auto" },
  md: { width: 88, height: 56, imgClass: "h-11 w-auto" },
  lg: { width: 130, height: 84, imgClass: "h-16 w-auto" },
};

export function AcademiaLogo({
  href = "/",
  className,
  size = "md",
  showTagline = false,
}: AcademiaLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-3 group focus:outline-none",
        className
      )}
    >
      <Image
        src="/academia-logo.png"
        alt="Academia — Everything Academic. One Place."
        width={dims.width}
        height={dims.height}
        priority
        unoptimized
        className={cn(
          dims.imgClass,
          "object-contain transition-transform duration-300 group-hover:scale-[1.03]"
        )}
      />
      {showTagline ? (
        <span className="hidden sm:inline-block border-l border-[#2A1508]/15 pl-3 text-xs font-medium text-[#6B5647]">
          Everything Academic. One Place.
        </span>
      ) : null}
    </Link>
  );
}
