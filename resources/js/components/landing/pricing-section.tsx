import { useState } from "react";
import { Link } from "@inertiajs/react";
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
      ctaHref: "/checkout?plan=free",
    },
    {
      id: "pro",
      tier: "02 · Pengajar",
      badge: "Paling Populer",
      featured: true,
      monthlyPrice: "Rp 79.000",
      annualPrice: "Rp 63.000",
      periodMonthly: "/ bulan (IDR)",
      periodAnnual: "/ bulan (tahunan)",
      desc: "Untuk 1 guru atau dosen aktif dengan beban koreksi rutin.",
      features: [
        "500 submisi / bulan",
        "Kelas & templat rubrik tanpa batas",
        "Antrean validasi & override 1 klik",
        "Ekspor LMS, SIAKAD, & PDF umpan balik",
        "Akses penuh Portal Pelajar",
      ],
      ctaLabel: "Pesan Paket Pengajar",
      ctaHref: "/checkout?plan=pro",
    },
    {
      id: "team",
      tier: "03 · Tim & Prodi",
      monthlyPrice: "Rp 249.000",
      annualPrice: "Rp 199.000",
      periodMonthly: "/ bulan (IDR)",
      periodAnnual: "/ bulan (tahunan)",
      desc: "Untuk koordinator + asisten, MGMP, atau tim rumpun mapel.",
      features: [
        "2.500 submisi / bulan",
        "Hingga 5 kursi pengajar & asisten",
        "Kalibrasi rubrik bersama",
        "Rekap & validasi lintas kelas",
      ],
      ctaLabel: "Pesan Paket Tim",
      ctaHref: "/checkout?plan=team",
    },
    {
      id: "institution",
      tier: "04 · Institusi",
      monthlyPrice: "Kustom",
      annualPrice: "Kustom",
      periodMonthly: "/ lisensi tahunan",
      periodAnnual: "/ lisensi tahunan",
      desc: "Untuk sekolah, fakultas, atau lembaga kursus skala penuh.",
      features: [
        "Kuota sesuai jumlah siswa/mhs",
        "Integrasi SSO, LMS, & SIAKAD kampus",
        "Jejak audit permanen akreditasi",
        "Onboarding & SLA khusus",
      ],
      ctaLabel: "Hubungi Tim",
      ctaHref: "mailto:reyvan.evann@gmail.com?subject=Evaliene%20Institusi",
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
      ctaHref: "/en/checkout?plan=free",
    },
    {
      id: "pro",
      tier: "02 · Educator",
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
      ctaHref: "/en/checkout?plan=pro",
    },
    {
      id: "team",
      tier: "03 · Team & Dept",
      monthlyPrice: "$34",
      annualPrice: "$27",
      periodMonthly: "/ month",
      periodAnnual: "/ month (billed annually)",
      desc: "For lead educators + TAs or subject-area teaching teams.",
      features: [
        "2,500 submissions / month",
        "Up to 5 educator & TA seats",
        "Shared rubric calibration",
        "Cross-class review & grade ledger",
      ],
      ctaLabel: "Choose Team Plan",
      ctaHref: "/en/checkout?plan=team",
    },
    {
      id: "institution",
      tier: "04 · Institution",
      monthlyPrice: "Custom",
      annualPrice: "Custom",
      periodMonthly: "/ annual license",
      periodAnnual: "/ annual license",
      desc: "For schools, university faculties, and multi-cohort programs.",
      features: [
        "Headcount-based unlimited quota",
        "SSO & campus LMS / SIS integration",
        "Permanent accreditation audit trail",
        "Dedicated onboarding & SLA",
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

      <div className="evaliene-payg-bar">
        <div className="evaliene-payg-copy">
          <span className="evaliene-payg-kicker">
            {isId ? "PAY-AS-YOU-GO · KREDIT MUSIMAN" : "PAY-AS-YOU-GO · FLEXIBLE CREDITS"}
          </span>
          <p>
            {isId ? (
              <>
                Hanya butuh saat pekan UTS/UAS atau perlu top-up kuota?{" "}
                <strong>Rp 39.000 / 250 submisi</strong> · berlaku 12 bulan tanpa langganan bulanan.
              </>
            ) : (
              <>
                Only grading during midterms/finals or need extra volume?{" "}
                <strong>$5 / 250 submissions</strong> · valid 12 months with zero monthly lock-in.
              </>
            )}
          </p>
        </div>
        <Link
          href={isId ? "/checkout?plan=payg" : "/en/checkout?plan=payg"}
          className="evaliene-payg-cta"
        >
          {isId ? "Beli Paket Kredit" : "Buy Credit Pack"}{" "}
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </EditorialSection>
  );
}
