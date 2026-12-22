import { useState } from "react";
import { Check, CreditCard, Lightning } from "@phosphor-icons/react";
import { WorkspaceShell, type WalletSummary } from "@/layouts/WorkspaceShell";

interface OrderSummary {
  id: number;
  invoice_number: string;
  plan_id: string;
  billing_cycle: "monthly" | "yearly" | "one_time";
  amount_idr: number;
  status: "pending" | "paid" | "failed" | "expired";
  payment_url?: string | null;
  created_at: string;
  paid_at?: string | null;
}

interface BillingProps {
  user: {
    name: string;
    email: string;
    institution?: string | null;
  };
  wallet: WalletSummary;
  orders: OrderSummary[];
  isSandbox: boolean;
}

const PLANS = [
  {
    id: "pro" as const,
    name: "Pro Pengajar",
    billingCycle: "monthly" as const,
    price: 79_000,
    period: "/ bulan",
    highlight: true,
    quota: "500 koreksi / bulan",
    points: [
      "Tugas aktif tanpa batas",
      "Validasi, override & ekspor CSV penuh",
      "Reset kuota otomatis tiap bulan",
    ],
  },
  {
    id: "payg" as const,
    name: "Top-Up Pay-As-You-Go",
    billingCycle: "one_time" as const,
    price: 29_000,
    period: "sekali bayar",
    highlight: false,
    quota: "+250 kredit tambahan",
    points: [
      "Tanpa langganan rutin",
      "Berlaku 12 bulan sejak pembelian",
      "Otomatis terpakai saat kuota bulanan habis",
    ],
  },
  {
    id: "team" as const,
    name: "Tim & Prodi",
    billingCycle: "monthly" as const,
    price: 249_000,
    period: "/ bulan",
    highlight: false,
    quota: "2.000 koreksi / bulan",
    points: [
      "Cocok untuk tim dosen & asisten praktikum",
      "Semua fitur Pro tanpa batas tugas aktif",
      "Prioritas dukungan & invoice resmi",
    ],
  },
];

function formatIdr(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function statusBadge(status: OrderSummary["status"]): { label: string; cls: string } {
  switch (status) {
    case "paid":
      return { label: "Lunas", cls: "bg-[#E2E3D9] text-[#55594A]" };
    case "pending":
      return { label: "Menunggu", cls: "bg-[#EFE3D8] text-[#8A5B3E]" };
    case "failed":
      return { label: "Gagal", cls: "bg-[#FBEAE8] text-[#7A271A]" };
    case "expired":
      return { label: "Kedaluwarsa", cls: "bg-[#EFEDE9] text-[#77766F]" };
  }
}

export default function Billing({ user, wallet, orders, isSandbox }: BillingProps) {
  const [busyPlan, setBusyPlan] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const remainingMonthly = Math.max(0, wallet.monthly_quota - wallet.monthly_used);
  const usedPct = Math.min(
    100,
    Math.round((wallet.monthly_used / Math.max(1, wallet.monthly_quota)) * 100),
  );

  async function startCheckout(plan: (typeof PLANS)[number]) {
    setBusyPlan(plan.id);
    setError(null);
    setNotice(null);

    try {
      const response = await fetch("/api/doku/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          planId: plan.id,
          planName: plan.name,
          billingCycle: plan.billingCycle,
          amount: plan.price,
          name: user.name,
          email: user.email,
          institution: user.institution ?? "",
        }),
      });

      const payload = (await response.json()) as {
        configured?: boolean;
        paymentUrl?: string;
        invoiceNumber?: string;
        error?: string;
      };

      if (!response.ok) {
        setError(payload.error ?? "Gagal memulai transaksi pembayaran.");
        return;
      }

      if (payload.paymentUrl) {
        window.location.href = payload.paymentUrl;
        return;
      }

      if (payload.configured === false) {
        setNotice(
          `Gateway pembayaran DOKU sedang dalam mode persiapan (Ref: ${payload.invoiceNumber ?? "-"}). Hubungi WhatsApp 0812-2425-8870 untuk aktivasi paket manual.`,
        );
        return;
      }

      setError("Tautan pembayaran tidak tersedia saat ini.");
    } catch {
      setError("Tidak dapat terhubung ke server pembayaran.");
    } finally {
      setBusyPlan(null);
    }
  }

  return (
    <WorkspaceShell
      breadcrumb="Kuota & Paket"
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      rightActions={null}
    >
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Glanceable Quota Summary */}
        <section className="rounded-[16px] border border-[#E6E3DA] bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#77766F]">
                Paket Aktif · {wallet.plan_label}
              </span>
              <h1 className="mt-1 font-serif text-[26px] leading-tight tracking-[-0.02em] text-[#171715]">
                <span className="tabular-nums">{remainingMonthly + wallet.payg_credits}</span>{" "}
                kuota koreksi tersisa
              </h1>
            </div>

            <div className="flex items-center gap-6 text-right tabular-nums">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#969089]">
                  Bulanan
                </div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#171715]">
                  {remainingMonthly} / {wallet.monthly_quota}
                </div>
              </div>
              <div className="h-8 w-px bg-[#ECE9E1]" />
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#969089]">
                  Pay-As-You-Go
                </div>
                <div className="mt-0.5 text-[15px] font-semibold text-[#171715]">
                  {wallet.payg_credits} kredit
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE5]">
            <div
              className="h-full rounded-full bg-[#55594A] transition-all duration-300"
              style={{ width: `${usedPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[12px] text-[#77766F] tabular-nums">
            <span>Terpakai bulan ini: {wallet.monthly_used} koreksi</span>
            <span>Akun tagihan: {user.email}</span>
          </div>
        </section>

        {isSandbox && (
          <div className="rounded-[12px] border border-[#E6DCD0] bg-[#FAF5EE] px-4 py-3 text-[13px] text-[#6B4E35]">
            Mode Sandbox aktif — transaksi tidak memotong saldo asli sampai kunci produksi DOKU dipasang.
          </div>
        )}

        {notice && (
          <div className="rounded-[12px] border border-[#D9DFD1] bg-[#F3F5EF] px-4 py-3 text-[13px] text-[#454A3B]">
            {notice}
          </div>
        )}

        {error && (
          <div className="rounded-[12px] border border-[#E5C5B8] bg-[#FAF1ED] px-4 py-3 text-[13px] text-[#7A271A]">
            {error}
          </div>
        )}

        {/* Direct 1-Click Plans */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PLANS.map((plan) => {
            const isCurrent = wallet.plan_id === plan.id;
            const isBusy = busyPlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-[16px] border p-5 transition-colors ${
                  plan.highlight
                    ? "border-[#171715] bg-white shadow-[0_12px_32px_rgba(23,23,21,0.06)]"
                    : "border-[#E6E3DA] bg-[#FBFAF8]"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#171715]">{plan.name}</h2>
                    {plan.highlight && (
                      <span className="rounded-full bg-[#171715] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#F6F4EE]">
                        Populer
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-baseline gap-1.5 tabular-nums">
                    <span className="font-serif text-[28px] tracking-[-0.02em] text-[#171715]">
                      {formatIdr(plan.price)}
                    </span>
                    <span className="text-[12.5px] text-[#77766F]">{plan.period}</span>
                  </div>

                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#EFECE5] px-2.5 py-1 font-mono text-[11px] font-medium text-[#55594A]">
                    {plan.id === "payg" ? <Lightning size={12} /> : <CreditCard size={12} />}
                    <span>{plan.quota}</span>
                  </div>

                  <ul className="mt-4 space-y-2 text-[13px] text-[#55594A]">
                    {plan.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <Check size={14} weight="bold" className="mt-0.5 shrink-0 text-[#55594A]" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={busyPlan !== null}
                  onClick={() => startCheckout(plan)}
                  className={`mt-6 w-full rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors disabled:opacity-55 ${
                    plan.highlight
                      ? "bg-[#171715] text-[#F6F4EE] hover:bg-[#55594A]"
                      : "border border-[#D5D1C7] bg-white text-[#171715] hover:border-[#171715]"
                  }`}
                >
                  {isBusy
                    ? "Menyiapkan pembayaran..."
                    : isCurrent
                      ? "Perpanjang Paket"
                      : plan.id === "payg"
                        ? "Beli Kredit"
                        : "Pilih Paket"}
                </button>
              </div>
            );
          })}
        </section>

        {/* Order History */}
        <section className="rounded-[16px] border border-[#E6E3DA] bg-white">
          <div className="border-b border-[#EFEDE9] px-5 py-4">
            <h2 className="text-[14px] font-semibold text-[#171715]">Riwayat Transaksi</h2>
          </div>

          {orders.length === 0 ? (
            <div className="px-5 py-8 text-center text-[13px] text-[#77766F]">
              Belum ada transaksi. Paket Gratis Anda sudah mencakup 120 koreksi per bulan.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#EFEDE9] font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#969089]">
                    <th className="px-5 py-3 font-medium">Invoice</th>
                    <th className="px-5 py-3 font-medium">Paket</th>
                    <th className="px-5 py-3 font-medium">Nominal</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFE9] tabular-nums">
                  {orders.map((order) => {
                    const badge = statusBadge(order.status);
                    return (
                      <tr key={order.id} className="hover:bg-[#FBFAF8]">
                        <td className="px-5 py-3.5 font-mono text-[12px] text-[#171715]">
                          {order.invoice_number}
                        </td>
                        <td className="px-5 py-3.5 uppercase text-[#55594A]">{order.plan_id}</td>
                        <td className="px-5 py-3.5 font-medium text-[#171715]">
                          {formatIdr(order.amount_idr)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          {order.status === "pending" && order.payment_url ? (
                            <a
                              href={order.payment_url}
                              className="font-medium text-[#171715] underline underline-offset-4 hover:text-[#55594A]"
                            >
                              Lanjutkan Bayar
                            </a>
                          ) : (
                            <span className="text-[#969089]">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
