"use client";

import type { CSSProperties } from "react";
import FlowArt, { FlowSection } from "@/components/ui/story-scroll";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./story-showcase-section.css";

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
  return (
    <FlowArt aria-label="Evaliene story scroll">
      {/* 03 — Soft Warm Stone (#eeece5) */}
      <FlowSection
        id="solutions"
        aria-label={solution.headlineLine1}
        style={
          {
            backgroundColor: "#eeece5",
            color: "#171715",
            "--story-line": "rgba(23, 23, 21, 0.22)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <hr className="evaliene-story-hr" />
          <h2 className="evaliene-story-h2">
            {solution.headlineLine1}
            <br />
            {solution.headlineLine2}
            <br />
            <em>{solution.headlineEmphasis}</em>
          </h2>
          <hr className="evaliene-story-hr" />
          <div className="evaliene-story-pillars">
            {solution.steps.map((step) => (
              <div key={step.num} className="evaliene-story-pillar">
                <h3>
                  {step.num} · {step.title.replace(/\.$/, "")}
                </h3>
                <p>{step.body}</p>
              </div>
            ))}
          </div>
          <hr className="evaliene-story-hr" />
          <p className="evaliene-story-manifesto">
            {solution.principleStatement}
          </p>
        </div>
      </FlowSection>

      {/* 04 — Deep Ink Obsidian (#171715) */}
      <FlowSection
        id="resources"
        aria-label={howItWorks.headlineLine1}
        style={
          {
            backgroundColor: "#171715",
            color: "#f6f4ee",
            "--story-line": "rgba(246, 244, 238, 0.26)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <hr className="evaliene-story-hr" />
          <h2 className="evaliene-story-h2">
            {howItWorks.headlineLine1}
            <br />
            {howItWorks.headlineLine2}
            <br />
            {howItWorks.headlineLine3Prefix} <em>{howItWorks.headlineEmphasis}</em>
          </h2>
          <hr className="evaliene-story-hr" />
          <div className="evaliene-story-pillars">
            {howItWorks.stages.map((stage) => (
              <div key={stage.num} className="evaliene-story-pillar">
                <h3>
                  {stage.num} · {stage.title.replace(/\.$/, "")}
                </h3>
                <p>{stage.body}</p>
              </div>
            ))}
          </div>
          <hr className="evaliene-story-hr" />
          <p className="evaliene-story-manifesto right">
            {howItWorks.bottomStatement}
          </p>
        </div>
      </FlowSection>

      {/* 05 — Academic Olive (#55594a) */}
      <FlowSection
        id="intelligence"
        aria-label={intelligence.headlineLine1}
        style={
          {
            backgroundColor: "#55594a",
            color: "#f6f4ee",
            "--story-line": "rgba(246, 244, 238, 0.28)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <hr className="evaliene-story-hr" />
          <h2 className="evaliene-story-h2">
            {intelligence.headlineLine1}
            <br />
            {intelligence.headlineLine2}
            <br />
            <em>{intelligence.headlineEmphasis}</em>
          </h2>
          <hr className="evaliene-story-hr" />
          <div className="evaliene-story-pillars">
            <div className="evaliene-story-pillar">
              <h3>{intelligence.rubricCard.title}</h3>
              <p>{intelligence.rubricCard.body}</p>
            </div>
            <div className="evaliene-story-pillar">
              <h3>{intelligence.partialCard.title}</h3>
              <p>{intelligence.partialCard.body}</p>
            </div>
            <div className="evaliene-story-pillar">
              <h3>{intelligence.dualCard.title}</h3>
              <p>{intelligence.dualCard.body}</p>
            </div>
            <div className="evaliene-story-pillar">
              <h3>{intelligence.logCard.title}</h3>
              <p>{intelligence.logCard.body}</p>
            </div>
          </div>
          <hr className="evaliene-story-hr" />
          <p className="evaliene-story-manifesto">
            {intelligence.closingStatement}
          </p>
        </div>
      </FlowSection>
    </FlowArt>
  );
}
