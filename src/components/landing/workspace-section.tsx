"use client";

import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import { FlooWorkspaceStage } from "@/components/landing/floo-workspace-stage";

interface WorkspaceSectionProps {
  copy: LandingHeroCopy["workspace"];
}

export function WorkspaceSection({ copy }: WorkspaceSectionProps) {
  const isId = copy.eyebrow.toLowerCase().includes("ruang");

  return (
    <EditorialSection
      id="workspace"
      titleId="workspace-title"
      eyebrow=""
      ornament="stone-left"
      headline={
        <>
          {copy.headlineLine1}
          <br />
          {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
        </>
      }
      introCopy={copy.introCopy}
    >
      <FlooWorkspaceStage isId={isId} />
    </EditorialSection>
  );
}
