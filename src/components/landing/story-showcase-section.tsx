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
      previewVariant: "identities",
    },
    {
      id: "resources",
      indexLabel: "04",
      category: isId ? "(Alur Kerja)" : "(Workflow)",
      headline: `${howItWorks.headlineLine1} ${howItWorks.headlineLine2} ${howItWorks.headlineLine3Prefix} ${howItWorks.headlineEmphasis}`,
      description: howItWorks.bottomStatement,
      previewVariant: "systems",
    },
    {
      id: "intelligence",
      indexLabel: "05",
      category: isId ? "(Kredit Parsial)" : "(Partial Credit)",
      headline: `${intelligence.headlineLine1} ${intelligence.headlineLine2} ${intelligence.headlineEmphasis}`,
      description: intelligence.partialCard.body,
      previewVariant: "guidelines",
    },
    {
      id: "reasoning",
      indexLabel: "06",
      category: isId ? "(Alasan Jelas)" : "(Reasoning)",
      headline: intelligence.closingStatement,
      description: intelligence.logCard.body,
      previewVariant: "toolkits",
    },
  ];

  return (
    <StickyServicesStack
      id="solutions"
      items={items}
      enableStackDimming
      animatePreviews
    />
  );
}
