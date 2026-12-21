import type { ReactNode } from "react";
import "./landing-primitives.css";

export type SectionOrnament = "orbit-right" | "orbit-left" | "stone-left" | "none";

interface EditorialSectionProps {
  id: string;
  titleId: string;
  eyebrow: string;
  headline: ReactNode;
  introCopy: string;
  ornament?: SectionOrnament;
  showSpark?: boolean;
  closing?: {
    label: string;
    statement: string;
    mark: string;
    backgroundImage?: string;
  };
  backdrop?: ReactNode;
  children: ReactNode;
}

export function EditorialSection({
  id,
  titleId,
  eyebrow,
  headline,
  introCopy,
  ornament = "none",
  showSpark = false,
  closing,
  backdrop,
  children,
}: EditorialSectionProps) {
  const ornamentClass =
    ornament === "none" ? "" : `evaliene-section--${ornament}`;

  return (
    <section
      id={id}
      className={`evaliene-section ${ornamentClass}`}
      aria-labelledby={titleId}
    >
      {backdrop}
      <div className="evaliene-section-inner">
        {showSpark && (
          <span className="evaliene-section-spark" aria-hidden="true">
            ✳
          </span>
        )}

        {eyebrow && <div className="evaliene-section-eyebrow">{eyebrow}</div>}

        <div className="evaliene-section-intro">
          <h2 id={titleId} className="evaliene-section-h2">
            {headline}
          </h2>
          {introCopy && (
            <p className="evaliene-section-intro-copy">{introCopy}</p>
          )}
        </div>

        {children}

        {closing && closing.statement && (
          <div
            className={`evaliene-section-closing${
              closing.backgroundImage ? " evaliene-section-closing--with-bg" : ""
            }`}
          >
            {closing.backgroundImage && (
              <div
                className="evaliene-section-closing-bg"
                aria-hidden="true"
                style={{ backgroundImage: `url(${closing.backgroundImage})` }}
              />
            )}
            <div className="evaliene-section-closing-content">
              {closing.label && (
                <div className="evaliene-section-closing-label">
                  {closing.label}
                </div>
              )}
              <p className="evaliene-section-closing-statement">
                {closing.statement}
              </p>
            </div>
            {closing.mark && (
              <div className="evaliene-section-closing-mark">
                <span /> {closing.mark}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
