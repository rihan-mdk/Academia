import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#F5D328]/30 text-[#2A1508] border border-[#F5D328]/60",
        secondary: "bg-[#4B1D6E]/10 text-[#4B1D6E] border border-[#4B1D6E]/20",
        outline: "border border-[#2A1508]/15 text-[#2A1508] bg-transparent",
        verified: "bg-[#4B1D6E] text-[#FBF5E0]",
        muted: "bg-[#F3EAD0] text-[#6B5647]",
        warning: "bg-[#F5D328] text-[#2A1508]",
        destructive: "bg-[#B42318]/10 text-[#B42318] border border-[#B42318]/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
