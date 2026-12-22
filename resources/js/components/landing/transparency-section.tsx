import { useState } from "react";
import { Link } from "@inertiajs/react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import { EditorialSection } from "@/components/landing/section-shell";
import "./transparency-section.css";
import "./students-section.css";

interface TransparencySectionProps {
  copy: LandingHeroCopy["transparency"];
  students: LandingHeroCopy["students"];
}

export function TransparencySection({
  copy,
  students,
}: TransparencySectionProps) {
  const [view, setView] = useState<"lecturer" | "student">("lecturer");
  const isId = copy.eyebrow.toLowerCase().includes("transparan");
  const { ledger } = copy;
  const { portalCard } = students;

  const activeItems =
    view === "lecturer"
      ? copy.pillars.map((p) => ({ index: p.index, title: p.title }))
      : students.highlights.map((h) => ({ index: h.index, title: h.title }));

  return (
    <EditorialSection
      id="transparency"
      titleId="transparency-title"
      eyebrow=""
      ornament="orbit-right"
      headline={
        isId ? (
          <>
            Transparan untuk pengajar.
            <br />
            Jelas untuk <em>siswa &amp; mahasiswa.</em>
          </>
        ) : (
          <>
            Transparent for educators.
            <br />
            Clear for <em>every student.</em>
          </>
        )
      }
      introCopy=""
    >
      <div className="evaliene-trust-split evaliene-trust-split--compact">
        <div className="evaliene-trust-left">
          <div
            className="evaliene-role-switch"
            role="tablist"
            aria-label={isId ? "Pilih tampilan peran" : "Select role view"}
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "lecturer"}
              className={view === "lecturer" ? "active" : ""}
              onClick={() => setView("lecturer")}
            >
              {isId ? "Pengajar · Audit" : "Educator · Audit"}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "student"}
              className={view === "student" ? "active" : ""}
              onClick={() => setView("student")}
            >
              {isId ? "Pelajar · Umpan Balik" : "Student · Feedback"}
            </button>
          </div>

          <div className="evaliene-trust-pillars evaliene-trust-pillars--compact">
            {activeItems.map((item) => (
              <article key={item.index} className="evaliene-trust-pillar">
                <span className="evaliene-trust-pillar-idx">{item.index}</span>
                <h3>{item.title}</h3>
              </article>
            ))}
          </div>

          <div className="evaliene-trust-actions">
            <Link
              href={
                view === "lecturer"
                  ? isId
                    ? "/dosen"
                    : "/en/login"
                  : isId
                    ? "/mahasiswa"
                    : "/en/student"
              }
              className="evaliene-students-cta"
            >
              {view === "lecturer"
                ? isId
                  ? "Buka Workspace Pengajar"
                  : "Open Educator Studio"
                : portalCard.portalCta}{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        {view === "lecturer" ? (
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
                <div
                  key={item.time + item.event}
                  className="evaliene-trust-trail-row"
                >
                  <span className="evaliene-trust-trail-time">{item.time}</span>
                  <span>{item.event}</span>
                </div>
              ))}
            </div>
          </aside>
        ) : (
          <aside
            id="students"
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
          </aside>
        )}
      </div>
    </EditorialSection>
  );
}
