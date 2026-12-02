import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import "./problem-section.css";

interface ProblemSectionProps {
  copy: LandingHeroCopy["problem"];
}

export function ProblemSection({ copy }: ProblemSectionProps) {
  return (
    <EditorialSection
      id="product"
      titleId="problem-title"
      eyebrow={copy.eyebrow}
      ornament="orbit-right"
      backdrop={<div className="evaliene-problem-shard" aria-hidden="true" />}
      headline={
        <>
          {copy.headlineLine1}
          <br />
          {copy.headlineLine2}
          <br />
          {copy.headlineLine3Prefix} <em>{copy.headlineEmphasis}</em>
        </>
      }
      introCopy={copy.introCopy}
      closing={{
        label: copy.closingLabel,
        statement: copy.closingStatement,
        mark: copy.closingMark,
      }}
    >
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
    </EditorialSection>
  );
}
