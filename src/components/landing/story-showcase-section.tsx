"use client";

import { useState, type CSSProperties } from "react";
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
  const [gradingMode, setGradingMode] = useState<"partial" | "binary">("partial");
  const { rubricCard, partialCard, dualCard, logCard } = intelligence;

  return (
    <FlowArt aria-label="Evaliene workflow and evaluation intelligence">
      {/* Chapter 03: Soft Warm Stone (#eeece5) */}
      <FlowSection
        id="solutions"
        aria-label={solution.eyebrow}
        style={
          {
            backgroundColor: "#eeece5",
            color: "#171715",
            "--story-line": "rgba(23, 23, 21, 0.16)",
            "--story-card-bg": "rgba(255, 255, 255, 0.55)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <div>
            <div className="evaliene-story-eyebrow">{solution.eyebrow}</div>
            <div className="evaliene-story-head">
              <h2 className="evaliene-story-h2">
                {solution.headlineLine1}
                <br />
                {solution.headlineLine2} <em>{solution.headlineEmphasis}</em>
              </h2>
              <p className="evaliene-story-intro">{solution.introCopy}</p>
            </div>
          </div>

          <div className="evaliene-story-grid-3">
            {solution.steps.map((step) => (
              <article key={step.num} className="evaliene-story-col">
                <div>
                  <div className="evaliene-story-col-top">
                    <span>{step.label}</span>
                    <span className="evaliene-story-badge-num">{step.num}</span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
                <div className="evaliene-story-mini">
                  <div className="evaliene-story-mini-head">
                    <span>{step.miniLabel}</span>
                    <span>{step.num}</span>
                  </div>
                  {step.rows.map((row) => (
                    <div key={row.label} className="evaliene-story-mini-row">
                      <span>{row.label}</span>
                      <strong>{row.value}</strong>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="evaliene-story-foot">
            <div className="evaliene-story-foot-quote">
              {solution.principleStatement}
            </div>
            <span>03 / APPROACH</span>
          </div>
        </div>
      </FlowSection>

      {/* Chapter 04: Deep Ink Obsidian (#171715) */}
      <FlowSection
        id="resources"
        aria-label={howItWorks.eyebrow}
        style={
          {
            backgroundColor: "#171715",
            color: "#f6f4ee",
            "--story-line": "rgba(246, 244, 238, 0.18)",
            "--story-card-bg": "rgba(255, 255, 255, 0.05)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <div>
            <div className="evaliene-story-eyebrow">{howItWorks.eyebrow}</div>
            <div className="evaliene-story-head">
              <h2 className="evaliene-story-h2">
                {howItWorks.headlineLine1}
                <br />
                {howItWorks.headlineLine2}{" "}
                {howItWorks.headlineLine3Prefix} <em>{howItWorks.headlineEmphasis}</em>
              </h2>
              <p className="evaliene-story-intro">{howItWorks.introCopy}</p>
            </div>
          </div>

          <div className="evaliene-story-grid-3">
            {howItWorks.stages.map((stage) => (
              <article key={stage.num} className="evaliene-story-col">
                <div>
                  <div className="evaliene-story-col-top">
                    <span>{stage.index}</span>
                    <span className="evaliene-story-badge-num">{stage.num}</span>
                  </div>
                  <h3>{stage.title}</h3>
                  <p>{stage.body}</p>
                </div>
                <div className="evaliene-story-mini">
                  <div className="evaliene-story-mini-head">
                    <span>{stage.mockTitle}</span>
                    <span>{stage.num}</span>
                  </div>
                  {"rows" in stage &&
                    stage.rows.map((row) => (
                      <div key={row.label} className="evaliene-story-mini-row">
                        <span>{row.label}</span>
                        <strong>{row.value}</strong>
                      </div>
                    ))}
                  {"hasProgress" in stage && stage.hasProgress && (
                    <div className="evaliene-story-progress">
                      <span />
                    </div>
                  )}
                  {"scoreLabel" in stage && (
                    <div className="evaliene-story-mini-row">
                      <span>{stage.scoreLabel}</span>
                      <strong>85.0</strong>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="evaliene-story-foot">
            <div className="evaliene-story-foot-quote">
              {howItWorks.bottomStatement}
            </div>
            <span>04 / WORKFLOW</span>
          </div>
        </div>
      </FlowSection>

      {/* Chapter 05: Academic Olive (#55594a) */}
      <FlowSection
        id="intelligence"
        aria-label={intelligence.eyebrow}
        style={
          {
            backgroundColor: "#55594a",
            color: "#f6f4ee",
            "--story-line": "rgba(246, 244, 238, 0.22)",
            "--story-card-bg": "rgba(23, 23, 21, 0.16)",
          } as CSSProperties
        }
      >
        <div className="evaliene-story-inner">
          <div>
            <div className="evaliene-story-eyebrow">{intelligence.eyebrow}</div>
            <div className="evaliene-story-head">
              <h2 className="evaliene-story-h2">
                {intelligence.headlineLine1}
                <br />
                {intelligence.headlineLine2} <em>{intelligence.headlineEmphasis}</em>
              </h2>
              <p className="evaliene-story-intro">{intelligence.introCopy}</p>
            </div>
          </div>

          <div className="evaliene-story-grid-2">
            {/* 01 Rubric */}
            <article className="evaliene-story-cell">
              <div>
                <div className="evaliene-story-col-top">{rubricCard.index}</div>
                <h3>{rubricCard.title}</h3>
                <p>{rubricCard.body}</p>
              </div>
              <div className="evaliene-story-mini">
                <div className="evaliene-story-mini-head">
                  <span>{rubricCard.specimenLabel}</span>
                  <span>100%</span>
                </div>
                {rubricCard.criteria.map((c) => (
                  <div key={c.name} className="evaliene-story-mini-row">
                    <span>{c.name}</span>
                    <strong>
                      {c.weight} · {c.status}
                    </strong>
                  </div>
                ))}
              </div>
            </article>

            {/* 02 Interactive Partial Credit */}
            <article className="evaliene-story-cell">
              <div>
                <div className="evaliene-story-col-top">{partialCard.index}</div>
                <h3>{partialCard.title}</h3>
                <p>{partialCard.body}</p>
              </div>
              <div className="evaliene-story-mini">
                <div className="evaliene-story-mini-head">
                  <span>{partialCard.answerLabel}</span>
                  <div className="evaliene-story-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={gradingMode === "partial"}
                      className={`evaliene-story-tab ${
                        gradingMode === "partial" ? "active" : ""
                      }`}
                      onClick={() => setGradingMode("partial")}
                    >
                      {partialCard.togglePartial}
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={gradingMode === "binary"}
                      className={`evaliene-story-tab ${
                        gradingMode === "binary" ? "active" : ""
                      }`}
                      onClick={() => setGradingMode("binary")}
                    >
                      {partialCard.toggleBinary}
                    </button>
                  </div>
                </div>
                <pre className="evaliene-story-code">{partialCard.answerCode}</pre>
                <div className="evaliene-story-score">
                  <strong>
                    {gradingMode === "partial"
                      ? partialCard.partialScore
                      : partialCard.binaryScore}
                  </strong>
                  <p>
                    {gradingMode === "partial"
                      ? partialCard.partialNote
                      : partialCard.binaryNote}
                  </p>
                </div>
              </div>
            </article>

            {/* 03 Essay & Code */}
            <article className="evaliene-story-cell">
              <div>
                <div className="evaliene-story-col-top">{dualCard.index}</div>
                <h3>{dualCard.title}</h3>
                <p>{dualCard.body}</p>
              </div>
              <div className="evaliene-story-mini">
                {dualCard.modes.map((m) => (
                  <div key={m.tag} className="evaliene-story-mini-row">
                    <strong>{m.tag}</strong>
                    <span>{m.title}</span>
                  </div>
                ))}
              </div>
            </article>

            {/* 04 Evaluation Log */}
            <article className="evaliene-story-cell">
              <div>
                <div className="evaliene-story-col-top">{logCard.index}</div>
                <h3>{logCard.title}</h3>
                <p>{logCard.body}</p>
              </div>
              <div className="evaliene-story-mini">
                {logCard.entries.map((entry) => (
                  <div key={entry.step} className="evaliene-story-mini-row">
                    <strong>{entry.step}</strong>
                    <span>{entry.text}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>

          <div className="evaliene-story-foot">
            <div className="evaliene-story-foot-quote">
              {intelligence.closingStatement}
            </div>
            <span>05 / INTELLIGENCE</span>
          </div>
        </div>
      </FlowSection>
    </FlowArt>
  );
}
