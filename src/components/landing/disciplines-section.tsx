"use client";

import { useState } from "react";
import {
  Atom,
  BookOpenText,
  ChartLineUp,
  Code,
  Flask,
  Function as FunctionIcon,
} from "@phosphor-icons/react";
import { EditorialSection } from "@/components/landing/section-shell";
import type { Locale } from "@/lib/i18n/landing";
import "./disciplines-section.css";

interface DisciplinesSectionProps {
  locale: Locale;
}

interface DisciplineItem {
  id: string;
  name: string;
  sub: string;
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
      sub: "Kalkulus, aljabar, pembuktian langkah",
      tag: "RUBRIK · MATEMATIKA",
      topic: "Integral Tentu & Substitusi",
      score: "88",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Substitusi u = x² + 1 sudah tepat (du = 2x dx), namun batas atas integral belum ikut disubstitusi ke u.",
      aspects: [
        { name: "Pemilihan Substitusi & Turunan", pts: "40 / 40", reason: "Transformasi variabel u dan diferensial du/dx akurat." },
        { name: "Penyesuaian Batas Integrasi", pts: "23 / 35", reason: "Alur integrasi benar; penalti parsial karena batas lama tetap dipakai.", partial: true },
        { name: "Penyederhanaan Hasil Akhir", pts: "25 / 25", reason: "Evaluasi numerik konsisten dengan langkah sebelumnya." },
      ],
    },
    {
      id: "physics",
      name: "Fisika",
      sub: "Mekanika, termodinamika, penurunan rumus",
      tag: "RUBRIK · FISIKA",
      topic: "Hukum Kekekalan Momentum",
      score: "90",
      scoreNote: "Terverifikasi",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Persamaan m₁v₁ + m₂v₂ = (m₁ + m₂)v' diturunkan benar, dengan konversi satuan kecepatan cm/s ke m/s.",
      aspects: [
        { name: "Model Hukum Kekekalan", pts: "45 / 45", reason: "Pemodelan tumbukan tak lenting sempurna sesuai kunci." },
        { name: "Konversi Satuan & Arah Vektor", pts: "25 / 30", reason: "Tanda arah berlawanan konsisten; pembulatan dua desimal diterima.", partial: true },
        { name: "Interpretasi Fisis Hasil", pts: "20 / 25", reason: "Kesimpulan energi kinetik hilang sudah tepat." },
      ],
    },
    {
      id: "chemistry",
      name: "Kimia",
      sub: "Stoikiometri, reaksi, analisis senyawa",
      tag: "RUBRIK · KIMIA",
      topic: "Stoikiometri & Pereaksi Pembatas",
      score: "85",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Koefisien reaksi setara (2H₂ + O₂ → 2H₂O), mol H₂ dihitung benar, namun massa produk memakai mol berlebih.",
      aspects: [
        { name: "Penyetaraan Persamaan Reaksi", pts: "35 / 35", reason: "Koefisien stoikiometri seimbang di kedua sisi." },
        { name: "Penentuan Pereaksi Pembatas", pts: "25 / 35", reason: "Perhitungan mol awal tepat; keliru memilih pereaksi pembatas.", partial: true },
        { name: "Konversi Massa & Satuan", pts: "25 / 30", reason: "Penggunaan Mr dan satuan gram konsisten." },
      ],
    },
    {
      id: "language",
      name: "Bahasa & Sastra",
      sub: "Esai argumentatif, ringkasan, telaah teks",
      tag: "RUBRIK · BAHASA & SASTRA",
      topic: "Analisis Retorika & Tesis Esai",
      score: "92",
      scoreNote: "Terverifikasi",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Tesis utama langsung menjawab topik pada paragraf pembuka dengan dua kutipan pembanding yang relevan.",
      aspects: [
        { name: "Kejelasan Tesis & Posisi", pts: "35 / 35", reason: "Argumen utama terfokus dan konsisten hingga simpulan." },
        { name: "Bukti Tekstual & Konteks", pts: "32 / 35", reason: "Kutipan relevan; transisi antarparagraf bisa diperhalus.", partial: true },
        { name: "Diksi & Struktur Kalimat", pts: "25 / 30", reason: "Penggunaan ejaan baku dan kalimat efektif terjaga." },
      ],
    },
    {
      id: "economics",
      name: "Ekonomi & Sosial",
      sub: "Studi kasus, kebijakan publik, analisis data",
      tag: "RUBRIK · EKONOMI",
      topic: "Elastisitas & Kebijakan Subsidi",
      score: "86",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Dampak pergeseran kurva penawaran dijelaskan logis, namun asumsi ceteris paribus belum dituliskan eksplisit.",
      aspects: [
        { name: "Logika Kausalitas Kebijakan", pts: "40 / 40", reason: "Hubungan insentif produsen dan harga pasar tepat." },
        { name: "Asumsi & Batasan Model", pts: "21 / 30", reason: "Indikator utama lengkap; asumsi variabel kontrol kurang rinci.", partial: true },
        { name: "Rekomendasi Kebijakan", pts: "25 / 30", reason: "Simpulan ditopang data studi kasus." },
      ],
    },
    {
      id: "coding",
      name: "Informatika & Koding",
      sub: "Algoritma, struktur data, SQL, logika program",
      tag: "RUBRIK · INFORMATIKA",
      topic: "Kueri Relasional & Kompleksitas",
      score: "88",
      scoreNote: "Kredit Parsial",
      snippetLabel: "Cuplikan jawaban pelajar",
      snippet: "Logika JOIN dan agregasi GROUP BY akurat; terdapat kekeliruan minor tanda kutip pada literal string.",
      aspects: [
        { name: "Struktur Logika & Relasi", pts: "45 / 45", reason: "Klausa JOIN dan kondisi agregasi sesuai kunci." },
        { name: "Sintaks & Detail Penulisan", pts: "23 / 35", reason: "Struktur valid; penalti parsial pada literal tanpa kutip.", partial: true },
        { name: "Kesesuaian Output", pts: "20 / 20", reason: "Kolom keluaran lengkap sesuai spesifikasi." },
      ],
    },
  ],
  en: [
    {
      id: "math",
      name: "Mathematics",
      sub: "Calculus, algebra, step-by-step proofs",
      tag: "RUBRIC · MATHEMATICS",
      topic: "Definite Integrals & Substitution",
      score: "88",
      scoreNote: "Partial Credit",
      snippetLabel: "Student response excerpt",
      snippet: "Substitution u = x² + 1 is valid (du = 2x dx), though upper integration bounds were not transformed to u.",
      aspects: [
        { name: "Substitution Choice & Derivative", pts: "40 / 40", reason: "Variable transform and du/dx match the key." },
        { name: "Integration Bounds Adjustment", pts: "23 / 35", reason: "Core integration valid; partial deduction for unscaled bounds.", partial: true },
        { name: "Final Simplification", pts: "25 / 25", reason: "Numerical evaluation follows consistently." },
      ],
    },
    {
      id: "physics",
      name: "Physics",
      sub: "Mechanics, thermodynamics, derivations",
      tag: "RUBRIC · PHYSICS",
      topic: "Conservation of Momentum",
      score: "90",
      scoreNote: "Verified",
      snippetLabel: "Student response excerpt",
      snippet: "Inelastic collision equation m₁v₁ + m₂v₂ = (m₁ + m₂)v' derived cleanly with cm/s converted to m/s.",
      aspects: [
        { name: "Conservation Model Setup", pts: "45 / 45", reason: "Collision model matches the instructor key." },
        { name: "Units & Vector Sign", pts: "25 / 30", reason: "Directional signs consistent; minor rounding variance accepted.", partial: true },
        { name: "Physical Interpretation", pts: "20 / 25", reason: "Kinetic energy loss conclusion is accurate." },
      ],
    },
    {
      id: "chemistry",
      name: "Chemistry",
      sub: "Stoichiometry, reactions, lab analysis",
      tag: "RUBRIC · CHEMISTRY",
      topic: "Stoichiometry & Limiting Reagent",
      score: "85",
      scoreNote: "Partial Credit",
      snippetLabel: "Student response excerpt",
      snippet: "Reaction balanced (2H₂ + O₂ → 2H₂O) and initial moles computed, but product mass used excess reagent.",
      aspects: [
        { name: "Reaction Balancing", pts: "35 / 35", reason: "Stoichiometric coefficients balanced on both sides." },
        { name: "Limiting Reagent Identification", pts: "25 / 35", reason: "Mole setup valid; wrong reagent chosen as limiting.", partial: true },
        { name: "Mass & Unit Conversion", pts: "25 / 30", reason: "Molar mass and gram units applied consistently." },
      ],
    },
    {
      id: "language",
      name: "Language & Literature",
      sub: "Argumentative essays, close reading, synthesis",
      tag: "RUBRIC · LANGUAGE & LITERATURE",
      topic: "Rhetorical Analysis & Thesis",
      score: "92",
      scoreNote: "Verified",
      snippetLabel: "Student response excerpt",
      snippet: "Central thesis addresses the prompt directly in paragraph one, backed by two relevant textual citations.",
      aspects: [
        { name: "Thesis Clarity & Stance", pts: "35 / 35", reason: "Core claim remains focused through the conclusion." },
        { name: "Textual Evidence & Context", pts: "32 / 35", reason: "Citations fit; paragraph transitions can be tighter.", partial: true },
        { name: "Diction & Mechanics", pts: "25 / 30", reason: "Clear syntax and consistent academic register." },
      ],
    },
    {
      id: "economics",
      name: "Economics & Social",
      sub: "Case studies, policy analysis, data reasoning",
      tag: "RUBRIC · ECONOMICS",
      topic: "Elasticity & Subsidy Policy",
      score: "86",
      scoreNote: "Partial Credit",
      snippetLabel: "Student response excerpt",
      snippet: "Supply-curve shift explained logically, though ceteris paribus bounds were left implicit.",
      aspects: [
        { name: "Causal Policy Reasoning", pts: "40 / 40", reason: "Producer incentive and market price link is accurate." },
        { name: "Model Assumptions", pts: "21 / 30", reason: "Key indicators present; control variables need explicit bounds.", partial: true },
        { name: "Policy Recommendation", pts: "25 / 30", reason: "Conclusion grounded in case figures." },
      ],
    },
    {
      id: "coding",
      name: "Computer Science",
      sub: "Algorithms, data structures, SQL, code logic",
      tag: "RUBRIC · COMPUTER SCIENCE",
      topic: "Relational Queries & Complexity",
      score: "88",
      scoreNote: "Partial Credit",
      snippetLabel: "Student response excerpt",
      snippet: "JOIN logic and GROUP BY aggregation are sound; minor missing quotes around a string literal.",
      aspects: [
        { name: "Core Logic & Relations", pts: "45 / 45", reason: "Join predicates and grouping match the answer key." },
        { name: "Syntax & Notation", pts: "23 / 35", reason: "Structure valid; partial deduction for unquoted literal.", partial: true },
        { name: "Output Completeness", pts: "20 / 20", reason: "All required fields match the specification." },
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
  const [activeId, setActiveId] = useState(items[0].id);
  const active = items.find((item) => item.id === activeId) ?? items[0];
  const isId = locale === "id";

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
      <div className="evaliene-disciplines-grid">
        <div
          className="evaliene-disciplines-list"
          role="tablist"
          aria-label={isId ? "Pilih bidang pelajaran" : "Select subject discipline"}
        >
          {items.map((item) => {
            const Icon = ICONS[item.id] ?? Atom;
            const isActive = item.id === active.id;

            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`evaliene-discipline-btn ${isActive ? "active" : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                <span className="evaliene-discipline-btn-left">
                  <Icon
                    size={22}
                    weight={isActive ? "duotone" : "light"}
                    className="evaliene-discipline-icon"
                    aria-hidden="true"
                  />
                  <span>
                    <span className="evaliene-discipline-name">{item.name}</span>
                    <span className="evaliene-discipline-sub">{item.sub}</span>
                  </span>
                </span>
                <span className="evaliene-discipline-arrow" aria-hidden="true">
                  →
                </span>
              </button>
            );
          })}
        </div>

        <aside
          className="evaliene-discipline-card"
          aria-live="polite"
          aria-label={active.topic}
        >
          <div className="evaliene-discipline-card-head">
            <div>
              <div className="evaliene-discipline-tag">{active.tag}</div>
              <div className="evaliene-discipline-topic">{active.topic}</div>
            </div>
            <div className="evaliene-discipline-score">
              <strong>{active.score}</strong>
              <span>{active.scoreNote}</span>
            </div>
          </div>

          <div className="evaliene-discipline-snippet">
            <div className="evaliene-discipline-snippet-label">
              {active.snippetLabel}
            </div>
            <p>{active.snippet}</p>
          </div>

          <div className="evaliene-discipline-aspects">
            {active.aspects.map((aspect) => (
              <div key={aspect.name} className="evaliene-discipline-aspect">
                <div className="evaliene-discipline-aspect-top">
                  <b>{aspect.name}</b>
                  <span
                    className={`evaliene-discipline-aspect-pts ${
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
        </aside>
      </div>
    </EditorialSection>
  );
}
