"use client";

import { cn } from "@/lib/utils";
import Link, { LinkProps } from "next/link";
import Image from "next/image";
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
        <Link href="/" className="flex items-center focus:outline-none">
          <Image
            src="/academia-logo.png"
            alt="Academia"
            width={64}
            height={40}
            priority
            unoptimized
            className="h-8 w-auto object-contain"
          />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2A1508]/12 bg-[#FFFDF7] text-[#2A1508] cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{
                duration: 0.28,
                ease: "easeInOut",
              }}
              className={cn(
                "fixed h-full w-full inset-0 bg-[#FFFDF7] p-6 z-[100] flex flex-col justify-between overflow-y-auto",
                className
              )}
            >
              <button
                type="button"
                className="absolute right-5 top-5 z-50 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2A1508]/12 bg-[#FBF5E0] text-[#2A1508] cursor-pointer"
                onClick={() => setOpen(false)}
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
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
    "flex items-center justify-start gap-3 group/sidebar px-2.5 py-2.5 rounded-xl transition-colors",
    link.active
      ? "bg-[#F5D328] text-[#2A1508] font-semibold shadow-xs"
      : "text-[#6B5647] hover:bg-[#F3EAD0]/75 hover:text-[#2A1508]",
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
