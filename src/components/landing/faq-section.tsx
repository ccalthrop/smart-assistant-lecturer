"use client";

import { useState } from "react";
import type { LandingHeroCopy } from "@/lib/i18n/landing";
import "./faq-section.css";

interface FaqSectionProps {
  copy: LandingHeroCopy["faq"];
}

export function FaqSection({ copy }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="pricing"
      className="evaliene-faq-section"
      aria-labelledby="faq-title"
    >
      <div className="evaliene-faq-inner">
        <div>
          <div className="evaliene-faq-eyebrow">{copy.eyebrow}</div>
          <h2 id="faq-title" className="evaliene-faq-h2">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2} <em>{copy.headlineEmphasis}</em>
          </h2>
          <p className="evaliene-faq-intro-copy">{copy.introCopy}</p>
        </div>

        <div className="evaliene-faq-list">
          {copy.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.num} className="evaliene-faq-item">
                <button
                  type="button"
                  className="evaliene-faq-trigger"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                >
                  <span className="evaliene-faq-num">{item.num}</span>
                  <span className="evaliene-faq-question">{item.question}</span>
                  <span className="evaliene-faq-icon" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div className="evaliene-faq-answer-wrap">
                    <p className="evaliene-faq-answer">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
