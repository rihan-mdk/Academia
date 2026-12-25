import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4B1D6E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF5E0] disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.99]",
  {
    variants: {
      variant: {
        default:
          "bg-[#F5D328] text-[#2A1508] hover:bg-[#ebd020] shadow-sm border border-[#2A1508]/10",
        secondary:
          "bg-[#4B1D6E] text-[#FBF5E0] hover:bg-[#3d165b] shadow-sm",
        outline:
          "border border-[#2A1508]/15 bg-[#FFFDF7]/80 text-[#2A1508] hover:bg-[#F3EAD0]/70 hover:border-[#4B1D6E]/30",
        ghost:
          "text-[#2A1508] hover:bg-[#F3EAD0]/70",
        destructive:
          "bg-[#B42318] text-[#FFFDF7] hover:bg-[#991b1b]",
        link: "text-[#4B1D6E] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
