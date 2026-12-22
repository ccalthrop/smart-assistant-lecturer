import { useEffect, useState } from "react";
import { Link } from "@inertiajs/react";
import "./checkout.css";

declare global {
  interface Window {
    loadJokulCheckout?: (checkoutUrl: string) => void;
  }
}

interface CheckoutPlan {
  id: "free" | "pro" | "team" | "payg";
  name: string;
  priceMonthly: number;
  priceAnnual: number;
  quota: string;
  desc: string;
}

const PLANS: CheckoutPlan[] = [
  {
    id: "pro",
    name: "Pengajar",
    priceMonthly: 79000,
    priceAnnual: 63000,
    quota: "500 submisi / bulan",
    desc: "Untuk 1 guru atau dosen aktif dengan kelas & rubrik tanpa batas.",
  },
  {
    id: "team",
    name: "Tim & Prodi",
    priceMonthly: 249000,
    priceAnnual: 199000,
    quota: "2.500 submisi / bulan · 5 kursi",
    desc: "Untuk koordinator + asisten, MGMP, atau tim rumpun mata pelajaran.",
  },
  {
    id: "payg",
    name: "Pay-As-You-Go (250 Kredit)",
    priceMonthly: 39000,
    priceAnnual: 39000,
    quota: "250 submisi · berlaku 12 bulan",
    desc: "Pembelian kredit satu kali tanpa langganan bulanan.",
  },
  {
    id: "free",
    name: "Rintisan (Gratis)",
    priceMonthly: 0,
    priceAnnual: 0,
    quota: "120 submisi / bulan",
    desc: "Untuk menguji penyusunan rubrik pada hingga 3 kelas aktif.",
  },
];

function formatIdr(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

interface CheckoutClientProps {
  initialIsSandbox?: boolean;
  locale?: "id" | "en";
}

export function CheckoutClient({
  initialIsSandbox = false,
  locale = "id",
}: CheckoutClientProps) {
  const isEn = locale === "en";
  const homeHref = isEn ? "/en" : "/";
  const pricingHref = isEn ? "/en#pricing" : "/#pricing";
  const termsHref = isEn ? "/en/terms" : "/syarat-ketentuan";
  const searchParams =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams();
  const initialPlanParam = searchParams.get("plan");
  const initialBillingParam = searchParams.get("billing");

  const validPlan = PLANS.some((p) => p.id === initialPlanParam)
    ? (initialPlanParam as CheckoutPlan["id"])
    : "pro";

  const [planId, setPlanId] = useState<CheckoutPlan["id"]>(validPlan);
  const [billing, setBilling] = useState<"monthly" | "annual">(
    initialBillingParam === "monthly" ? "monthly" : "annual"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [institution, setInstitution] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [jokulScriptUrl, setJokulScriptUrl] = useState(
    initialIsSandbox
      ? "https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js"
      : "https://jokul.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js"
  );

  const callbackStatus = searchParams.get("status");
  const callbackInvoice = searchParams.get("invoice");

  useEffect(() => {
    if (callbackStatus === "success" && callbackInvoice) {
      setOrderId(callbackInvoice);
    }
  }, [callbackStatus, callbackInvoice]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-jokul-src="${jokulScriptUrl}"]`
    );
    if (existing) return;
    const script = document.createElement("script");
    script.src = jokulScriptUrl;
    script.async = true;
    script.dataset.jokulSrc = jokulScriptUrl;
    document.body.appendChild(script);
  }, [jokulScriptUrl]);

  const selectedPlan = PLANS.find((p) => p.id === planId) ?? PLANS[0];
  const isPayg = selectedPlan.id === "payg";
  const isFree = selectedPlan.id === "free";

  const unitPrice =
    billing === "annual" ? selectedPlan.priceAnnual : selectedPlan.priceMonthly;
  const totalIdr =
    !isPayg && !isFree && billing === "annual" ? unitPrice * 12 : unitPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isFree) {
      setOrderId(`EVL-${Date.now().toString().slice(-6)}`);
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/doku/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          billingCycle: isPayg ? "one_time" : billing === "annual" ? "yearly" : "monthly",
          amount: totalIdr,
          name,
          email,
          institution,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Gagal memproses sesi pembayaran.");
        return;
      }

      if (data.isSandbox) {
        setJokulScriptUrl(
          "https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js"
        );
      }

      if (data.configured && data.paymentUrl) {
        if (typeof window.loadJokulCheckout === "function") {
          window.loadJokulCheckout(data.paymentUrl);
          setOrderId(data.invoiceNumber);
          return;
        }
      }

      setOrderId(data.invoiceNumber || `EVL-${Date.now().toString().slice(-6)}`);
    } catch {
      setErrorMsg("Koneksi ke server pembayaran terputus. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="evaliene-checkout-shell">
      <header className="evaliene-checkout-header">
        <Link href={homeHref} className="evaliene-checkout-brand" aria-label="Evaliene home">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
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

        <div className="flex items-center gap-3">
          <Link
            href={isEn ? "/checkout" : "/en/checkout"}
            className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
          >
            {isEn ? "ID" : "EN"}
          </Link>
          <Link href={pricingHref} className="evaliene-checkout-back">
            {isEn ? "← Back to Pricing" : "← Kembali ke Daftar Paket"}
          </Link>
        </div>
      </header>

      <main className="evaliene-checkout-main">
        <section className="evaliene-checkout-card" aria-labelledby="checkout-title">
          <div className="evaliene-checkout-eyebrow">
            {isEn ? "Plan Order · Currency IDR" : "Pemesanan Paket · Mata Uang IDR"}
          </div>
          <h1 id="checkout-title" className="evaliene-checkout-h1">
            {isEn ? "Order Evaliene Plan" : "Pesan Paket Evaliene"}
          </h1>
          <p className="evaliene-checkout-sub">
            {isEn
              ? "All transactions are processed in Indonesian Rupiah (IDR) directly inside Evaliene's checkout popup."
              : "Seluruh transaksi diproses dalam mata uang Rupiah (IDR) langsung di halaman Evaliene tanpa pengalihan ke situs lain."}
          </p>

          <div className="evaliene-checkout-plans" role="radiogroup" aria-label="Pilih paket">
            {PLANS.map((plan) => {
              const price =
                billing === "annual" ? plan.priceAnnual : plan.priceMonthly;
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="radio"
                  aria-checked={plan.id === planId}
                  className={`evaliene-checkout-plan-btn ${
                    plan.id === planId ? "active" : ""
                  }`}
                  onClick={() => {
                    setPlanId(plan.id);
                    setOrderId(null);
                  }}
                >
                  <b>{plan.name}</b>
                  <span>
                    {formatIdr(price)}
                    {plan.id === "payg"
                      ? " / 250 submisi"
                      : plan.id === "free"
                        ? " / selamanya"
                        : " / bulan"}
                  </span>
                </button>
              );
            })}
          </div>

          <form className="evaliene-checkout-form" onSubmit={handleSubmit}>
            {!isPayg && !isFree && (
              <div className="evaliene-checkout-field">
                <label htmlFor="billing-cycle">Siklus Penagihan</label>
                <select
                  id="billing-cycle"
                  value={billing}
                  onChange={(e) => {
                    setBilling(e.target.value as "monthly" | "annual");
                    setOrderId(null);
                  }}
                >
                  <option value="annual">
                    Tahunan — {formatIdr(selectedPlan.priceAnnual)} / bulan (Hemat 20%)
                  </option>
                  <option value="monthly">
                    Bulanan — {formatIdr(selectedPlan.priceMonthly)} / bulan
                  </option>
                </select>
              </div>
            )}

            <div className="evaliene-checkout-field">
              <label htmlFor="buyer-name">Nama Lengkap Pemesan</label>
              <input
                id="buyer-name"
                type="text"
                required
                placeholder="Contoh: Rina Kusuma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="buyer-email">Email Aktif (untuk Aktivasi & Invoice)</label>
              <input
                id="buyer-email"
                type="email"
                required
                placeholder="nama@institusi.ac.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="buyer-org">Sekolah / Kampus / Lembaga</label>
              <input
                id="buyer-org"
                type="text"
                required
                placeholder="Contoh: SMAN 1 Bandung / Universitas Indonesia"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="evaliene-checkout-submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Menyiapkan Pembayaran..."
                : isFree
                  ? "Buat Permintaan Akses Rintisan (Rp 0)"
                  : `Bayar Sekarang · ${formatIdr(totalIdr)}`}
            </button>
          </form>

          {errorMsg && (
            <div
              className="evaliene-checkout-note"
              style={{
                background: "#f8e8e6",
                color: "#7a271a",
                border: "1px solid rgba(122, 39, 26, 0.2)",
              }}
              role="alert"
            >
              {errorMsg}
            </div>
          )}

          {orderId && (
            <div className="evaliene-checkout-confirmed" role="status">
              <h3>Pesanan Tercatat · #{orderId}</h3>
              <p>
                Ringkasan pesanan paket <strong>{selectedPlan.name}</strong> (
                <strong>{formatIdr(totalIdr)}</strong>) atas nama{" "}
                <strong>{name}</strong> telah tercatat untuk verifikasi aktivasi ke{" "}
                <strong>{email}</strong>. Tim kami juga dapat dihubungi di{" "}
                <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>.
              </p>
            </div>
          )}
        </section>

        <aside className="evaliene-checkout-card" aria-label="Ringkasan pesanan">
          <div className="evaliene-checkout-eyebrow">Ringkasan Produk Digital</div>
          <h2 className="evaliene-checkout-h1" style={{ fontSize: "26px" }}>
            {selectedPlan.name}
          </h2>
          <p className="evaliene-checkout-sub">{selectedPlan.desc}</p>

          <div style={{ marginTop: "18px" }}>
            <div className="evaliene-checkout-summary-row">
              <span>Kuota Layanan</span>
              <strong>{selectedPlan.quota}</strong>
            </div>
            <div className="evaliene-checkout-summary-row">
              <span>Jenis Produk</span>
              <span>SaaS Evaluasi Pendidikan (Digital)</span>
            </div>
            <div className="evaliene-checkout-summary-row">
              <span>Mata Uang</span>
              <span>Rupiah (IDR)</span>
            </div>
            <div className="evaliene-checkout-summary-row">
              <span>Pembayaran</span>
              <span>Dipilih di pop-up DOKU</span>
            </div>
            <div className="evaliene-checkout-summary-row total">
              <span>Total Tagihan</span>
              <span className="evaliene-checkout-price-idr">
                {formatIdr(totalIdr)}
              </span>
            </div>
          </div>

          <div className="evaliene-checkout-note">
            {isEn ? "By continuing, you agree to Evaliene's " : "Dengan melanjutkan pemesanan, Anda menyetujui "}
            <Link href={termsHref}>
              {isEn
                ? "Terms of Service & Refund Policy"
                : "Syarat & Ketentuan serta Kebijakan Pengembalian Dana"}
            </Link>{" "}
            {isEn ? ". Billing support: " : "Evaliene. Pertanyaan tagihan: "}
            <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a> ·{" "}
            <a
              href="https://wa.me/6281224258870"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp 0812-2425-8870
            </a>
            .
          </div>
        </aside>
      </main>
    </div>
  );
}
