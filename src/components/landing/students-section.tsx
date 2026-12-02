import Link from "next/link";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./students-section.css";

interface StudentsSectionProps {
  copy: LandingHeroCopy["students"];
}

export function StudentsSection({ copy }: StudentsSectionProps) {
  const { portalCard } = copy;

  return (
    <section
      id="students"
      className="evaliene-students-section"
      aria-labelledby="students-title"
    >
      <div className="evaliene-students-inner">
        <span className="evaliene-students-spark" aria-hidden="true">
          ✳
        </span>

        <div className="evaliene-students-eyebrow">{copy.eyebrow}</div>

        <div className="evaliene-students-intro">
          <h2 id="students-title" className="evaliene-students-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-students-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-students-split">
          <aside
            className="evaliene-students-card"
            aria-label={portalCard.courseTitle}
          >
            <div className="evaliene-students-card-bar">
              <span className="evaliene-students-card-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>{portalCard.urlLabel}</span>
            </div>

            <div className="evaliene-students-card-head">
              <div>
                <div className="evaliene-students-course">
                  {portalCard.courseTitle}
                </div>
                <div className="evaliene-students-date">
                  {portalCard.submittedAt}
                </div>
              </div>
              <div className="evaliene-students-score-wrap">
                <div className="evaliene-students-score-label">
                  {portalCard.scoreLabel}
                </div>
                <div className="evaliene-students-score-num">
                  {portalCard.scoreValue}
                </div>
              </div>
            </div>

            <div className="evaliene-students-feedback">
              {portalCard.feedbackItems.map((item) => (
                <div key={item.aspect} className="evaliene-students-fb-item">
                  <div className="evaliene-students-fb-top">
                    <b>{item.aspect}</b>
                    <span
                      className={`evaliene-students-fb-badge ${
                        item.isImprove ? "improve" : ""
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p>{item.note}</p>
                </div>
              ))}
            </div>

            <div className="evaliene-students-card-foot">
              <Link href="/mahasiswa" className="evaliene-students-cta">
                {portalCard.portalCta} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </aside>

          <div className="evaliene-students-highlights">
            {copy.highlights.map((item) => (
              <article key={item.index} className="evaliene-students-hl">
                <div className="evaliene-students-hl-idx">{item.index}</div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="evaliene-students-closing">
          <div>
            <div className="evaliene-students-closing-label">
              {copy.closingLabel}
            </div>
            <p className="evaliene-students-closing-statement">
              {copy.closingStatement}
            </p>
          </div>
          <div className="evaliene-students-closing-mark">
            <span /> {copy.closingMark}
          </div>
        </div>
      </div>
    </section>
  );
}
