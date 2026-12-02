"use client";

import { useState } from "react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./intelligence-section.css";

interface IntelligenceSectionProps {
  copy: LandingHeroCopy["intelligence"];
}

export function IntelligenceSection({ copy }: IntelligenceSectionProps) {
  const [gradingMode, setGradingMode] = useState<"partial" | "binary">("partial");
  const { rubricCard, partialCard, dualCard, logCard } = copy;

  return (
    <section
      id="intelligence"
      className="evaliene-intel-section"
      aria-labelledby="intelligence-title"
    >
      <div className="evaliene-intel-inner">
        <span className="evaliene-intel-spark" aria-hidden="true">
          ✳
        </span>

        <div className="evaliene-intel-eyebrow">{copy.eyebrow}</div>

        <div className="evaliene-intel-intro">
          <h2 id="intelligence-title" className="evaliene-intel-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-intel-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-intel-grid">
          {/* 01 / Rubric-based evaluation */}
          <article className="evaliene-intel-cell">
            <div>
              <div className="evaliene-intel-index">{rubricCard.index}</div>
              <h3>{rubricCard.title}</h3>
              <p className="evaliene-intel-cell-copy">{rubricCard.body}</p>
            </div>
            <div className="evaliene-intel-specimen">
              <div className="evaliene-intel-spec-head">
                <span>{rubricCard.specimenLabel}</span>
                <span>100%</span>
              </div>
              {rubricCard.criteria.map((c, idx) => (
                <div key={c.name} className="evaliene-intel-row">
                  <span>{c.name}</span>
                  <span className="evaliene-intel-row-right">
                    <span className="evaliene-intel-weight">{c.weight}</span>
                    <span
                      className={`evaliene-intel-tag ${idx === 1 ? "partial" : ""}`}
                    >
                      {c.status}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </article>

          {/* 02 / Interactive Partial Credit */}
          <article className="evaliene-intel-cell">
            <div>
              <div className="evaliene-intel-index">{partialCard.index}</div>
              <h3>{partialCard.title}</h3>
              <p className="evaliene-intel-cell-copy">{partialCard.body}</p>
            </div>
            <div className="evaliene-intel-specimen">
              <div className="evaliene-intel-spec-head">
                <span>{partialCard.answerLabel}</span>
                <div className="evaliene-intel-tabs" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={gradingMode === "partial"}
                    className={`evaliene-intel-tab ${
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
                    className={`evaliene-intel-tab ${
                      gradingMode === "binary" ? "active" : ""
                    }`}
                    onClick={() => setGradingMode("binary")}
                  >
                    {partialCard.toggleBinary}
                  </button>
                </div>
              </div>
              <pre className="evaliene-intel-code">{partialCard.answerCode}</pre>
              <div className="evaliene-intel-score-row">
                <span
                  className={`evaliene-intel-score-val ${
                    gradingMode === "binary" ? "binary" : ""
                  }`}
                >
                  {gradingMode === "partial"
                    ? partialCard.partialScore
                    : partialCard.binaryScore}
                </span>
                <p className="evaliene-intel-score-note">
                  {gradingMode === "partial"
                    ? partialCard.partialNote
                    : partialCard.binaryNote}
                </p>
              </div>
            </div>
          </article>

          {/* 03 / Essay & Code Assessment */}
          <article className="evaliene-intel-cell">
            <div>
              <div className="evaliene-intel-index">{dualCard.index}</div>
              <h3>{dualCard.title}</h3>
              <p className="evaliene-intel-cell-copy">{dualCard.body}</p>
            </div>
            <div className="evaliene-intel-specimen">
              <div className="evaliene-intel-spec-head">
                <span>{dualCard.specimenLabel}</span>
                <span>03</span>
              </div>
              {dualCard.modes.map((m) => (
                <div key={m.tag} className="evaliene-intel-mode-item">
                  <div className="evaliene-intel-mode-top">
                    <span className="evaliene-intel-tag">{m.tag}</span>
                    <span className="evaliene-intel-mode-title">{m.title}</span>
                  </div>
                  <p className="evaliene-intel-mode-detail">{m.detail}</p>
                </div>
              ))}
            </div>
          </article>

          {/* 04 / Transparent Evaluation Log */}
          <article className="evaliene-intel-cell">
            <div>
              <div className="evaliene-intel-index">{logCard.index}</div>
              <h3>{logCard.title}</h3>
              <p className="evaliene-intel-cell-copy">{logCard.body}</p>
            </div>
            <div className="evaliene-intel-specimen">
              <div className="evaliene-intel-spec-head">
                <span>{logCard.specimenLabel}</span>
                <span>CoT LOG</span>
              </div>
              {logCard.entries.map((entry) => (
                <div key={entry.step} className="evaliene-intel-log-entry">
                  <span className="evaliene-intel-log-step">{entry.step}</span>
                  <span>{entry.text}</span>
                </div>
              ))}
              <div className="evaliene-intel-log-foot">{logCard.footerStatus}</div>
            </div>
          </article>
        </div>

        <div className="evaliene-intel-closing">
          <div>
            <div className="evaliene-intel-closing-label">{copy.closingLabel}</div>
            <p className="evaliene-intel-closing-statement">
              {copy.closingStatement}
            </p>
          </div>
          <div className="evaliene-intel-closing-mark">
            <span /> {copy.closingMark}
          </div>
        </div>
      </div>
    </section>
  );
}
