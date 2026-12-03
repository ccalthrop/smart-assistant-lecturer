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
      desc: "Untuk pengajar individu menguji rubrik dan alur koreksi kelas.",
      features: [
        "Hingga 60 submisi / bulan",
        "2 kelas aktif",
        "Rubrik 3-poin & kredit parsial",
        "Log penalaran & ekspor CSV",
      ],
      ctaLabel: "Mulai Gratis",
      ctaHref: "/dosen",
    },
    {
      id: "pro",
      tier: "02 · Pengajar Pro",
      badge: "Paling Populer",
      featured: true,
      monthlyPrice: "Rp 149rb",
      annualPrice: "Rp 119rb",
      periodMonthly: "/ bulan",
      periodAnnual: "/ bulan (ditagih tahunan)",
      desc: "Untuk guru & dosen dengan beban koreksi rutin lintas kelas.",
      features: [
        "Hingga 1.000 submisi / bulan",
        "Kelas & templat rubrik tanpa batas",
        "Antrean validasi & override satu klik",
        "Ekspor LMS, SIAKAD, & PDF umpan balik",
        "Akses penuh Portal Pelajar",
      ],
      ctaLabel: "Buka Workspace Pengajar",
      ctaHref: "/dosen",
    },
    {
      id: "institution",
      tier: "03 · Institusi",
      monthlyPrice: "Kustom",
      annualPrice: "Kustom",
      periodMonthly: "/ lisensi tahunan",
      periodAnnual: "/ lisensi tahunan",
      desc: "Untuk sekolah, fakultas, dan lembaga kursus dengan banyak pengajar.",
      features: [
        "Kuota submisi & pengajar lintas unit",
        "Kalibrasi rubrik bersama tim asisten",
        "Integrasi SSO, LMS, & SIAKAD kampus",
        "Jejak audit permanen & dukungan khusus",
      ],
      ctaLabel: "Diskusi Kebutuhan",
      ctaHref: "mailto:halo@evaliene.id?subject=Evaliene%20Institusi",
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
      desc: "For individual educators testing rubric setup and grading flow.",
      features: [
        "Up to 60 submissions / month",
        "2 active classes",
        "3-point rubric & partial credit",
        "Reasoning logs & CSV export",
      ],
      ctaLabel: "Start Free",
      ctaHref: "/dosen",
    },
    {
      id: "pro",
      tier: "02 · Educator Pro",
      badge: "Most Popular",
      featured: true,
      monthlyPrice: "$12",
      annualPrice: "$9",
      periodMonthly: "/ month",
      periodAnnual: "/ month (billed annually)",
      desc: "For teachers and lecturers managing full-term grading volume.",
      features: [
        "Up to 1,000 submissions / month",
        "Unlimited classes & rubric templates",
        "Review queue & one-click override",
        "LMS, SIS, & PDF feedback export",
        "Full Student Portal access",
      ],
      ctaLabel: "Open Educator Studio",
      ctaHref: "/dosen",
    },
    {
      id: "institution",
      tier: "03 · Institution",
      monthlyPrice: "Custom",
      annualPrice: "Custom",
      periodMonthly: "/ annual license",
      periodAnnual: "/ annual license",
      desc: "For schools, university faculties, and multi-cohort programs.",
      features: [
        "Department-wide seats & submission quota",
        "Shared rubric calibration across TAs",
        "SSO & campus LMS / SIS integration",
        "Permanent audit trail & dedicated SLA",
      ],
      ctaLabel: "Contact Team",
      ctaHref: "mailto:halo@evaliene.id?subject=Evaliene%20Institution",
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
            ? "Tanpa kartu kredit untuk paket Rintisan."
            : "No credit card required for Starter."}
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
