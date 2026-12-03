"use client";

import { useState } from "react";
import Link from "next/link";
import { EditorialSection } from "@/components/landing/section-shell";
import type { Locale } from "@/lib/i18n/landing";
import "./pricing-section.css";

interface PricingSectionProps {
  locale: Locale;
}

interface PlanItem {
  id: string;
  tier: string;
  badge?: string;
  featured?: boolean;
  monthlyPrice: string;
  annualPrice: string;
  periodMonthly: string;
  periodAnnual: string;
  desc: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

const PLANS: Record<Locale, PlanItem[]> = {
  id: [
    {
      id: "free",
      tier: "01 · Rintisan",
      monthlyPrice: "Rp 0",
      annualPrice: "Rp 0",
      periodMonthly: "/ selamanya",
      periodAnnual: "/ selamanya",
      desc: "Untuk pengajar individu menguji rubrik pada 1–2 kelas.",
      features: [
        "120 submisi / bulan",
        "3 kelas aktif",
        "Rubrik 3-poin & kredit parsial",
        "Log penalaran & ekspor CSV",
      ],
      ctaLabel: "Mulai Gratis",
      ctaHref: "/dosen",
    },
    {
      id: "payg",
      tier: "02 · Pay-As-You-Go",
      monthlyPrice: "Rp 39rb",
      annualPrice: "Rp 39rb",
      periodMonthly: "/ 250 submisi",
      periodAnnual: "/ 250 submisi",
      desc: "Tanpa langganan bulanan. Pas untuk pekan UTS/UAS atau top-up kuota.",
      features: [
        "250 kuota submisi per paket",
        "Berlaku 12 bulan (tidak hangus)",
        "Semua fitur rubrik & override",
        "Ekspor CSV, LMS, SIAKAD, & PDF",
      ],
      ctaLabel: "Beli Kredit",
      ctaHref: "/dosen",
    },
    {
      id: "pro",
      tier: "03 · Pengajar Pro",
      badge: "Paling Populer",
      featured: true,
      monthlyPrice: "Rp 79rb",
      annualPrice: "Rp 63rb",
      periodMonthly: "/ bulan",
      periodAnnual: "/ bulan (tahunan)",
      desc: "Untuk guru & dosen aktif dengan beban koreksi rutin.",
      features: [
        "500 submisi / bulan",
        "Kelas & templat rubrik tanpa batas",
        "Antrean validasi & override 1 klik",
        "Ekspor LMS, SIAKAD, & PDF umpan balik",
        "Akses penuh Portal Pelajar",
      ],
      ctaLabel: "Buka Workspace Pengajar",
      ctaHref: "/dosen",
    },
    {
      id: "team",
      tier: "04 · Tim & Institusi",
      monthlyPrice: "Rp 249rb",
      annualPrice: "Rp 199rb",
      periodMonthly: "/ bulan",
      periodAnnual: "/ bulan (tahunan)",
      desc: "Untuk koordinator + asisten, MGMP, sekolah, atau fakultas.",
      features: [
        "2.500+ submisi / bulan (bisa kustom)",
        "5+ kursi pengajar & kalibrasi rubrik",
        "Rekap lintas kelas & audit permanen",
        "Opsi SSO & integrasi LMS / SIAKAD",
      ],
      ctaLabel: "Hubungi Tim",
      ctaHref: "mailto:halo@evaliene.id?subject=Evaliene%20Tim%20%26%20Institusi",
    },
  ],
  en: [
    {
      id: "free",
      tier: "01 · Starter",
      monthlyPrice: "$0",
      annualPrice: "$0",
      periodMonthly: "/ forever",
      periodAnnual: "/ forever",
      desc: "For individual educators testing rubrics across 1–2 classes.",
      features: [
        "120 submissions / month",
        "3 active classes",
        "3-point rubric & partial credit",
        "Reasoning logs & CSV export",
      ],
      ctaLabel: "Start Free",
      ctaHref: "/dosen",
    },
    {
      id: "payg",
      tier: "02 · Pay-As-You-Go",
      monthlyPrice: "$5",
      annualPrice: "$5",
      periodMonthly: "/ 250 submissions",
      periodAnnual: "/ 250 submissions",
      desc: "No monthly commitment. Ideal for exam weeks or instant top-ups.",
      features: [
        "250 submission credits per pack",
        "Valid for 12 months (rollover)",
        "Full rubric & override controls",
        "CSV, LMS, SIS, & PDF export",
      ],
      ctaLabel: "Buy Credit Pack",
      ctaHref: "/dosen",
    },
    {
      id: "pro",
      tier: "03 · Educator Pro",
      badge: "Most Popular",
      featured: true,
      monthlyPrice: "$14",
      annualPrice: "$11",
      periodMonthly: "/ month",
      periodAnnual: "/ month (billed annually)",
      desc: "For active teachers and lecturers with regular grading volume.",
      features: [
        "500 submissions / month",
        "Unlimited classes & rubric templates",
        "Review queue & one-click override",
        "LMS, SIS, & PDF feedback export",
        "Full Student Portal access",
      ],
      ctaLabel: "Open Educator Studio",
      ctaHref: "/dosen",
    },
    {
      id: "team",
      tier: "04 · Team & School",
      monthlyPrice: "$34",
      annualPrice: "$27",
      periodMonthly: "/ month",
      periodAnnual: "/ month (billed annually)",
      desc: "For lead educators + TAs, departments, schools, or campuses.",
      features: [
        "2,500+ submissions / mo (customizable)",
        "5+ educator seats & shared calibration",
        "Cross-class ledger & audit trail",
        "SSO & campus LMS / SIS options",
      ],
      ctaLabel: "Contact Team",
      ctaHref: "mailto:halo@evaliene.id?subject=Evaliene%20Team%20%26%20Institution",
    },
  ],
};

export function PricingSection({ locale }: PricingSectionProps) {
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const isId = locale === "id";
  const plans = PLANS[locale];

  return (
    <EditorialSection
      id="pricing"
      titleId="pricing-title"
      eyebrow=""
      ornament="orbit-right"
      headline={
        isId ? (
          <>
            Mulai gratis.
            <br />
            Skala sesuai <em>kelas Anda.</em>
          </>
        ) : (
          <>
            Start free.
            <br />
            Scale with <em>your classes.</em>
          </>
        )
      }
      introCopy=""
    >
      <div className="evaliene-pricing-bar">
        <div
          className="evaliene-pricing-toggle"
          role="tablist"
          aria-label={isId ? "Periode tagihan" : "Billing cycle"}
        >
          <button
            type="button"
            role="tab"
            aria-selected={billing === "monthly"}
            className={billing === "monthly" ? "active" : ""}
            onClick={() => setBilling("monthly")}
          >
            {isId ? "Bulanan" : "Monthly"}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={billing === "annual"}
            className={billing === "annual" ? "active" : ""}
            onClick={() => setBilling("annual")}
          >
            <span>{isId ? "Tahunan" : "Annual"}</span>
            <span className="evaliene-pricing-save">
              {isId ? "Hemat 20%" : "Save 20%"}
            </span>
          </button>
        </div>

        <span className="evaliene-pricing-note">
          {isId
            ? "Tanpa kartu kredit untuk Rintisan & Pay-As-You-Go."
            : "No subscription lock-in for Starter & Pay-As-You-Go."}
        </span>
      </div>

      <div className="evaliene-pricing-grid">
        {plans.map((plan) => {
          const price =
            billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
          const period =
            billing === "annual" ? plan.periodAnnual : plan.periodMonthly;

          return (
            <article
              key={plan.id}
              className={`evaliene-pricing-card ${plan.featured ? "featured" : ""}`}
            >
              <div>
                <div className="evaliene-pricing-top">
                  <span className="evaliene-pricing-tier">{plan.tier}</span>
                  {plan.badge && (
                    <span className="evaliene-pricing-badge">{plan.badge}</span>
                  )}
                </div>

                <div className="evaliene-pricing-price-row">
                  <span className="evaliene-pricing-price">{price}</span>
                  <span className="evaliene-pricing-period">{period}</span>
                </div>

                <p className="evaliene-pricing-desc">{plan.desc}</p>

                <ul className="evaliene-pricing-list">
                  {plan.features.map((feat) => (
                    <li key={feat}>
                      <span className="evaliene-pricing-check" aria-hidden="true">
                        ✓
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.ctaHref.startsWith("mailto:") ? (
                <a href={plan.ctaHref} className="evaliene-pricing-cta">
                  {plan.ctaLabel} <span aria-hidden="true">→</span>
                </a>
              ) : (
                <Link href={plan.ctaHref} className="evaliene-pricing-cta">
                  {plan.ctaLabel} <span aria-hidden="true">→</span>
                </Link>
              )}
            </article>
          );
        })}
      </div>
    </EditorialSection>
  );
}
