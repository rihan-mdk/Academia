import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Eye,
  FileText,
  Search,
  UploadCloud,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { IntroSplash } from "@/components/landing/intro-splash";
import { Reveal } from "@/components/landing/reveal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const FEATURES = [
  {
    icon: BookOpen,
    title: "Notes Library",
    description:
      "Clean, module-by-module lecture notes organized by department, semester, and subject code.",
  },
  {
    icon: FileText,
    title: "Previous Question Papers",
    description:
      "University exam archives tagged by academic year so you can prepare with confidence.",
  },
  {
    icon: ClipboardList,
    title: "Internal Papers",
    description:
      "Structured IA 1, IA 2, and IA 3 assessment papers and question banks in one place.",
  },
  {
    icon: Search,
    title: "Smart Resource Search",
    description:
      "Filter instantly by department, semester, subject code, module, and resource category.",
  },
  {
    icon: Eye,
    title: "In-Browser PDF Preview",
    description:
      "Read documents right in your browser on desktop or mobile before downloading.",
  },
  {
    icon: UploadCloud,
    title: "Student Contributions",
    description:
      "Submit your own notes for admin verification and help peers across your department.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Select your department",
    description: "Choose AIML, CSE, ISE, ECE, ME, or any campus department.",
  },
  {
    step: "02",
    title: "Choose your semester",
    description: "Jump straight into your current semester curriculum.",
  },
  {
    step: "03",
    title: "Find your subject",
    description: "Browse subjects and modules mapped to your syllabus.",
  },
  {
    step: "04",
    title: "Access your resources",
    description: "Preview PDFs, download papers, and bookmark essentials.",
  },
];

export default async function LandingPage() {
  let isAuthenticated = false;
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      isAuthenticated = Boolean(user);
    } catch {
      isAuthenticated = false;
    }
  }

  return (
    <AppShell isAuthenticated={isAuthenticated}>
      <IntroSplash />

      <main className="flex-1">
        {/* Hero Section — Clean Full-Viewport Campus Banner */}
        <section className="relative flex min-h-[calc(100vh-4rem)] w-full items-center overflow-hidden border-b border-[#2A1508]/15 bg-[#2A1508]">
          {/* Campus Background Image */}
          <Image
            src="/campus-hero.jpg"
            alt="Yenepoya Institute of Technology Campus"
            fill
            priority
            unoptimized
            className="object-cover object-center"
          />

          {/* Left-to-Right Editorial Gradient Overlay (Umber -> Aubergine -> Transparent) */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-[#2A1508] via-[#4B1D6E]/85 to-[#2A1508]/15"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#2A1508]/65 via-transparent to-[#2A1508]/25"
            aria-hidden="true"
          />

          <div className="relative mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-6">
              {/* Headline */}
              <h1
                className="animate-fade-up text-4xl font-bold tracking-tight text-[#FBF5E0] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.08]"
                style={{ animationDelay: "0.08s" }}
              >
                Study Smarter with{" "}
                <span className="text-[#F5D328]">Academia.</span>
              </h1>

              {/* Subtitle */}
              <p
                className="animate-fade-up max-w-xl text-base font-normal leading-relaxed text-[#FBF5E0]/90 sm:text-xl"
                style={{ animationDelay: "0.18s" }}
              >
                Spend less time finding materials and more time understanding
                them.
              </p>

              {/* Action Buttons */}
              <div
                className="animate-fade-up flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 pt-2"
                style={{ animationDelay: "0.28s" }}
              >
                <Link href="/resources" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto h-12 md:h-11 rounded-full md:rounded-xl gap-2 font-semibold"
                  >
                    Explore Resources
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link
                  href={isAuthenticated ? "/dashboard" : "/register"}
                  className="w-full sm:w-auto"
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto h-12 md:h-11 rounded-full md:rounded-xl border-[#FBF5E0]/35 bg-[#2A1508]/60 md:bg-[#FBF5E0]/10 text-[#FBF5E0] hover:bg-[#FBF5E0]/20 hover:border-[#F5D328]/60"
                  >
                    {isAuthenticated ? "Open Dashboard" : "Get Started"}
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mx-auto max-w-7xl px-4 py-12 md:py-20 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl space-y-2">
              <Badge variant="default" className="hidden md:inline-flex">
                Core Capabilities
              </Badge>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#2A1508] sm:text-3xl">
                Built for how college students actually study
              </h2>
              <p className="hidden md:block text-sm text-[#6B5647] sm:text-base">
                Every resource is categorized cleanly so you spend less time
                searching and more time learning.
              </p>
            </div>
          </Reveal>

          <div className="mt-6 md:mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-3">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} delayMs={idx * 65}>
                  <div className="bento-card h-full p-4 md:p-6">
                    <div className="flex h-9 w-9 md:h-11 md:w-11 items-center justify-center rounded-xl bg-[#F5D328]/25 text-[#4B1D6E]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 md:mt-4 text-sm md:text-base font-bold text-[#2A1508]">
                      {feature.title}
                    </h3>
                    <p className="mt-1 md:mt-2 text-xs md:text-sm leading-relaxed text-[#6B5647] line-clamp-2 md:line-clamp-none">
                      {feature.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* How It Works / About Section */}
        <section
          id="about"
          className="border-t border-[#2A1508]/10 bg-[#FFFDF7]"
        >
          <div className="mx-auto max-w-7xl px-4 py-12 md:py-20 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex items-center justify-between gap-4 md:items-end">
                <div className="max-w-xl space-y-2">
                  <Badge variant="secondary" className="hidden md:inline-flex">
                    How It Works
                  </Badge>
                  <h2 className="text-xl md:text-3xl font-extrabold tracking-tight text-[#2A1508]">
                    <span className="md:hidden">Four steps to notes</span>
                    <span className="hidden md:inline">
                      From department to module in four steps
                    </span>
                  </h2>
                </div>
                <Link href="/subjects" className="shrink-0">
                  <Button variant="outline" size="sm" className="md:hidden gap-1">
                    Structure
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="outline" className="hidden md:inline-flex gap-2">
                    Browse Academic Structure
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Reveal>

            {/* Mobile Editorial Step List (Stitch UI) */}
            <ol className="mt-5 md:hidden rounded-2xl border border-[#2A1508]/12 bg-[#FBF5E0]/55 divide-y divide-[#2A1508]/10">
              {STEPS.map((item) => (
                <li key={item.step} className="p-3.5 flex items-center gap-3.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4B1D6E]/12 font-mono text-xs font-bold text-[#4B1D6E]">
                    {item.step}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-[#2A1508]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6B5647] truncate">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Desktop 4-Card Grid (Untouched) */}
            <div className="mt-10 hidden md:grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((item, idx) => (
                <Reveal key={item.step} delayMs={idx * 75}>
                  <div className="h-full rounded-2xl border border-[#2A1508]/10 bg-[#FBF5E0]/60 p-5 transition-colors hover:border-[#4B1D6E]/25">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#4B1D6E] font-mono text-xs font-bold text-[#F5D328]">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-base font-bold text-[#2A1508]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#6B5647]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
