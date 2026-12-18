"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, DownloadSimple, Plus } from "@phosphor-icons/react";
import { createClient } from "@/utils/supabase/client";
import {
  WorkspaceShell,
  type WalletSummary,
} from "@/components/workspace/app-shell";

interface AssignmentRow {
  id: string;
  course_code: string;
  title: string;
  model?: string | null;
  created_at?: string;
}

interface SubmissionRow {
  id: string;
  assignment_id: string;
  nim: string;
  student_name: string;
  ai_score: number | null;
  final_score: number | null;
  status: string;
  created_at?: string;
}

const PREVIEW_ASSIGNMENTS: AssignmentRow[] = [
  {
    id: "preview-1",
    course_code: "EKO-11",
    title: "Studi Kasus Elastisitas & Kebijakan Subsidi",
    model: "openai/gpt-oss-120b",
  },
  {
    id: "preview-2",
    course_code: "FIS-12",
    title: "Hukum Kekekalan Momentum & Tumbukan",
    model: "openai/gpt-oss-120b",
  },
];

const PREVIEW_SUBMISSIONS: SubmissionRow[] = [
  {
    id: "preview-sub-1",
    assignment_id: "preview-1",
    nim: "24081",
    student_name: "Budi Santoso",
    ai_score: 85,
    final_score: 85,
    status: "Graded",
  },
  {
    id: "preview-sub-2",
    assignment_id: "preview-1",
    nim: "24089",
    student_name: "Nadia Putri",
    ai_score: 92,
    final_score: 92,
    status: "Approved",
  },
  {
    id: "preview-sub-3",
    assignment_id: "preview-1",
    nim: "24094",
    student_name: "Siti Rahma",
    ai_score: 74,
    final_score: 78,
    status: "Overridden",
  },
];

export default function DosenDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [dbReady, setDbReady] = useState(true);
  const [educatorName, setEducatorName] = useState("");
  const [educatorEmail, setEducatorEmail] = useState("");
  const [wallet, setWallet] = useState<WalletSummary>({
    planId: "free",
    planLabel: "Paket Rintisan (Gratis)",
    monthlyQuota: 120,
    monthlyUsed: 0,
    paygCredits: 0,
  });

  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "review" | "approved">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Workspace Pengajar | Evaliene";
    let active = true;

    async function load() {
      try {
        const res = await fetch("/api/workspace/bootstrap", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;

        setAuthenticated(Boolean(data.authenticated));
        setDbReady(Boolean(data.dbReady));
        if (data.wallet) setWallet(data.wallet);
        if (data.user) {
          setEducatorName(data.user.name || "");
          setEducatorEmail(data.user.email || "");
        }

        if (data.authenticated && data.dbReady) {
          setAssignments(data.assignments ?? []);
          setSubmissions(data.submissions ?? []);
          if (data.assignments?.length > 0) {
            setActiveAssignmentId(data.assignments[0].id);
          }
        } else {
          setAssignments(PREVIEW_ASSIGNMENTS);
          setSubmissions(PREVIEW_SUBMISSIONS);
          setActiveAssignmentId("preview-1");
        }
      } catch (err) {
        console.error("Gagal memuat workspace:", err);
        if (active) {
          setAssignments(PREVIEW_ASSIGNMENTS);
          setSubmissions(PREVIEW_SUBMISSIONS);
          setActiveAssignmentId("preview-1");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const isPreview = !authenticated || !dbReady;

  const visibleSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      if (activeAssignmentId !== "all" && sub.assignment_id !== activeAssignmentId) {
        return false;
      }
      if (statusFilter === "review") {
        return sub.status !== "Approved" && sub.status !== "Overridden";
      }
      if (statusFilter === "approved") {
        return sub.status === "Approved" || sub.status === "Overridden";
      }
      return true;
    });
  }, [submissions, activeAssignmentId, statusFilter]);

  const remainingQuota =
    Math.max(0, wallet.monthlyQuota - wallet.monthlyUsed) + wallet.paygCredits;
  const gradedCount = submissions.filter((s) => s.ai_score !== null).length;
  const needsReviewCount = submissions.filter(
    (s) => s.status !== "Approved" && s.status !== "Overridden"
  ).length;
  const isFreeClassLimitReached =
    wallet.planId === "free" && authenticated && dbReady && assignments.length >= 3;

  const handleCopyLink = async (assignmentId: string) => {
    const url = `${window.location.origin}/mahasiswa?tugas=${assignmentId}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(assignmentId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCsv = () => {
    const headers = ["ID_Pelajar", "Nama_Pelajar", "Tugas_ID", "Skor_AI", "Nilai_Final", "Status"];
    const rows = visibleSubmissions.map((s) => [
      `"${s.nim}"`,
      `"${s.student_name}"`,
      `"${s.assignment_id}"`,
      s.ai_score ?? "",
      s.final_score ?? s.ai_score ?? "",
      `"${s.status}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `rekap-nilai-evaliene-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/masuk");
      router.refresh();
    } catch {
      router.push("/masuk");
    }
  };

  return (
    <WorkspaceShell
      breadcrumb="Ringkasan"
      educatorName={educatorName}
      educatorEmail={educatorEmail}
      authenticated={authenticated}
      wallet={wallet}
      onExportCsv={handleExportCsv}
      onSignOut={handleSignOut}
      rightActions={
        <>
          <button
            type="button"
            className="evaliene-app-btn"
            onClick={handleExportCsv}
          >
            <DownloadSimple size={15} /> Ekspor CSV
          </button>
          <Link
            href={isFreeClassLimitReached ? "/checkout?plan=pro" : "/dosen/buat-tugas"}
            className="evaliene-app-btn primary"
          >
            <Plus size={15} />{" "}
            {isFreeClassLimitReached ? "Upgrade Kelas (Maks 3)" : "Buat Tugas"}
          </Link>
        </>
      }
    >
      <div className="evaliene-ws-header">
        <div>
          <div className="evaliene-ws-kicker">
            EVALIENE WORKSPACE · {wallet.planLabel.toUpperCase()}
          </div>
          <h1 className="evaliene-ws-title">
            {educatorName ? `Selamat datang, ${educatorName}` : "Ringkasan Evaluasi"}
          </h1>
          <p className="evaliene-ws-sub">
            Kelola rubrik, pantau antrean validasi, dan ekspor nilai kelas dalam satu meja kerja.
          </p>
        </div>
      </div>

      {!authenticated && !loading && (
        <div className="evaliene-ws-banner">
          <span>
            Anda sedang melihat <strong>mode pratinjau</strong>. Masuk atau daftar akun gratis
            untuk menyimpan kelas &amp; mengaktifkan kuota <strong>120 submisi / bulan</strong>.
          </span>
          <Link href="/masuk">Daftar / Masuk Gratis →</Link>
        </div>
      )}

      {authenticated && !dbReady && !loading && (
        <div className="evaliene-ws-banner">
          <span>
            Akun terhubung, namun <strong>skema database Supabase belum aktif</strong> (atau project
            sedang resume). Jalankan migrasi SQL agar tugas &amp; nilai tersimpan permanen.
          </span>
        </div>
      )}

      {/* 3 Metric Cards matching Hero Mockup */}
      <div className="evaliene-ws-metrics">
        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">
            <span>Submisi Dinilai</span>
            <span>↗</span>
          </div>
          <div className="evaliene-ws-metric-val">{loading ? "—" : gradedCount}</div>
          <div className="evaliene-ws-metric-foot">
            <strong>{assignments.length} kelas aktif</strong>{" "}
            {wallet.planId === "free" ? "(maks. 3 di Paket Rintisan)" : ""}
          </div>
        </div>

        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">
            <span>Perlu Ditinjau</span>
            <span>◷</span>
          </div>
          <div className="evaliene-ws-metric-val">{loading ? "—" : needsReviewCount}</div>
          <div className="evaliene-ws-metric-foot">
            <strong>Siap validasi</strong> atau override manual
          </div>
        </div>

        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">
            <span>Sisa Kuota Bulan Ini</span>
            <span>✓</span>
          </div>
          <div className="evaliene-ws-metric-val">{loading ? "—" : remainingQuota}</div>
          <div className="evaliene-ws-metric-foot">
            Terpakai <strong>{wallet.monthlyUsed}</strong> dari {wallet.monthlyQuota}
            {wallet.paygCredits > 0 ? ` (+${wallet.paygCredits} PAYG)` : ""}
          </div>
        </div>
      </div>

      <div className="evaliene-ws-grid">
        {/* Left: Classes / Assignments List */}
        <section className="evaliene-ws-panel" aria-label="Daftar tugas & kelas">
          <div className="evaliene-ws-panel-head">
            <h2>Kelas &amp; Tugas Aktif</h2>
            <button
              type="button"
              className="evaliene-ws-copy-btn"
              onClick={() => setActiveAssignmentId("all")}
            >
              Semua ({assignments.length})
            </button>
          </div>

          {assignments.length === 0 ? (
            <div style={{ padding: "28px 8px", textAlign: "center", color: "#77766f", fontSize: "13px" }}>
              Belum ada tugas. Mulai dengan membuat tugas &amp; rubrik pertama Anda.
            </div>
          ) : (
            assignments.map((item) => {
              const isSelected = item.id === activeAssignmentId;
              const codeChar = (item.course_code || item.title || "E").charAt(0).toUpperCase();

              return (
                <div
                  key={item.id}
                  className={`evaliene-ws-class-row ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveAssignmentId(item.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setActiveAssignmentId(item.id);
                  }}
                >
                  <span className="evaliene-ws-class-code">{codeChar}</span>
                  <div className="evaliene-ws-class-info">
                    <b>{item.title}</b>
                    <small>{item.course_code || "UMUM"}</small>
                  </div>
                  <button
                    type="button"
                    className="evaliene-ws-copy-btn"
                    title="Salin link pengumpulan pelajar"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCopyLink(item.id);
                    }}
                  >
                    {copiedId === item.id ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Check size={12} /> Tersalin
                      </span>
                    ) : (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <Copy size={12} /> Link
                      </span>
                    )}
                  </button>
                </div>
              );
            })
          )}
        </section>

        {/* Right: Submissions Table */}
        <section className="evaliene-ws-panel" aria-label="Antrean penilaian">
          <div className="evaliene-ws-panel-head">
            <h2>Rekap &amp; Antrean Validasi</h2>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(
                [
                  { id: "all", label: "Semua" },
                  { id: "review", label: "Tinjau" },
                  { id: "approved", label: "Selesai" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className="evaliene-ws-copy-btn"
                  style={
                    statusFilter === tab.id
                      ? { background: "#171715", color: "#fff", borderColor: "#171715" }
                      : undefined
                  }
                  onClick={() => setStatusFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="evaliene-ws-table-wrap">
            <table className="evaliene-ws-table">
              <thead>
                <tr>
                  <th>ID Pelajar</th>
                  <th>Nama</th>
                  <th>Skor AI</th>
                  <th>Final</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibleSubmissions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", padding: "28px 8px", color: "#77766f" }}
                    >
                      Belum ada jawaban masuk untuk filter ini.
                    </td>
                  </tr>
                ) : (
                  visibleSubmissions.map((sub) => {
                    const isOverridden = sub.status === "Overridden";
                    const isApproved = sub.status === "Approved";

                    return (
                      <tr key={sub.id}>
                        <td style={{ fontFamily: "var(--mono)", fontSize: "12px" }}>
                          #{sub.nim}
                        </td>
                        <td style={{ fontWeight: 500 }}>{sub.student_name}</td>
                        <td style={{ fontVariantNumeric: "tabular-nums" }}>
                          {sub.ai_score ?? "—"}
                        </td>
                        <td style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                          {sub.final_score ?? sub.ai_score ?? "—"}
                        </td>
                        <td>
                          <span
                            className={`evaliene-ws-badge ${
                              isOverridden ? "override" : isApproved ? "" : "pending"
                            }`}
                          >
                            {isOverridden
                              ? "Override"
                              : isApproved
                                ? "Disetujui"
                                : "Perlu Tinjau"}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          {isPreview ? (
                            <Link href="/masuk" className="evaliene-ws-copy-btn">
                              Masuk →
                            </Link>
                          ) : (
                            <Link
                              href={`/dosen/validasi/${sub.id}`}
                              className="evaliene-ws-copy-btn"
                            >
                              Tinjau →
                            </Link>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
