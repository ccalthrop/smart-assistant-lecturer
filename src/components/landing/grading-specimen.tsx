"use client";

import { useState } from "react";
import { CheckCircle2, AlertTriangle, Terminal, FileCode2 } from "lucide-react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";

interface GradingSpecimenProps {
  copy: LandingHeroCopy["specimen"];
}

export function GradingSpecimen({ copy }: GradingSpecimenProps) {
  const [mode, setMode] = useState<"evaliene" | "binary">("evaliene");
  const active = mode === "evaliene" ? copy.evaliene : copy.binary;
  const isEvaliene = mode === "evaliene";

  return (
    <div className="bg-card border border-card-border rounded-2xl shadow-sm overflow-hidden">
      {/* Specimen Top Bar */}
      <div className="px-5 py-3.5 border-b border-card-border bg-background/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-text">
          <FileCode2 className="w-4 h-4 text-brand-primary shrink-0" strokeWidth={1.75} />
          <span className="truncate">{copy.headerTitle}</span>
        </div>

        {/* Interactive Mode Switcher */}
        <div
          className="inline-flex p-0.5 rounded-lg bg-background border border-card-border"
          role="tablist"
          aria-label="Grading mode comparison"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isEvaliene}
            onClick={() => setMode("evaliene")}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
              isEvaliene
                ? "bg-brand-primary text-white"
                : "text-muted-text hover:text-foreground"
            }`}
          >
            {copy.modeEvaliene}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isEvaliene}
            onClick={() => setMode("binary")}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
              !isEvaliene
                ? "bg-foreground text-background"
                : "text-muted-text hover:text-foreground"
            }`}
          >
            {copy.modeBinary}
          </button>
        </div>
      </div>

      {/* Specimen Body */}
      <div className="p-5 space-y-4">
        {/* Student Answer Code Block */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-muted-text font-mono">
            <span>{copy.studentLabel}</span>
            <span>{copy.answerLabel}</span>
          </div>
          <div className="bg-background border border-card-border rounded-xl p-3.5 font-mono text-xs leading-relaxed text-foreground overflow-x-auto">
            <code>
              <span className="text-muted-text">INSERT INTO</span> mahasiswa{" "}
              <span className="text-muted-text">VALUES</span> (
              <span className="underline decoration-amber-600/80 decoration-wavy underline-offset-4 font-semibold">
                12345
              </span>
              , &apos;Ali Hasan&apos;, &apos;Informatika&apos;, 2021, 3.75);
            </code>
          </div>
        </div>

        {/* Aspect Grading Row */}
        <div className="border border-card-border rounded-xl p-4 space-y-3 bg-background/40">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              {copy.aspectLabel}
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${
                  isEvaliene
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
                    : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25"
                }`}
              >
                {active.aspectBadge}
              </span>
              <span className="font-mono tabular-nums text-xs font-bold text-foreground">
                {active.aspectScore}
              </span>
            </div>
          </div>

          {/* CoT Reasoning Block */}
          <div className="pt-2.5 border-t border-card-border/70 space-y-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-text">
              <Terminal className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
              <span>{copy.cotLabel}</span>
            </div>
            <p className="text-xs leading-relaxed text-foreground/90">
              {active.cotText}
            </p>
          </div>
        </div>

        {/* Footer Score Comparison */}
        <div className="pt-3 border-t border-card-border flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {isEvaliene ? (
              <CheckCircle2
                className="w-4 h-4 text-brand-primary shrink-0"
                strokeWidth={1.75}
              />
            ) : (
              <AlertTriangle
                className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0"
                strokeWidth={1.75}
              />
            )}
            <span
              className={`text-xs font-semibold ${
                isEvaliene
                  ? "text-brand-primary"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {active.statusLabel}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-[11px] font-mono tabular-nums text-muted-text">
              {copy.lecturerTruthLabel}
            </span>
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-muted-text block">
                {copy.finalScoreLabel}
              </span>
              <span className="font-mono tabular-nums text-2xl font-extrabold text-foreground leading-none">
                {active.finalScore}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
