"use client";

import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { FlooWorkspaceStage } from "@/components/landing/floo-workspace-stage";
import "./landing-primitives.css";

interface WorkspaceSectionProps {
  copy: LandingHeroCopy["workspace"];
}

export function WorkspaceSection({ copy }: WorkspaceSectionProps) {
  const isId = copy.eyebrow.toLowerCase().includes("ruang");

  return (
    <section
      id="workspace"
      aria-label={isId ? "Ruang Kerja Evaliene" : "Evaliene Workspace"}
      className="evaliene-section evaliene-section--stone-left"
    >
      <div className="evaliene-section-inner">
        <FlooWorkspaceStage isId={isId} />
      </div>
    </section>
  );
}
