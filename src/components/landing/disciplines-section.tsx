"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Atom,
  BookOpenText,
  ChartLineUp,
  Code,
  Flask,
  Function as FunctionIcon,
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
  name: string;
  tag: string;
  topic: string;
  score: string;
  scoreNote: string;
  snippetLabel: string;
  snippet: string;
  aspects: { name: string; pts: string; reason: string; partial?: boolean }[];
}

const DATA: Record<Locale, DisciplineItem[]> = {
  id: [
    {
      id: "math",
      name: "Matematika",
      tag: "Matematika",
      topic: "Integral Tentu & Substitusi",
      score: "88",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Substitusi u = x² + 1 tepat (du = 2x dx), namun batas atas integral belum disubstitusi ke u.",
      aspects: [
        { name: "Substitusi & Turunan", pts: "40/40", reason: "Transformasi variabel u dan du/dx akurat." },
        { name: "Batas Integrasi", pts: "23/35", reason: "Alur benar; penalti parsial pada batas lama.", partial: true },
        { name: "Hasil Akhir", pts: "25/25", reason: "Evaluasi numerik konsisten." },
      ],
    },
    {
      id: "physics",
      name: "Fisika",
      tag: "Fisika",
      topic: "Kekekalan Momentum",
      score: "90",
      scoreNote: "Terverifikasi",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Persamaan m₁v₁ + m₂v₂ = (m₁ + m₂)v' diturunkan benar, dengan konversi satuan cm/s ke m/s.",
      aspects: [
        { name: "Model Tumbukan", pts: "45/45", reason: "Persamaan tak lenting sesuai kunci." },
        { name: "Satuan & Arah", pts: "25/30", reason: "Arah vektor tepat; pembulatan diterima.", partial: true },
        { name: "Interpretasi Fisis", pts: "20/25", reason: "Simpulan energi hilang akurat." },
      ],
    },
    {
      id: "chemistry",
      name: "Kimia",
      tag: "Kimia",
      topic: "Stoikiometri Reaksi",
      score: "85",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Reaksi setara (2H₂ + O₂ → 2H₂O), mol H₂ dihitung benar, namun massa produk memakai mol berlebih.",
      aspects: [
        { name: "Penyetaraan Reaksi", pts: "35/35", reason: "Koefisien kedua sisi seimbang." },
        { name: "Pereaksi Pembatas", pts: "25/35", reason: "Mol awal benar; keliru memilih pembatas.", partial: true },
        { name: "Konversi Massa", pts: "25/30", reason: "Mr dan satuan gram konsisten." },
      ],
    },
    {
      id: "language",
      name: "Bahasa & Sastra",
      tag: "Bahasa & Sastra",
      topic: "Analisis Retorika & Tesis",
      score: "92",
      scoreNote: "Terverifikasi",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Tesis langsung menjawab topik di paragraf pembuka dengan dua kutipan pembanding yang relevan.",
      aspects: [
        { name: "Kejelasan Tesis", pts: "35/35", reason: "Argumen fokus hingga simpulan." },
        { name: "Bukti Tekstual", pts: "32/35", reason: "Kutipan tepat; transisi bisa diperhalus.", partial: true },
        { name: "Diksi & Ejaan", pts: "25/30", reason: "Kalimat efektif dan baku." },
      ],
    },
    {
      id: "economics",
      name: "Ekonomi & Sosial",
      tag: "Ekonomi",
      topic: "Elastisitas & Subsidi",
      score: "86",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Pergeseran kurva penawaran dijelaskan logis, namun asumsi ceteris paribus belum tertulis eksplisit.",
      aspects: [
        { name: "Logika Kausalitas", pts: "40/40", reason: "Hubungan insentif dan harga tepat." },
        { name: "Asumsi Model", pts: "21/30", reason: "Indikator lengkap; batasan perlu rinci.", partial: true },
        { name: "Rekomendasi", pts: "25/30", reason: "Ditopang data studi kasus." },
      ],
    },
    {
      id: "coding",
      name: "Informatika & Koding",
      tag: "Informatika",
      topic: "Kueri Relasional & Logika",
      score: "88",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban",
      snippet: "Logika JOIN dan agregasi GROUP BY akurat; kekeliruan minor tanda kutip pada literal string.",
      aspects: [
        { name: "Struktur & Relasi", pts: "45/45", reason: "JOIN dan agregasi sesuai kunci." },
        { name: "Sintaks & Detail", pts: "23/35", reason: "Struktur valid; penalti kutip minor.", partial: true },
        { name: "Kesesuaian Output", pts: "20/20", reason: "Kolom keluaran lengkap." },
      ],
    },
  ],
  en: [
    {
      id: "math",
      name: "Mathematics",
      tag: "Mathematics",
      topic: "Definite Integrals",
      score: "88",
      scoreNote: "Partial Credit",
      snippetLabel: "Response excerpt",
      snippet: "Substitution u = x² + 1 is valid (du = 2x dx), though upper integration bounds were not transformed.",
      aspects: [
        { name: "Substitution & du/dx", pts: "40/40", reason: "Variable transform matches key." },
        { name: "Integration Bounds", pts: "23/35", reason: "Core integration valid; bounds unscaled.", partial: true },
        { name: "Simplification", pts: "25/25", reason: "Numerical result consistent." },
      ],
    },
    {
      id: "physics",
      name: "Physics",
      tag: "Physics",
      topic: "Conservation of Momentum",
      score: "90",
      scoreNote: "Verified",
      snippetLabel: "Response excerpt",
      snippet: "Equation m₁v₁ + m₂v₂ = (m₁ + m₂)v' derived cleanly with cm/s converted to m/s.",
      aspects: [
        { name: "Collision Model", pts: "45/45", reason: "Inelastic setup matches key." },
        { name: "Units & Vector Sign", pts: "25/30", reason: "Directions consistent; rounding accepted.", partial: true },
        { name: "Interpretation", pts: "20/25", reason: "Energy loss conclusion accurate." },
      ],
    },
    {
      id: "chemistry",
      name: "Chemistry",
      tag: "Chemistry",
      topic: "Stoichiometry & Yield",
      score: "85",
      scoreNote: "Partial Credit",
      snippetLabel: "Response excerpt",
      snippet: "Reaction balanced (2H₂ + O₂ → 2H₂O) and moles computed, but mass used excess reagent.",
      aspects: [
        { name: "Reaction Balancing", pts: "35/35", reason: "Coefficients balanced on both sides." },
        { name: "Limiting Reagent", pts: "25/35", reason: "Mole setup valid; wrong limiting pick.", partial: true },
        { name: "Mass Conversion", pts: "25/30", reason: "Molar mass applied consistently." },
      ],
    },
    {
      id: "language",
      name: "Language & Literature",
      tag: "Literature",
      topic: "Rhetorical Analysis",
      score: "92",
      scoreNote: "Verified",
      snippetLabel: "Response excerpt",
      snippet: "Central thesis addresses the prompt in paragraph one, backed by two relevant citations.",
      aspects: [
        { name: "Thesis Clarity", pts: "35/35", reason: "Claim focused through conclusion." },
        { name: "Textual Evidence", pts: "32/35", reason: "Citations fit; transitions slightly abrupt.", partial: true },
        { name: "Diction & Mechanics", pts: "25/30", reason: "Clear academic register." },
      ],
    },
    {
      id: "economics",
      name: "Economics & Social",
      tag: "Economics",
      topic: "Elasticity & Policy",
      score: "86",
      scoreNote: "Partial Credit",
      snippetLabel: "Response excerpt",
      snippet: "Supply-curve shift explained logically, though ceteris paribus bounds were left implicit.",
      aspects: [
        { name: "Causal Reasoning", pts: "40/40", reason: "Incentive and price link accurate." },
        { name: "Model Assumptions", pts: "21/30", reason: "Indicators present; bounds implicit.", partial: true },
        { name: "Recommendation", pts: "25/30", reason: "Grounded in case figures." },
      ],
    },
    {
      id: "coding",
      name: "Computer Science",
      tag: "Comp. Science",
      topic: "Relational Queries",
      score: "88",
      scoreNote: "Partial Credit",
      snippetLabel: "Response excerpt",
      snippet: "JOIN logic and GROUP BY aggregation are sound; minor missing quotes around a string literal.",
      aspects: [
        { name: "Logic & Relations", pts: "45/45", reason: "Join predicates match answer key." },
        { name: "Syntax & Notation", pts: "23/35", reason: "Structure valid; unquoted literal.", partial: true },
        { name: "Output Match", pts: "20/20", reason: "All required fields present." },
      ],
    },
  ],
};

const ICONS: Record<string, typeof Atom> = {
  math: FunctionIcon,
  physics: Atom,
  chemistry: Flask,
  language: BookOpenText,
  economics: ChartLineUp,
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
        return {
          id: item.id,
          title: item.topic,
          subtitle: item.name,
          renderContent: () => (
            <div className="evaliene-spatial-card-top-wrap">
              <div className="evaliene-spatial-card-top">
                <div>
                  <div className="evaliene-spatial-tag-row">
                    <Icon size={15} weight="duotone" aria-hidden="true" />
                    <span>{item.tag}</span>
                  </div>
                  <div className="evaliene-spatial-topic">{item.topic}</div>
                </div>
                <div className="evaliene-spatial-score">
                  <strong>{item.score}</strong>
                  <span>{item.scoreNote}</span>
                </div>
              </div>

              <div className="evaliene-spatial-snippet">
                <div className="evaliene-spatial-snippet-label">
                  {item.snippetLabel}
                </div>
                <p>{item.snippet}</p>
              </div>

              <div className="evaliene-spatial-aspects">
                {item.aspects.map((aspect) => (
                  <div key={aspect.name} className="evaliene-spatial-aspect">
                    <div className="evaliene-spatial-aspect-top">
                      <b>{aspect.name}</b>
                      <span
                        className={`evaliene-spatial-aspect-pts ${
                          aspect.partial ? "partial" : ""
                        }`}
                      >
                        {aspect.pts}
                      </span>
                    </div>
                    <p>{aspect.reason}</p>
                  </div>
                ))}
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
          <div
            className="evaliene-disciplines-pills"
            role="tablist"
            aria-label={
              isId ? "Pilih bidang pelajaran" : "Select subject discipline"
            }
          >
            {items.map((item, idx) => {
              const Icon = ICONS[item.id] ?? Atom;
              const isActive = idx === activeIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`evaliene-discipline-pill ${isActive ? "active" : ""}`}
                  onClick={() => selectWithScroll(idx)}
                >
                  <Icon
                    size={16}
                    weight={isActive ? "duotone" : "light"}
                    aria-hidden="true"
                  />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>

          <SpatialCardCarousel
            items={spatialItems}
            activeIndex={activeIndex}
            autoPlay={false}
            onActiveChange={(idx) => selectWithScroll(idx)}
            ariaLabel={
              isId
                ? "Pratinjau rubrik lintas mata pelajaran"
                : "Cross-discipline rubric showcase"
            }
          />
        </div>
      </div>
    </EditorialSection>
  );
}
