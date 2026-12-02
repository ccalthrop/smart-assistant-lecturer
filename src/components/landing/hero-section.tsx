import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { GradingSpecimen } from "@/components/landing/grading-specimen";
import type { LandingHeroCopy } from "@/lib/i18n/landing";

interface HeroSectionProps {
  copy: LandingHeroCopy;
}

export function HeroSection({ copy }: HeroSectionProps) {
  const isIndonesian = copy.locale === "id";

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground">
      {/* Single-line Top Navigation (<= 64px height) */}
      <header className="h-16 border-b border-card-border bg-background/90 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between gap-4">
          {/* Brand Wordmark */}
          <Link
            href={isIndonesian ? "/" : "/en"}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect width="28" height="28" rx="7" fill="var(--brand-primary)" />
              <path
                d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="text-base font-bold tracking-tight text-foreground">
              {copy.nav.brand}
            </span>
          </Link>

          {/* Right Controls (Single Line) */}
          <nav className="flex items-center gap-3">
            {/* Language Switcher: ID / EN */}
            <div className="inline-flex items-center rounded-lg border border-card-border bg-card p-0.5 text-xs font-semibold">
              <Link
                href="/"
                className={`px-2 py-1 rounded-md transition-colors ${
                  isIndonesian
                    ? "bg-foreground text-background"
                    : "text-muted-text hover:text-foreground"
                }`}
              >
                ID
              </Link>
              <Link
                href="/en"
                className={`px-2 py-1 rounded-md transition-colors ${
                  !isIndonesian
                    ? "bg-foreground text-background"
                    : "text-muted-text hover:text-foreground"
                }`}
              >
                EN
              </Link>
            </div>

            <ThemeToggle />

            <Link
              href="/mahasiswa"
              className="hidden sm:inline-flex px-3 py-2 text-xs font-semibold text-muted-text hover:text-foreground transition-colors whitespace-nowrap"
            >
              {copy.nav.studentPortal}
            </Link>

            <Link
              href="/dosen"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <span>{copy.nav.startCta}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            </Link>
          </nav>
        </div>
      </header>

      {/* Asymmetric Split Hero (Fits Initial 100dvh Viewport) */}
      <main className="flex-1 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-6 pt-10 pb-12 lg:pt-12 lg:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Strict 4-Element Hero Stack */}
            <div className="lg:col-span-6 space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-primary font-semibold">
                {copy.hero.eyebrow}
              </p>

              <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight text-foreground leading-[1.1] pb-1">
                {copy.hero.headline}
              </h1>

              <p className="text-base text-muted-text leading-relaxed max-w-[52ch]">
                {copy.hero.subtext}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/dosen"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  <span>{copy.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={2} />
                </Link>

                <Link
                  href="/mahasiswa"
                  className="inline-flex items-center px-5 py-3 rounded-lg bg-card hover:bg-background text-foreground border border-card-border text-sm font-semibold transition-all active:scale-[0.98] whitespace-nowrap"
                >
                  {copy.hero.secondaryCta}
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Real-Case Product Specimen */}
            <div className="lg:col-span-6">
              <GradingSpecimen copy={copy.specimen} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
