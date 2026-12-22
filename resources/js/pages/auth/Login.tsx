import { Link, useForm } from "@inertiajs/react";
import React, { useState } from "react";
import { EvalieneBrandMark } from "@/layouts/WorkspaceShell";
import "@/layouts/workspace-shell.css";

interface LoginPageProps {
  initialMode?: "login" | "register";
  locale?: "id" | "en";
}

const COPY = {
  id: {
    homeHref: "/",
    backLabel: "← Beranda",
    switchHref: (mode: "login" | "register") => (mode === "login" ? "/en/login" : "/en/register"),
    tabLogin: "Masuk",
    tabRegister: "Daftar",
    loginTitle: "Masuk ke Evaliene",
    registerTitle: "Buat akun baru",
    emailLabel: "Email",
    emailPlaceholder: "nama@institusi.ac.id",
    passwordLabel: "Kata sandi",
    passwordPlaceholder: "••••••••",
    confirmLabel: "Konfirmasi sandi",
    confirmPlaceholder: "Ulangi sandi",
    remember: "Ingat sesi di perangkat ini",
    submitLogin: "Masuk",
    submittingLogin: "Memproses...",
    roleLabel: "Peran",
    roleEducator: "Pengajar",
    roleStudent: "Pelajar",
    nameLabel: "Nama lengkap",
    namePlaceholder: "Dr. Budi Santoso",
    institutionLabel: "Institusi (opsional)",
    institutionPlaceholder: "Sekolah / Universitas",
    nimLabel: "NIM / NIS (opsional)",
    nimPlaceholder: "23012345",
    submitRegister: "Buat Akun",
    submittingRegister: "Mendaftarkan...",
    quotaNote: "Termasuk 120 kuota koreksi / bulan.",
  },
  en: {
    homeHref: "/en",
    backLabel: "← Home",
    switchHref: (mode: "login" | "register") => (mode === "login" ? "/masuk" : "/daftar"),
    tabLogin: "Sign in",
    tabRegister: "Sign up",
    loginTitle: "Sign in to Evaliene",
    registerTitle: "Create an account",
    emailLabel: "Email",
    emailPlaceholder: "you@institution.edu",
    passwordLabel: "Password",
    passwordPlaceholder: "••••••••",
    confirmLabel: "Confirm password",
    confirmPlaceholder: "Repeat password",
    remember: "Keep me signed in",
    submitLogin: "Sign in",
    submittingLogin: "Signing in...",
    roleLabel: "Role",
    roleEducator: "Educator",
    roleStudent: "Student",
    nameLabel: "Full name",
    namePlaceholder: "Dr. Maya Lin",
    institutionLabel: "Institution (optional)",
    institutionPlaceholder: "School / University",
    nimLabel: "Student ID (optional)",
    nimPlaceholder: "23012345",
    submitRegister: "Create Account",
    submittingRegister: "Creating...",
    quotaNote: "Includes 120 free gradings / month.",
  },
} as const;

export default function Login({ initialMode = "login", locale = "id" }: LoginPageProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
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
    role: "educator" as "educator" | "student",
    institution: "",
    student_id_number: "",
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

        <div className="flex items-center gap-3">
          <Link
            href={t.switchHref(mode)}
            className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
          >
            {locale === "id" ? "EN" : "ID"}
          </Link>
          <Link
            href={t.homeHref}
            className="text-[13px] font-medium text-[#77766F] transition-colors hover:text-[#171715]"
          >
            {t.backLabel}
          </Link>
        </div>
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

        {mode === "login" ? (
          <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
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
          <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-4">
            <div>
              <span className={labelClass}>{t.roleLabel}</span>
              <div className="grid grid-cols-2 gap-2">
                {(["educator", "student"] as const).map((role) => {
                  const active = registerForm.data.role === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => registerForm.setData("role", role)}
                      className={`rounded-[10px] border px-3 py-2 text-[13px] font-semibold transition-colors ${
                        active
                          ? "border-[#171715] bg-[#171715] text-[#F6F4EE]"
                          : "border-[#DEDBD2] bg-white text-[#55594A] hover:border-[#77766F]"
                      }`}
                    >
                      {role === "educator" ? t.roleEducator : t.roleStudent}
                    </button>
                  );
                })}
              </div>
              {registerForm.errors.role && (
                <p className="mt-1.5 text-xs text-[#7A271A]">{registerForm.errors.role}</p>
              )}
            </div>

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

            {registerForm.data.role === "student" && (
              <div>
                <label htmlFor="reg-nim" className={labelClass}>
                  {t.nimLabel}
                </label>
                <input
                  id="reg-nim"
                  type="text"
                  value={registerForm.data.student_id_number}
                  onChange={(e) => registerForm.setData("student_id_number", e.target.value)}
                  placeholder={t.nimPlaceholder}
                  className={inputClass}
                />
              </div>
            )}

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
