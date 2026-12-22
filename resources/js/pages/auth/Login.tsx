import { Link, useForm, usePage } from "@inertiajs/react";
import React, { useState } from "react";
import { EvalieneBrandMark } from "@/layouts/WorkspaceShell";
import "@/layouts/workspace-shell.css";

interface LoginPageProps {
  initialMode?: "login" | "register";
  locale?: "id" | "en";
}

interface SharedAuthProps {
  status?: string | null;
  [key: string]: unknown;
}

const COPY = {
  id: {
    homeHref: "/",
    backLabel: "← Beranda",
    tabLogin: "Masuk",
    tabRegister: "Daftar",
    loginTitle: "Masuk ke Evaliene",
    registerTitle: "Buat akun pengajar",
    googleCta: "Lanjutkan dengan Google",
    divider: "atau dengan email",
    emailLabel: "Email",
    emailPlaceholder: "nama@institusi.ac.id",
    passwordLabel: "Kata sandi",
    passwordPlaceholder: "••••••••",
    confirmLabel: "Konfirmasi sandi",
    confirmPlaceholder: "Ulangi sandi",
    remember: "Ingat sesi di perangkat ini",
    submitLogin: "Masuk",
    submittingLogin: "Memproses...",
    nameLabel: "Nama lengkap",
    namePlaceholder: "Dr. Budi Santoso",
    institutionLabel: "Institusi (opsional)",
    institutionPlaceholder: "Sekolah / Universitas",
    submitRegister: "Buat Akun",
    submittingRegister: "Mendaftarkan...",
    quotaNote: "Termasuk 120 kuota koreksi / bulan.",
  },
  en: {
    homeHref: "/en",
    backLabel: "← Home",
    tabLogin: "Sign in",
    tabRegister: "Sign up",
    loginTitle: "Sign in to Evaliene",
    registerTitle: "Create an educator account",
    googleCta: "Continue with Google",
    divider: "or with email",
    emailLabel: "Email",
    emailPlaceholder: "you@institution.edu",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••",
    confirmLabel: "Confirm password",
    confirmPlaceholder: "Repeat password",
    remember: "Keep me signed in",
    submitLogin: "Sign in",
    submittingLogin: "Signing in...",
    nameLabel: "Full name",
    namePlaceholder: "Dr. Maya Lin",
    institutionLabel: "Institution (optional)",
    institutionPlaceholder: "School / University",
    submitRegister: "Create Account",
    submittingRegister: "Creating...",
    quotaNote: "Includes 120 free gradings / month.",
  },
} as const;

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.45 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.94H1.3v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.31A7.2 7.2 0 0 1 4.92 12c0-.8.14-1.58.38-2.31V6.6H1.3A12 12 0 0 0 0 12c0 1.94.46 3.77 1.3 5.4l4-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.6l4 3.09c.94-2.83 3.58-4.94 6.7-4.94Z"
      />
    </svg>
  );
}

export default function Login({ initialMode = "login", locale = "id" }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const { status } = usePage<SharedAuthProps>().props;
  const t = locale === "en" ? COPY.en : COPY.id;

  const loginForm = useForm({
    email: "",
    password: "",
    remember: false,
  });

  const registerForm = useForm({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    institution: "",
  });

  function handleLoginSubmit(event: React.FormEvent) {
    event.preventDefault();
    loginForm.post("/masuk");
  }

  function handleRegisterSubmit(event: React.FormEvent) {
    event.preventDefault();
    registerForm.post("/daftar");
  }

  const inputClass =
    "w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3.5 py-2.5 text-[14px] text-[#171715] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:outline-none";

  const labelClass =
    "block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F] mb-1.5";

  return (
    <div className="evaliene-auth-shell">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          href={t.homeHref}
          className="inline-flex items-center gap-2.5 font-serif text-[21px] tracking-[-0.02em] text-[#171715]"
        >
          <EvalieneBrandMark size={26} />
          <span>Evaliene</span>
        </Link>

        <Link
          href={t.homeHref}
          className="text-[13px] font-medium text-[#77766F] transition-colors hover:text-[#171715]"
        >
          {t.backLabel}
        </Link>
      </header>

      <main className="evaliene-auth-card my-10">
        <h1 className="font-serif text-[28px] leading-[1.15] tracking-[-0.025em] text-[#171715]">
          {mode === "login" ? t.loginTitle : t.registerTitle}
        </h1>

        <div className="evaliene-auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => setMode("login")}
            className={mode === "login" ? "active" : ""}
          >
            {t.tabLogin}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => setMode("register")}
            className={mode === "register" ? "active" : ""}
          >
            {t.tabRegister}
          </button>
        </div>

        {status && (
          <div className="mt-5 rounded-[10px] border border-[#E5C5B8] bg-[#FAF1ED] px-3.5 py-2.5 text-[13px] text-[#7A271A]">
            {status}
          </div>
        )}

        <a
          href="/auth/google/redirect"
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DEDBD2] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#171715] transition-colors hover:border-[#BDB8AC] hover:bg-[#F6F4EE]"
        >
          <GoogleIcon />
          <span>{t.googleCta}</span>
        </a>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-[#E5E2D9]" />
          <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#969089]">
            {t.divider}
          </span>
          <span className="h-px flex-1 bg-[#E5E2D9]" />
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className={labelClass}>
                {t.emailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={loginForm.data.email}
                onChange={(e) => loginForm.setData("email", e.target.value)}
                placeholder={t.emailPlaceholder}
                className={inputClass}
              />
              {loginForm.errors.email && (
                <p className="mt-1.5 text-xs text-[#7A271A]">{loginForm.errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className={labelClass}>
                {t.passwordLabel}
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={loginForm.data.password}
                onChange={(e) => loginForm.setData("password", e.target.value)}
                placeholder={t.passwordPlaceholder}
                className={inputClass}
              />
              {loginForm.errors.password && (
                <p className="mt-1.5 text-xs text-[#7A271A]">{loginForm.errors.password}</p>
              )}
            </div>

            <label className="flex cursor-pointer select-none items-center gap-2 text-[13px] text-[#55594A]">
              <input
                type="checkbox"
                checked={loginForm.data.remember}
                onChange={(e) => loginForm.setData("remember", e.target.checked)}
                className="h-4 w-4 rounded border-[#DEDBD2] accent-[#171715]"
              />
              {t.remember}
            </label>

            <button
              type="submit"
              disabled={loginForm.processing}
              className="w-full rounded-full bg-[#171715] px-4 py-2.5 text-[13.5px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-60"
            >
              {loginForm.processing ? t.submittingLogin : t.submitLogin}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-name" className={labelClass}>
                {t.nameLabel}
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={registerForm.data.name}
                onChange={(e) => registerForm.setData("name", e.target.value)}
                placeholder={t.namePlaceholder}
                className={inputClass}
              />
              {registerForm.errors.name && (
                <p className="mt-1.5 text-xs text-[#7A271A]">{registerForm.errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-email" className={labelClass}>
                {t.emailLabel}
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={registerForm.data.email}
                onChange={(e) => registerForm.setData("email", e.target.value)}
                placeholder={t.emailPlaceholder}
                className={inputClass}
              />
              {registerForm.errors.email && (
                <p className="mt-1.5 text-xs text-[#7A271A]">{registerForm.errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="reg-institution" className={labelClass}>
                {t.institutionLabel}
              </label>
              <input
                id="reg-institution"
                type="text"
                value={registerForm.data.institution}
                onChange={(e) => registerForm.setData("institution", e.target.value)}
                placeholder={t.institutionPlaceholder}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-password" className={labelClass}>
                  {t.passwordLabel}
                </label>
                <input
                  id="reg-password"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={registerForm.data.password}
                  onChange={(e) => registerForm.setData("password", e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="reg-password-confirm" className={labelClass}>
                  {t.confirmLabel}
                </label>
                <input
                  id="reg-password-confirm"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={registerForm.data.password_confirmation}
                  onChange={(e) => registerForm.setData("password_confirmation", e.target.value)}
                  placeholder={t.confirmPlaceholder}
                  className={inputClass}
                />
              </div>
            </div>
            {registerForm.errors.password && (
              <p className="text-xs text-[#7A271A]">{registerForm.errors.password}</p>
            )}

            <button
              type="submit"
              disabled={registerForm.processing}
              className="w-full rounded-full bg-[#171715] px-4 py-2.5 text-[13.5px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-60"
            >
              {registerForm.processing ? t.submittingRegister : t.submitRegister}
            </button>

            <p className="text-center text-[12px] text-[#77766F]">{t.quotaNote}</p>
          </form>
        )}
      </main>
    </div>
  );
}
