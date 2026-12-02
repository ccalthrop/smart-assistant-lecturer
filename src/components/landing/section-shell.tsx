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

        <div className="evaliene-section-eyebrow">{eyebrow}</div>

        <div className="evaliene-section-intro">
          <h2 id={titleId} className="evaliene-section-h2">
            {headline}
          </h2>
          <p className="evaliene-section-intro-copy">{introCopy}</p>
        </div>

        {children}

        {closing && (
          <div className="evaliene-section-closing">
            <div>
              <div className="evaliene-section-closing-label">
                {closing.label}
              </div>
              <p className="evaliene-section-closing-statement">
                {closing.statement}
              </p>
            </div>
            <div className="evaliene-section-closing-mark">
              <span /> {closing.mark}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
