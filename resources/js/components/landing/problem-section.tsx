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
      backdrop={
        <div className="evaliene-problem-mobile-wave" aria-hidden="true">
          <svg
            viewBox="0 0 400 150"
            preserveAspectRatio="none"
            className="evaliene-problem-mobile-wave-svg"
          >
            <path
              d="M 0 0 L 400 0 L 400 95 C 320 120, 220 135, 130 85 C 65 48, 25 22, 0 0 Z"
              fill="#111110"
            />
          </svg>
        </div>
      }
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
        backgroundImage: "/images/problem-closing-desk.jpg",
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
