import { Link } from "@inertiajs/react";
import type { LandingHeroCopy, Locale } from "@/lib/i18n/landing";
import "./final-cta-section.css";

interface FinalCtaSectionProps {
  locale: Locale;
  finalCta: LandingHeroCopy["finalCta"];
  footer: LandingHeroCopy["footer"];
}

export function FinalCtaSection({
  locale,
  finalCta,
  footer,
}: FinalCtaSectionProps) {
  const isIndonesian = locale === "id";

  return (
    <div className="evaliene-final-wrap">
      <section className="evaliene-final-cta" aria-labelledby="final-cta-title">
        <span className="evaliene-final-spark" aria-hidden="true">
          ✳
        </span>

        <div className="evaliene-final-eyebrow">{finalCta.eyebrow}</div>

        <h2 id="final-cta-title" className="evaliene-final-h2">
          {finalCta.headlineLine1}
          <br />
          {finalCta.headlineLine2} <em>{finalCta.headlineEmphasis}</em>
        </h2>

        <p className="evaliene-final-sub">{finalCta.subtext}</p>

        <div className="evaliene-final-actions">
          <div className="evaliene-final-btns">
            <Link href={isIndonesian ? "/dosen" : "/en/login"} className="evaliene-final-pill">
              {finalCta.primaryCta} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <span className="evaliene-final-index">{finalCta.indexLabel}</span>
        </div>
      </section>

      <footer className="evaliene-footer">
        <div>
          <Link
            href={isIndonesian ? "/" : "/en"}
            className="evaliene-footer-brand"
          >
            <svg
              width="26"
              height="26"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
            >
              <rect width="28" height="28" rx="7" fill="#111110" />
              <path
                d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span>Evaliene</span>
          </Link>
          <p className="evaliene-footer-tagline">{footer.tagline}</p>
          <p
            className="evaliene-footer-tagline"
            style={{ marginTop: "10px", fontSize: "12.5px" }}
          >
            {isIndonesian ? "Kontak Bisnis:" : "Business Contact:"}{" "}
            <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>
            {" · "}
            <a
              href="https://wa.me/6281224258870"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp 0812-2425-8870
            </a>
          </p>
        </div>

        <div className="evaliene-footer-col">
          <h4>{footer.productLabel}</h4>
          <div className="evaliene-footer-links">
            <a href="#product">{footer.links.problem}</a>
            <a href="#solutions">{footer.links.solution}</a>
            <a href="#disciplines">
              {isIndonesian ? "Bidang Ilmu" : "Disciplines"}
            </a>
            <a href="#pricing">{isIndonesian ? "Harga" : "Pricing"}</a>
            <Link href={isIndonesian ? "/syarat-ketentuan" : "/en/terms"}>
              {isIndonesian
                ? "Syarat, Ketentuan & Refund"
                : "Terms & Refund Policy"}
            </Link>
            <Link href={isIndonesian ? "/kebijakan-privasi" : "/en/privacy"}>
              {isIndonesian ? "Kebijakan Privasi" : "Privacy Policy"}
            </Link>
          </div>
        </div>

        <div className="evaliene-footer-col">
          <h4>{footer.portalLabel}</h4>
          <div className="evaliene-footer-links">
            <Link href={isIndonesian ? "/checkout" : "/en/checkout"}>
              {isIndonesian ? "Pesan Paket (IDR)" : "Order Plan (IDR)"}
            </Link>
            <Link href={isIndonesian ? "/dosen" : "/en/login"}>{footer.links.lecturer}</Link>
            <Link href={isIndonesian ? "/mahasiswa" : "/en/student"}>{footer.links.student}</Link>
            <Link href={isIndonesian ? "/en" : "/"}>
              {isIndonesian ? "English Version (/en)" : "Versi Indonesia (/)"}
            </Link>
          </div>
        </div>
      </footer>

      <div className="evaliene-footer-bottom">
        <span>{footer.copyright}</span>
        <span>ID / EN</span>
      </div>
    </div>
  );
}
