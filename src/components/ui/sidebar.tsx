"use client";

import { cn } from "@/lib/utils";
import Link, { LinkProps } from "next/link";
import { AcademiaLogo } from "@/components/brand/logo";
import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

export interface SidebarLinkItem {
  label: string;
  href: string;
  icon: React.JSX.Element | React.ReactNode;
  active?: boolean;
  onClick?: () => void;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(
  undefined
);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  return (
    <motion.aside
      className={cn(
        "h-screen sticky top-0 px-3 py-4 hidden md:flex md:flex-col bg-[#FFFDF7] border-r border-[#2A1508]/10 w-[260px] flex-shrink-0 z-30",
        className
      )}
      animate={{
        width: animate ? (open ? "260px" : "68px") : "260px",
      }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      {...(props as React.ComponentProps<typeof motion.aside>)}
    >
      {children}
    </motion.aside>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
  return (
    <>
      <div
        className={cn(
          "h-14 px-4 flex flex-row md:hidden items-center justify-between bg-[#FBF5E0]/90 backdrop-blur-md border-b border-[#2A1508]/10 w-full sticky top-0 z-30"
        )}
        {...props}
      >
        <AcademiaLogo size="sm" />
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A1508]/12 bg-[#FFFDF7] text-[#2A1508] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[100] flex md:hidden">
            {/* Dimmed Scrim Tap Area */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#1E1A20]/45 backdrop-blur-[2px]"
              aria-hidden="true"
            />

            {/* Slide-Over Stitch Navigation Drawer */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                duration: 0.26,
                ease: [0.22, 1, 0.36, 1],
              }}
              aria-label="Primary navigation"
              className={cn(
                "relative z-10 h-full w-80 max-w-[85vw] bg-[#FBF5E0] border-r border-[#2A1508]/12 p-4 flex flex-col justify-between overflow-y-auto shadow-2xl",
                className
              )}
            >
              <button
                type="button"
                className="absolute right-4 top-4 z-50 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#2A1508]/12 bg-[#FFFDF7] text-[#2A1508] cursor-pointer hover:bg-[#F3EAD0]"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
              {children}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export const SidebarLink = ({
  link,
  className,
  ...props
}: {
  link: SidebarLinkItem;
  className?: string;
} & Omit<LinkProps, "href">) => {
  const { open, setOpen, animate } = useSidebar();

  const content = (
    <>
      <span className="flex-shrink-0">{link.icon}</span>
      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        transition={{ duration: 0.16 }}
        className="text-sm font-medium group-hover/sidebar:translate-x-0.5 transition duration-150 whitespace-pre inline-block !p-0 !m-0"
      >
        {link.label}
      </motion.span>
    </>
  );

  const sharedClass = cn(
    "flex items-center justify-start gap-3 group/sidebar px-3 py-2.5 rounded-xl transition-colors",
    link.active
      ? "bg-[#4B1D6E] text-[#FBF5E0] md:bg-[#F5D328] md:text-[#2A1508] font-semibold shadow-xs"
      : "text-[#2A1508] md:text-[#6B5647] hover:bg-[#F3EAD0]/75 hover:text-[#2A1508]",
    className
  );

  if (link.onClick) {
    return (
      <button
        type="button"
        onClick={() => {
          link.onClick?.();
          setOpen(false);
        }}
        className={cn(sharedClass, "w-full cursor-pointer")}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={link.href}
      onClick={() => setOpen(false)}
      className={sharedClass}
      {...props}
    >
      {content}
    </Link>
  );
};
