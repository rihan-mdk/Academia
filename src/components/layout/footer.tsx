import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { AcademiaLogo } from "@/components/brand/logo";

export function Footer() {
  return (
    <footer className="hidden md:block border-t border-[#2A1508]/10 bg-[#FFFDF7]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <AcademiaLogo showTagline />
            <p className="max-w-sm text-sm text-[#6B5647] leading-relaxed">
              A centralized digital library for college students to discover,
              preview, download, and bookmark verified academic materials.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2A1508]">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-[#6B5647]">
              <li>
                <Link href="/" className="hover:text-[#4B1D6E] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/resources"
                  className="hover:text-[#4B1D6E] transition-colors"
                >
                  Explore Resources
                </Link>
              </li>
              <li>
                <Link
                  href="/subjects"
                  className="hover:text-[#4B1D6E] transition-colors"
                >
                  Browse Subjects
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-[#4B1D6E] transition-colors"
                >
                  Student Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#2A1508]">
              Contact
            </h4>
            <ul className="space-y-2.5 text-sm text-[#6B5647]">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#4B1D6E]" />
                <span>academics@academia-campus.edu</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#4B1D6E]" />
                <span>Central Academic Block, Campus Library</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#2A1508]/10 pt-6 text-xs text-[#6B5647] sm:flex-row">
          <p>© {new Date().getFullYear()} Academia. All rights reserved.</p>
          <p>Phase 1 — Academic Resource Platform</p>
        </div>
      </div>
    </footer>
  );
}
