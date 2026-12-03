"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Atom,
  BookOpenText,
  Brain,
  ChartLineUp,
  Code,
  Dna,
  Flask,
  Function as FunctionIcon,
  Scales,
  Scroll,
} from "@phosphor-icons/react";
import { EditorialSection } from "@/components/landing/section-shell";
import {
  SpatialCardCarousel,
  type SpatialCardItem,
} from "@/components/ui/spatial-card-carousel";
import type { Locale } from "@/lib/i18n/landing";
import "./disciplines-section.css";

interface DisciplinesSectionProps {
  locale: Locale;
}

interface DisciplineItem {
  id: string;
  code: string;
  cluster: string;
  name: string;
  line: string;
  bg: string;
  ink: string;
  muted: string;
  border: string;
}

const PALETTE: Record<
  string,
  { bg: string; ink: string; muted: string; border: string }
> = {
  math: {
    bg: "#ebe5d8",
    ink: "#171715",
    muted: "#5f5c54",
    border: "rgba(23, 23, 21, 0.14)",
  },
  physics: {
    bg: "#1b1b18",
    ink: "#f6f4ee",
    muted: "#b5b0a5",
    border: "rgba(246, 244, 238, 0.16)",
  },
  chemistry: {
    bg: "#dce2d5",
    ink: "#171715",
    muted: "#4d5644",
    border: "rgba(23, 23, 21, 0.14)",
  },
  biology: {
    bg: "#5f6750",
    ink: "#f6f4ee",
    muted: "#dce2d4",
    border: "rgba(246, 244, 238, 0.18)",
  },
  language: {
    bg: "#fbfaf8",
    ink: "#171715",
    muted: "#77766f",
    border: "rgba(50, 45, 39, 0.15)",
  },
  history: {
    bg: "#d29d7f",
    ink: "#1c1612",
    muted: "#4f3628",
    border: "rgba(28, 22, 18, 0.16)",
  },
  economics: {
    bg: "#e5dfd0",
    ink: "#171715",
    muted: "#5e5b52",
    border: "rgba(23, 23, 21, 0.14)",
  },
  law: {
    bg: "#2b2723",
    ink: "#f6f4ee",
    muted: "#c8bfb4",
    border: "rgba(246, 244, 238, 0.16)",
  },
  psychology: {
    bg: "#eadad0",
    ink: "#171715",
    muted: "#6b5042",
    border: "rgba(23, 23, 21, 0.14)",
  },
  coding: {
    bg: "#3f4638",
    ink: "#f6f4ee",
    muted: "#ccd4c3",
    border: "rgba(246, 244, 238, 0.16)",
  },
};

const DATA: Record<Locale, Omit<DisciplineItem, "bg" | "ink" | "muted" | "border">[]> = {
  id: [
    {
      id: "math",
      code: "01",
      cluster: "SAINS EKSAKTA",
      name: "Matematika",
      line: "Pembuktian langkah demi langkah dengan kredit parsial yang adil.",
    },
    {
      id: "physics",
      code: "02",
      cluster: "SAINS EKSAKTA",
      name: "Fisika",
      line: "Penurunan rumus, konsistensi satuan, dan penalaran fisis.",
    },
    {
      id: "chemistry",
      code: "03",
      cluster: "SAINS EKSAKTA",
      name: "Kimia",
      line: "Stoikiometri, penyetaraan reaksi, dan analisis laporan lab.",
    },
    {
      id: "biology",
      code: "04",
      cluster: "ILMU HAYATI",
      name: "Biologi",
      line: "Analisis eksperimen, mekanisme hayati, dan uraian konsep.",
    },
    {
      id: "language",
      code: "05",
      cluster: "HUMANIORA",
      name: "Bahasa & Sastra",
      line: "Tesis, kekuatan argumen, dan ketepatan telaah teks.",
    },
    {
      id: "history",
      code: "06",
      cluster: "HUMANIORA",
      name: "Sejarah & Sosiologi",
      line: "Sintesis sumber, kronologi kausal, dan esai analitis.",
    },
    {
      id: "economics",
      code: "07",
      cluster: "SOSIAL & BISNIS",
      name: "Ekonomi & Bisnis",
      line: "Studi kasus kebijakan, interpretasi data, dan model pasar.",
    },
    {
      id: "law",
      code: "08",
      cluster: "SOSIAL & HUKUM",
      name: "Hukum & PPKn",
      line: "Argumentasi yuridis, analisis pasal, dan ketepatan dasar hukum.",
    },
    {
      id: "psychology",
      code: "09",
      cluster: "PERILAKU",
      name: "Psikologi & Edukasi",
      line: "Telaah kasus perilaku dan penerapan kerangka teori.",
    },
    {
      id: "coding",
      code: "10",
      cluster: "KOMPUTASI",
      name: "Informatika & Koding",
      line: "Logika algoritma, kueri SQL, dan toleransi sintaks minor.",
    },
  ],
  en: [
    {
      id: "math",
      code: "01",
      cluster: "EXACT SCIENCES",
      name: "Mathematics",
      line: "Step-by-step proofs graded with fair partial credit.",
    },
    {
      id: "physics",
      code: "02",
      cluster: "EXACT SCIENCES",
      name: "Physics",
      line: "Derivations, unit consistency, and physical reasoning.",
    },
    {
      id: "chemistry",
      code: "03",
      cluster: "EXACT SCIENCES",
      name: "Chemistry",
      line: "Stoichiometry, reaction balancing, and lab analysis.",
    },
    {
      id: "biology",
      code: "04",
      cluster: "LIFE SCIENCES",
      name: "Biology",
      line: "Experimental reasoning, pathways, and structured responses.",
    },
    {
      id: "language",
      code: "05",
      cluster: "HUMANITIES",
      name: "Language & Literature",
      line: "Thesis clarity, textual evidence, and rhetorical depth.",
    },
    {
      id: "history",
      code: "06",
      cluster: "HUMANITIES",
      name: "History & Sociology",
      line: "Source synthesis, causal arguments, and analytical essays.",
    },
    {
      id: "economics",
      code: "07",
      cluster: "SOCIAL & BUSINESS",
      name: "Economics & Business",
      line: "Policy case studies, data interpretation, and market logic.",
    },
    {
      id: "law",
      code: "08",
      cluster: "LAW & CIVICS",
      name: "Law & Civics",
      line: "Legal reasoning, statutory analysis, and case application.",
    },
    {
      id: "psychology",
      code: "09",
      cluster: "BEHAVIORAL",
      name: "Psychology",
      line: "Behavioral case review grounded in theoretical frameworks.",
    },
    {
      id: "coding",
      code: "10",
      cluster: "COMPUTING",
      name: "Computer Science",
      line: "Algorithms, SQL queries, and tolerance for minor syntax slips.",
    },
  ],
};

const ICONS: Record<string, typeof Atom> = {
  math: FunctionIcon,
  physics: Atom,
  chemistry: Flask,
  biology: Dna,
  language: BookOpenText,
  history: Scroll,
  economics: ChartLineUp,
  law: Scales,
  psychology: Brain,
  coding: Code,
};

export function DisciplinesSection({ locale }: DisciplinesSectionProps) {
  const items = DATA[locale];
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const isId = locale === "id";

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => {
      if (window.innerWidth <= 850) return;
      const rect = track.getBoundingClientRect();
      const maxScroll = track.offsetHeight - window.innerHeight;
      if (maxScroll <= 0) return;

      const progress = Math.min(1, Math.max(0, -rect.top / maxScroll));
      const nextIdx = Math.min(
        items.length - 1,
        Math.floor(progress * items.length)
      );
      setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [items.length]);

  const selectWithScroll = (idx: number) => {
    setActiveIndex(idx);
    const track = trackRef.current;
    if (!track || window.innerWidth <= 850) return;
    const maxScroll = track.offsetHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const targetProgress = (idx + 0.35) / items.length;
    const top = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: top + targetProgress * maxScroll,
      behavior: "smooth",
    });
  };

  const spatialItems: SpatialCardItem[] = useMemo(
    () =>
      items.map((item) => {
        const Icon = ICONS[item.id] ?? Atom;
        const theme = PALETTE[item.id] ?? PALETTE.language;
        return {
          id: item.id,
          title: item.name,
          subtitle: item.cluster,
          renderContent: () => (
            <div
              className="evaliene-discipline-minimal"
              style={{
                background: theme.bg,
                color: theme.ink,
                boxShadow: `inset 0 0 0 1px ${theme.border}`,
              }}
            >
              <div
                className="evaliene-discipline-minimal-kicker"
                style={{ color: theme.muted }}
              >
                <span>{item.cluster}</span>
                <span>{item.code}</span>
              </div>

              <div
                className="evaliene-discipline-minimal-emblem"
                style={{ color: theme.ink }}
                aria-hidden="true"
              >
                <Icon
                  weight="duotone"
                  className="evaliene-discipline-minimal-icon"
                />
              </div>

              <div>
                <h3
                  className="evaliene-discipline-minimal-title"
                  style={{ color: theme.ink }}
                >
                  {item.name}
                </h3>
                <p
                  className="evaliene-discipline-minimal-line"
                  style={{ color: theme.muted }}
                >
                  {item.line}
                </p>
              </div>
            </div>
          ),
        };
      }),
    [items]
  );

  return (
    <EditorialSection
      id="disciplines"
      titleId="disciplines-title"
      eyebrow=""
      ornament="orbit-left"
      headline={
        isId ? (
          <>
            Dari fisika
            <br />
            hingga <em>sastra.</em>
          </>
        ) : (
          <>
            From physics
            <br />
            to <em>literature.</em>
          </>
        )
      }
      introCopy=""
    >
      <div ref={trackRef} className="evaliene-disciplines-track">
        <div className="evaliene-disciplines-sticky">
          <SpatialCardCarousel
            items={spatialItems}
            activeIndex={activeIndex}
            autoPlay={false}
            onActiveChange={(idx) => selectWithScroll(idx)}
            ariaLabel={
              isId
                ? "Bidang pelajaran dan mata kuliah yang didukung"
                : "Supported academic disciplines"
            }
          />
          <div className="evaliene-disciplines-mobile-nav">
            <button
              type="button"
              className="evaliene-disciplines-mobile-btn"
              aria-label={isId ? "Bidang sebelumnya" : "Previous discipline"}
              onClick={() =>
                selectWithScroll((activeIndex - 1 + items.length) % items.length)
              }
            >
              ←
            </button>
            <span className="evaliene-disciplines-mobile-count">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              className="evaliene-disciplines-mobile-btn"
              aria-label={isId ? "Bidang berikutnya" : "Next discipline"}
              onClick={() => selectWithScroll((activeIndex + 1) % items.length)}
            >
              →
            </button>
          </div>
        </div>
      </div>
    </EditorialSection>
  );
}
