"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  DownloadSimple,
  House,
  List,
  Plus,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import "./app-shell.css";

export interface WalletSummary {
  planId: string;
  planLabel: string;
  monthlyQuota: number;
  monthlyUsed: number;
  paygCredits: number;
}

interface WorkspaceShellProps {
  breadcrumb: string;
  educatorName: string;
  educatorEmail: string;
  authenticated: boolean;
  wallet: WalletSummary;
  onExportCsv?: () => void;
  onSignOut?: () => void;
  rightActions?: ReactNode;
  children: ReactNode;
}

export function WorkspaceShell({
  breadcrumb,
  educatorName,
  educatorEmail,
  authenticated,
  wallet,
  onExportCsv,
  onSignOut,
  rightActions,
  children,
}: WorkspaceShellProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const usedPct = Math.min(
    100,
    Math.round((wallet.monthlyUsed / Math.max(1, wallet.monthlyQuota)) * 100)
  );
  const initial = (educatorName || educatorEmail || "E").charAt(0).toUpperCase();

  return (
    <div className="evaliene-app">
      <div
        className={`evaliene-app-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />

      <aside className={`evaliene-app-sidebar ${sidebarOpen ? "open" : ""}`}>
        <Link href="/" className="evaliene-app-brand" aria-label="Evaliene home">
          <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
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

        <div className="evaliene-app-ws-card">
          <span className="evaliene-app-ws-avatar" aria-hidden="true">
            E
          </span>
          <div>
            <b>Studio Evaluasi</b>
            <small>{wallet.planLabel}</small>
          </div>
        </div>

        <div className="evaliene-app-nav-label">Workspace</div>
        <nav className="evaliene-app-nav" aria-label="Navigasi Workspace">
          <Link
            href="/dosen"
            className={`evaliene-app-nav-item ${pathname === "/dosen" ? "active" : ""}`}
            onClick={() => setSidebarOpen(false)}
          >
            <House size={17} weight={pathname === "/dosen" ? "duotone" : "light"} />
            <span>Ringkasan</span>
          </Link>

          <Link
            href="/dosen/buat-tugas"
            className={`evaliene-app-nav-item ${
              pathname === "/dosen/buat-tugas" ? "active" : ""
            }`}
            onClick={() => setSidebarOpen(false)}
          >
            <Plus
              size={17}
              weight={pathname === "/dosen/buat-tugas" ? "duotone" : "light"}
            />
            <span>Buat Tugas &amp; Rubrik</span>
          </Link>

          <Link
            href="/mahasiswa"
            className="evaliene-app-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <BookOpen size={17} weight="light" />
            <span>Portal Pelajar</span>
            <span className="evaliene-app-nav-badge">↗</span>
          </Link>
        </nav>

        <div className="evaliene-app-nav-label spaced">Kelola</div>
        <nav className="evaliene-app-nav" aria-label="Kelola">
          {onExportCsv ? (
            <button
              type="button"
              className="evaliene-app-nav-item"
              onClick={() => {
                onExportCsv();
                setSidebarOpen(false);
              }}
            >
              <DownloadSimple size={17} weight="light" />
              <span>Ekspor Nilai (CSV)</span>
            </button>
          ) : null}

          <Link
            href="/checkout?plan=pro"
            className="evaliene-app-nav-item"
            onClick={() => setSidebarOpen(false)}
          >
            <Sparkle size={17} weight="light" />
            <span>Upgrade / Beli Kredit</span>
            <span className="evaliene-app-nav-dot" />
          </Link>
        </nav>

        <div className="evaliene-app-quota">
          <div className="evaliene-app-quota-top">
            <span>Kuota Evaluasi</span>
            <span className="evaliene-app-quota-tier">{wallet.planId}</span>
          </div>
          <div className="evaliene-app-quota-nums">
            <span>
              {wallet.monthlyUsed} / {wallet.monthlyQuota}
            </span>
            {wallet.paygCredits > 0 && <span>+{wallet.paygCredits} PAYG</span>}
          </div>
          <div className="evaliene-app-quota-track">
            <div
              className="evaliene-app-quota-fill"
              style={{ width: `${usedPct}%` }}
            />
          </div>
          <Link href="/checkout?plan=payg" className="evaliene-app-quota-link">
            Top-up Kredit Rp 39.000 →
          </Link>
        </div>

        <div className="evaliene-app-profile">
          <span className="evaliene-app-profile-avatar" aria-hidden="true">
            {initial}
          </span>
          <div className="evaliene-app-profile-meta">
            <b>{educatorName || "Mode Pratinjau"}</b>
            <small>{educatorEmail || "Belum masuk akun"}</small>
          </div>
          {authenticated && onSignOut ? (
            <button
              type="button"
              onClick={onSignOut}
              className="evaliene-app-profile-btn"
            >
              Keluar
            </button>
          ) : (
            <Link href="/masuk" className="evaliene-app-profile-btn">
              Masuk
            </Link>
          )}
        </div>
      </aside>

      <div className="evaliene-app-main">
        <header className="evaliene-app-toolbar">
          <div className="evaliene-app-toolbar-left">
            <button
              type="button"
              className="evaliene-app-mobile-menu"
              aria-label={sidebarOpen ? "Tutup menu" : "Buka menu"}
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {sidebarOpen ? <X size={18} /> : <List size={18} />}
            </button>
            <div className="evaliene-app-breadcrumb">
              Workspace <span>/</span> <strong>{breadcrumb}</strong>
            </div>
          </div>

          <div className="evaliene-app-toolbar-actions">
            {rightActions ?? (
              <>
                <Link href="/mahasiswa" className="evaliene-app-btn">
                  Portal Pelajar ↗
                </Link>
                <Link href="/dosen/buat-tugas" className="evaliene-app-btn primary">
                  + Buat Tugas
                </Link>
              </>
            )}
          </div>
        </header>

        <main className="evaliene-app-content">{children}</main>
      </div>
    </div>
  );
}
