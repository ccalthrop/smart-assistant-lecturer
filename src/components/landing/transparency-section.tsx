import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import "./transparency-section.css";

interface TransparencySectionProps {
  copy: LandingHeroCopy["transparency"];
}

export function TransparencySection({ copy }: TransparencySectionProps) {
  const { ledger } = copy;

  return (
    <EditorialSection
      id="transparency"
      titleId="transparency-title"
      eyebrow={copy.eyebrow}
      ornament="orbit-right"
      headline={
        <>
          {copy.headlineLine1}
          <br />
          {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
        </>
      }
      introCopy={copy.introCopy}
      closing={{
        label: copy.closingLabel,
        statement: copy.closingStatement,
        mark: copy.closingMark,
      }}
    >
      <div className="evaliene-trust-split">
        <div className="evaliene-trust-pillars">
          {copy.pillars.map((pillar) => (
            <article key={pillar.index} className="evaliene-trust-pillar">
              <div className="evaliene-trust-pillar-idx">{pillar.index}</div>
              <h3>{pillar.title}</h3>
              <p>{pillar.body}</p>
            </article>
          ))}
        </div>

        <aside
          className="evaliene-trust-ledger"
          aria-label={ledger.headerTag}
        >
          <div className="evaliene-trust-ledger-top">
            <div>
              <div className="evaliene-trust-ledger-tag">
                {ledger.headerTag}
              </div>
              <div className="evaliene-trust-ledger-student">
                {ledger.studentMeta}
              </div>
            </div>
            <div className="evaliene-trust-ledger-score-box">
              <div className="evaliene-trust-ledger-score">
                {ledger.finalScore}
              </div>
              <div className="evaliene-trust-ledger-status">
                {ledger.statusBadge}
              </div>
            </div>
          </div>

          <div className="evaliene-trust-aspects">
            {ledger.aspects.map((aspect) => (
              <div key={aspect.name} className="evaliene-trust-aspect">
                <div className="evaliene-trust-aspect-head">
                  <b>{aspect.name}</b>
                  <span
                    className={`evaliene-trust-aspect-score ${
                      aspect.isPartial ? "partial" : ""
                    }`}
                  >
                    {aspect.score}
                  </span>
                </div>
                <p>{aspect.reason}</p>
              </div>
            ))}
          </div>

          <div className="evaliene-trust-trail">
            {ledger.auditTrail.map((item) => (
              <div key={item.time + item.event} className="evaliene-trust-trail-row">
                <span className="evaliene-trust-trail-time">{item.time}</span>
                <span>{item.event}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </EditorialSection>
  );
}
