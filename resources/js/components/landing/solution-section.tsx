import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import "./solution-section.css";

interface SolutionSectionProps {
  copy: LandingHeroCopy["solution"];
}

export function SolutionSection({ copy }: SolutionSectionProps) {
  return (
    <EditorialSection
      id="solutions"
      titleId="solution-title"
      eyebrow={copy.eyebrow}
      ornament="orbit-left"
      headline={
        <>
          {copy.headlineLine1}
          <br />
          {copy.headlineLine2}
          <br />
          <em>{copy.headlineEmphasis}</em>
        </>
      }
      introCopy={copy.introCopy}
    >
      <div className="evaliene-solution-process">
        {copy.steps.map((step) => (
          <article key={step.num} className="evaliene-solution-step">
            <div className="evaliene-solution-step-top">
              <span>{step.label}</span>
              <span className="evaliene-solution-step-symbol">{step.num}</span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
            <div className="evaliene-solution-mini-ui">
              <div className="evaliene-solution-mini-label">{step.miniLabel}</div>
              {step.rows.map((row) => (
                <div key={row.label} className="evaliene-solution-mini-row">
                  <span>{row.label}</span>
                  {row.isPill ? (
                    <span className="evaliene-solution-mini-pill">{row.value}</span>
                  ) : (
                    <strong>{row.value}</strong>
                  )}
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="evaliene-solution-principle">
        <div className="evaliene-solution-principle-copy">
          <div className="evaliene-solution-principle-label">
            {copy.principleLabel}
          </div>
          <h3>{copy.principleStatement}</h3>
        </div>
        <div className="evaliene-solution-principle-note">{copy.principleNote}</div>
      </div>
    </EditorialSection>
  );
}
