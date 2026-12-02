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
        <div className="evaliene-problem-shard" aria-hidden="true">
          <svg
            viewBox="0 0 800 420"
            preserveAspectRatio="none"
            className="evaliene-problem-shard-svg"
          >
            <defs>
              <linearGradient id="stoneBridgeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1c1b19" />
                <stop offset="55%" stopColor="#121211" />
                <stop offset="100%" stopColor="#090908" />
              </linearGradient>
            </defs>
            <path
              d="M 160 0 L 800 0 L 800 110 C 660 118, 520 215, 360 285 C 210 350, 95 310, 45 235 C 12 185, 95 85, 160 0 Z"
              fill="url(#stoneBridgeGrad)"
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
