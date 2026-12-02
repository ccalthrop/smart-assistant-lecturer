import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./how-it-works-section.css";

interface HowItWorksSectionProps {
  copy: LandingHeroCopy["howItWorks"];
}

export function HowItWorksSection({ copy }: HowItWorksSectionProps) {
  const [stage1, stage2, stage3] = copy.stages;

  return (
    <section
      id="resources"
      className="evaliene-how-section"
      aria-labelledby="how-title"
    >
      <div className="evaliene-how-inner">
        <div className="evaliene-how-eyebrow">{copy.eyebrow}</div>

        <div className="evaliene-how-intro">
          <h2 id="how-title" className="evaliene-how-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2}
            <br />
            {copy.headlineLine3Prefix} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-how-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-how-workflow">
          <article className="evaliene-how-stage">
            <div className="evaliene-how-stage-index">
              <span>{stage1.index}</span>
              <b>{stage1.num}</b>
            </div>
            <h3>{stage1.title}</h3>
            <p>{stage1.body}</p>
            <div className="evaliene-how-mock">
              <div className="evaliene-how-mock-head">
                <span>{stage1.mockTitle}</span>
                <span>{stage1.num}</span>
              </div>
              {stage1.rows.map((row) => (
                <div key={row.label} className="evaliene-how-mock-line">
                  <span>{row.label}</span>
                  {row.isTag ? (
                    <span className="evaliene-how-tag">{row.value}</span>
                  ) : (
                    <strong>{row.value}</strong>
                  )}
                </div>
              ))}
            </div>
          </article>

          <div className="evaliene-how-connector" aria-hidden="true">
            →
          </div>

          <article className="evaliene-how-stage">
            <div className="evaliene-how-stage-index">
              <span>{stage2.index}</span>
              <b>{stage2.num}</b>
            </div>
            <h3>{stage2.title}</h3>
            <p>{stage2.body}</p>
            <div className="evaliene-how-mock">
              <div className="evaliene-how-mock-head">
                <span>{stage2.mockTitle}</span>
                <span>{stage2.num}</span>
              </div>
              {stage2.rows.map((row) => (
                <div key={row.label} className="evaliene-how-mock-line">
                  <span>{row.label}</span>
                  {row.isTag ? (
                    <span className="evaliene-how-tag">{row.value}</span>
                  ) : (
                    <strong>{row.value}</strong>
                  )}
                </div>
              ))}
              {stage2.hasProgress && (
                <div className="evaliene-how-progress">
                  <span />
                </div>
              )}
            </div>
          </article>

          <div className="evaliene-how-connector" aria-hidden="true">
            →
          </div>

          <article className="evaliene-how-stage">
            <div className="evaliene-how-stage-index">
              <span>{stage3.index}</span>
              <b>{stage3.num}</b>
            </div>
            <h3>{stage3.title}</h3>
            <p>{stage3.body}</p>
            <div className="evaliene-how-mock">
              <div className="evaliene-how-mock-head">
                <span>{stage3.mockTitle}</span>
                <span>{stage3.num}</span>
              </div>
              <div className="evaliene-how-result-score">
                — <small>{stage3.scoreLabel}</small>
              </div>
              <div className="evaliene-how-result-note">{stage3.scoreNote}</div>
            </div>
          </article>
        </div>

        <div className="evaliene-how-bottom">
          <div className="evaliene-how-bottom-copy">
            <div className="evaliene-how-bottom-label">{copy.bottomLabel}</div>
            <h3>{copy.bottomStatement}</h3>
          </div>
          <div className="evaliene-how-bottom-note">{copy.bottomNote}</div>
        </div>
      </div>
    </section>
  );
}
