"use client";

import {
  StickyServicesStack,
  type ServiceStackItem,
} from "@/components/ui/sticky-services-stack";
import type { LandingHeroCopy } from "@/lib/i18n/landing";

interface StoryShowcaseSectionProps {
  solution: LandingHeroCopy["solution"];
  howItWorks: LandingHeroCopy["howItWorks"];
  intelligence: LandingHeroCopy["intelligence"];
}

export function StoryShowcaseSection({
  solution,
  howItWorks,
  intelligence,
}: StoryShowcaseSectionProps) {
  const isId = solution.steps[0]?.title.toLowerCase().includes("kunci");

  const items: ServiceStackItem[] = [
    {
      id: "solutions",
      indexLabel: "03",
      category: isId ? "(Kendali)" : "(Control)",
      headline: `${solution.headlineLine1} ${solution.headlineLine2} ${solution.headlineEmphasis}`,
      description: solution.principleStatement,
      customPreview: (
        <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#dedbd2] bg-[#fbfaf8] px-3.5 py-2.5 text-[11px] font-medium text-[#171715]">
          <span className="h-2 w-2 rounded-full bg-[#627e4a]" />
          <span>{isId ? "Kunci Jawaban Dosen" : "Instructor Key"}</span>
          <span className="text-[#8a897f]">→</span>
          <span className="rounded bg-[#eeece5] px-2 py-0.5 font-mono text-[10px] text-[#55594a]">
            {isId ? "100% Acuan Rubrik" : "100% Rubric-Grounded"}
          </span>
        </div>
      ),
    },
    {
      id: "resources",
      indexLabel: "04",
      category: isId ? "(Alur Kerja)" : "(Workflow)",
      headline: `${howItWorks.headlineLine1} ${howItWorks.headlineLine2} ${howItWorks.headlineLine3Prefix} ${howItWorks.headlineEmphasis}`,
      description: howItWorks.bottomStatement,
      customPreview: (
        <div className="inline-flex flex-wrap items-center gap-2.5 rounded-lg border border-[#d7d4ca] bg-[#f6f4ee] px-3.5 py-2.5 text-[11px] text-[#171715]">
          <span className="font-semibold">
            {isId ? "1. Pasang Rubrik" : "1. Set Rubric"}
          </span>
          <span className="text-[#8a897f]">→</span>
          <span className="font-semibold">
            {isId ? "2. Evaluasi" : "2. Assess"}
          </span>
          <span className="text-[#8a897f]">→</span>
          <span className="rounded-full bg-[#171715] px-2.5 py-0.5 text-[10px] font-semibold text-[#f6f4ee]">
            {isId ? "3. Rilis" : "3. Release"}
          </span>
        </div>
      ),
    },
    {
      id: "intelligence",
      indexLabel: "05",
      category: isId ? "(Kredit Parsial)" : "(Partial Credit)",
      headline: `${intelligence.headlineLine1} ${intelligence.headlineLine2} ${intelligence.headlineEmphasis}`,
      description: intelligence.partialCard.body,
      customPreview: (
        <div className="inline-flex flex-wrap items-center gap-3 rounded-lg border border-[#dedbd2] bg-[#fbfaf8] px-4 py-2.5 text-[11px]">
          <span className="rounded-full bg-[#efe3d8] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#8a5b3e]">
            {isId ? "Parsial: 50 / 100" : "Partial: 50 / 100"}
          </span>
          <span className="text-[#68645f]">
            {isId
              ? "Logika benar tetap dihargai meski salah kutip."
              : "Valid logic rewarded despite minor syntax slip."}
          </span>
        </div>
      ),
    },
    {
      id: "reasoning",
      indexLabel: "06",
      category: isId ? "(Alasan Jelas)" : "(Reasoning)",
      headline: intelligence.closingStatement,
      description: intelligence.logCard.body,
      customPreview: (
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-[#d7d4ca] bg-[#171715] px-3.5 py-2.5 text-[11px] text-[#f6f4ee]">
          <span className="h-2 w-2 rounded-full bg-[#8fa17f]" />
          <span className="font-mono text-[10.5px]">
            {isId
              ? "Log penalaran per aspek · Siap ditinjau dosen"
              : "Per-criterion reasoning log · Ready for review"}
          </span>
        </div>
      ),
    },
  ];

  return (
    <StickyServicesStack
      id="solutions"
      items={items}
      enableStackDimming
    />
  );
}
