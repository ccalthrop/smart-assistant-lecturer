import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./problem-section.css";

interface ProblemSectionProps {
  copy: LandingHeroCopy["problem"];
}

export function ProblemSection({ copy }: ProblemSectionProps) {
  return (
    <section
      id="product"
      className="evaliene-problem-section"
      aria-labelledby="problem-title"
    >
      <div className="evaliene-problem-inner">
        <div className="evaliene-problem-eyebrow">{copy.eyebrow}</div>

        <div className="evaliene-problem-intro">
          <h2 id="problem-title" className="evaliene-problem-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2}
            <br />
            {copy.headlineLine3Prefix} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-problem-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-problem-rule" />

        <div className="evaliene-problem-issues">
          {copy.issues.map((issue) => (
            <article key={issue.number} className="evaliene-problem-issue">
              <div className="evaliene-problem-issue-number">{issue.number}</div>
              <h3>{issue.title}</h3>
              <p>{issue.body}</p>
            </article>
          ))}
        </div>

        <div className="evaliene-problem-closing">
          <div>
            <div className="evaliene-problem-closing-label">{copy.closingLabel}</div>
            <p className="evaliene-problem-closing-statement">
              {copy.closingStatement}
            </p>
          </div>
          <div className="evaliene-problem-closing-mark">
            <span /> {copy.closingMark}
          </div>
        </div>
      </div>
    </section>
  );
}
