"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import "@/components/workspace/app-shell.css";
import "@/components/checkout/checkout.css";

export default function MasukPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      setIsLoading(true);
      const supabase = createClient();

      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim(), role: "educator" },
          },
        });

        if (error) {
          setErrorMsg(error.message);
          return;
        }

        if (data.session) {
          router.push("/dosen");
          router.refresh();
          return;
        }

        setInfoMsg(
          "Akun berhasil dibuat. Periksa kotak masuk email Anda untuk konfirmasi sebelum masuk ke Workspace."
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setErrorMsg(error.message);
          return;
        }

        router.push("/dosen");
        router.refresh();
      }
    } catch {
      setErrorMsg(
        "Gagal terhubung ke server autentikasi Supabase. Pastikan project Supabase sudah aktif."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="evaliene-auth-shell">
      <header className="evaliene-checkout-header">
        <Link href="/" className="evaliene-checkout-brand" aria-label="Evaliene home">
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

        <Link href="/dosen" className="evaliene-checkout-back">
          Buka Workspace (Pratinjau) →
        </Link>
      </header>

      <main className="evaliene-auth-card">
        <div className="evaliene-checkout-eyebrow">
          Paket Rintisan · 120 Submisi Gratis / Bulan
        </div>
        <h1 className="evaliene-checkout-h1" style={{ fontSize: "30px" }}>
          {mode === "register" ? "Mulai Gratis di Evaliene" : "Masuk ke Workspace"}
        </h1>
        <p className="evaliene-checkout-sub">
          Untuk guru, dosen, dan asisten pengajar. Tanpa kartu kredit.
        </p>

        <div className="evaliene-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={mode === "register" ? "active" : ""}
            onClick={() => {
              setMode("register");
              setErrorMsg(null);
            }}
          >
            Daftar Gratis
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setErrorMsg(null);
            }}
          >
            Masuk Akun
          </button>
        </div>

        <form className="evaliene-checkout-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <div className="evaliene-checkout-field">
              <label htmlFor="auth-name">Nama Pengajar</label>
              <input
                id="auth-name"
                type="text"
                required
                placeholder="Contoh: Rina Kusuma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
          )}

          <div className="evaliene-checkout-field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              required
              placeholder="nama@sekolah.sch.id"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="evaliene-checkout-field">
            <label htmlFor="auth-password">Kata Sandi</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              placeholder="Minimal 6 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="evaliene-checkout-submit"
            disabled={isLoading}
          >
            {isLoading
              ? "Memproses..."
              : mode === "register"
                ? "Buat Akun Rintisan Gratis"
                : "Masuk ke Workspace"}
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

        {infoMsg && (
          <div className="evaliene-checkout-confirmed" role="status">
            <h3>Konfirmasi Email</h3>
            <p>{infoMsg}</p>
          </div>
        )}
      </main>
    </div>
  );
}
