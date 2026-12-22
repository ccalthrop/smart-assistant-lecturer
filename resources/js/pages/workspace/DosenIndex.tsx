import { Head, Link, router } from "@inertiajs/react";
import { Check, Copy, DownloadSimple, MagnifyingGlass } from "@phosphor-icons/react";
import { useState } from "react";
import { WorkspaceShell, type WalletSummary } from "@/layouts/WorkspaceShell";

interface UserInfo {
  id: number;
  name: string;
  email: string;
  role: string;
  institution?: string | null;
}

interface DashboardKpis {
  total_assignments: number;
  active_assignments: number;
  total_submissions: number;
  pending_count: number;
  needs_review_count: number;
  validated_count: number;
  average_score: number | null;
}

interface AssignmentSummary {
  id: number;
  course_code: string | null;
  title: string;
  is_active: boolean;
  llm_model: string;
  due_date: string | null;
  submission_count: number;
  pending_count: number;
  graded_count: number;
  student_url: string;
}

interface SubmissionSummary {
  id: number;
  assignment_id: number;
  assignment_title: string;
  course_code: string | null;
  nim: string;
  student_name: string;
  status: "pending" | "grading" | "graded" | "validated" | "failed";
  ai_score: number | null;
  final_score: number | null;
  updated_at: string;
}

interface DosenIndexProps {
  user: UserInfo;
  wallet: WalletSummary;
  kpis: DashboardKpis;
  assignments: AssignmentSummary[];
  submissions: SubmissionSummary[];
  filters: {
    tugas?: number | null;
    status?: string | null;
    q?: string | null;
  };
  freeCap: number;
}

const STATUS_LABEL: Record<SubmissionSummary["status"], string> = {
  pending: "Menunggu",
  grading: "Mengoreksi",
  graded: "Siap Validasi",
  validated: "Tervalidasi",
  failed: "Gagal",
};

const STATUS_CLASS: Record<SubmissionSummary["status"], string> = {
  pending: "bg-[#EFE3D8] text-[#8A5B3E]",
  grading: "bg-[#EFE3D8] text-[#8A5B3E]",
  graded: "bg-[#E2E3D9] text-[#454A39]",
  validated: "bg-[#171715] text-white",
  failed: "bg-[#F8E8E6] text-[#7A271A]",
};

export default function DosenIndex({
  user,
  wallet,
  kpis,
  assignments,
  submissions,
  filters,
  freeCap,
}: DosenIndexProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState(filters.q ?? "");

  const selectedTugas = filters.tugas ? String(filters.tugas) : "";
  const selectedStatus = filters.status ?? "all";
  const exportUrl = selectedTugas
    ? `/dosen/ekspor?tugas=${encodeURIComponent(selectedTugas)}`
    : "/dosen/ekspor";

  function applyFilters(next: { tugas?: string; status?: string; q?: string }) {
    const params: Record<string, string> = {};
    const tugas = next.tugas ?? selectedTugas;
    const status = next.status ?? selectedStatus;
    const q = (next.q ?? searchText).trim();
    if (tugas) params.tugas = tugas;
    if (status && status !== "all") params.status = status;
    if (q) params.q = q;
    router.get("/dosen", params, { preserveState: true, replace: true });
  }

  async function copyStudentLink(assignment: AssignmentSummary) {
    const absoluteUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${assignment.student_url}`
        : assignment.student_url;
    try {
      await navigator.clipboard.writeText(absoluteUrl);
      setCopiedId(assignment.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === assignment.id ? null : prev)), 2000);
    } catch {
      window.prompt("Salin tautan portal pelajar:", absoluteUrl);
    }
  }

  return (
    <WorkspaceShell
      breadcrumb="Ringkasan"
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      exportUrl={exportUrl}
    >
      <Head title="Ruang Kerja Pengajar — Evaliene" />

      <div className="evaliene-ws-header">
        <div>
          <p className="evaliene-ws-kicker">Studio Evaluasi Berbasis Rubrik</p>
          <h1 className="evaliene-ws-title">Selamat datang, {user.name.split(" ")[0]}</h1>
          <p className="evaliene-ws-sub">
            Pantau antrean koreksi otomatis, salin tautan tugas untuk pelajar, dan validasi skor akhir dalam satu tampilan.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={exportUrl} className="evaliene-app-btn inline-flex items-center gap-1.5">
            <DownloadSimple size={15} />
            Ekspor CSV (UTF-8)
          </a>
          <Link href="/dosen/buat-tugas" className="evaliene-app-btn primary">
            + Buat Tugas &amp; Rubrik
          </Link>
        </div>
      </div>

      {wallet.plan_id === "free" && kpis.active_assignments >= freeCap && (
        <div className="evaliene-ws-banner">
          <div>
            <strong>Batas Paket Rintisan tercapai ({kpis.active_assignments}/{freeCap} kelas aktif).</strong>{" "}
            Nonaktifkan tugas yang sudah selesai atau tingkatkan ke Paket Pengajar untuk kelas tanpa batas.
          </div>
          <Link href="/checkout?plan=pro" className="evaliene-app-btn primary">
            Upgrade Paket
          </Link>
        </div>
      )}

      <section className="evaliene-ws-metrics" aria-label="Indikator Utama">
        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">Kelas / Tugas Aktif</div>
          <div className="evaliene-ws-metric-val">
            {kpis.active_assignments}
            {wallet.plan_id === "free" && (
              <span className="text-sm font-normal text-[#77766f]"> / {freeCap}</span>
            )}
          </div>
          <div className="evaliene-ws-metric-foot">{kpis.total_assignments} total tugas dibuat</div>
        </div>

        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">Total Submisi</div>
          <div className="evaliene-ws-metric-val">{kpis.total_submissions}</div>
          <div className="evaliene-ws-metric-foot">{kpis.pending_count} dalam antrean koreksi</div>
        </div>

        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">Siap Validasi</div>
          <div className="evaliene-ws-metric-val">{kpis.needs_review_count}</div>
          <div className="evaliene-ws-metric-foot">{kpis.validated_count} sudah divalidasi</div>
        </div>

        <div className="evaliene-ws-metric">
          <div className="evaliene-ws-metric-head">Rata-rata Skor</div>
          <div className="evaliene-ws-metric-val">
            {kpis.average_score !== null ? kpis.average_score.toFixed(1) : "—"}
          </div>
          <div className="evaliene-ws-metric-foot">Skala 0 – 100</div>
        </div>
      </section>

      <div className="evaliene-ws-grid">
        <section className="evaliene-ws-panel">
          <div className="evaliene-ws-panel-head">
            <div>
              <h2>Daftar Tugas &amp; Tautan Kelas</h2>
              <p className="text-xs text-[#77766f]">
                Bagikan tautan langsung agar pelajar dapat mengunggah jawaban tanpa login.
              </p>
            </div>
            <Link href="/dosen/buat-tugas" className="text-xs font-medium underline underline-offset-4 text-[#171715]">
              + Baru
            </Link>
          </div>

          {assignments.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#77766f]">
              Belum ada tugas. Mulai dengan membuat tugas pertama beserta rubrik 100%.
            </div>
          ) : (
            <div className="space-y-2">
              {assignments.map((assignment) => (
                <div key={assignment.id} className="evaliene-ws-class-row">
                  <div className="evaliene-ws-class-info">
                    <div className="flex items-center gap-2">
                      {assignment.course_code && (
                        <span className="evaliene-ws-class-code">{assignment.course_code}</span>
                      )}
                      {!assignment.is_active && (
                        <span className="rounded-full bg-[#EFECE5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#77766f]">
                          Arsip
                        </span>
                      )}
                    </div>
                    <strong className="block text-sm text-[#171715] mt-1">
                      {assignment.title}
                    </strong>
                    <small className="text-xs text-[#77766f]">
                      {assignment.submission_count} submisi · {assignment.graded_count} selesai · {assignment.pending_count} antre
                    </small>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void copyStudentLink(assignment)}
                      className="evaliene-ws-copy-btn inline-flex items-center gap-1"
                    >
                      {copiedId === assignment.id ? (
                        <>
                          <Check size={13} /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy size={13} /> Salin Link
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyFilters({
                          tugas: selectedTugas === String(assignment.id) ? "" : String(assignment.id),
                        })
                      }
                      className="evaliene-ws-copy-btn"
                    >
                      {selectedTugas === String(assignment.id) ? "Tampilkan Semua" : "Filter"}
                    </button>
                    <button
                      type="button"
                      onClick={() => router.post(`/dosen/tugas/${assignment.id}/status`)}
                      className="evaliene-ws-copy-btn"
                    >
                      {assignment.is_active ? "Arsipkan" : "Aktifkan"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="evaliene-ws-panel">
          <div className="evaliene-ws-panel-head">
            <div>
              <h2>Submisi Pelajar</h2>
              <p className="text-xs text-[#77766f]">
                Klik baris untuk melihat jawaban lengkap, log CoT, dan melakukan validasi / override.
              </p>
            </div>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <form
              className="relative flex-1 min-w-[200px]"
              onSubmit={(e) => {
                e.preventDefault();
                applyFilters({ q: searchText });
              }}
            >
              <MagnifyingGlass
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#77766f]"
              />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari nama, NIM/NIS, atau kode kelas..."
                className="w-full rounded-lg border border-[#DEDBD2] bg-white py-2 pl-9 pr-3 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
              />
            </form>

            <select
              aria-label="Filter status"
              value={selectedStatus}
              onChange={(e) => applyFilters({ status: e.target.value })}
              className="rounded-lg border border-[#DEDBD2] bg-white px-3 py-2 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Antre / Mengoreksi</option>
              <option value="graded">Siap Validasi</option>
              <option value="validated">Tervalidasi</option>
              <option value="failed">Gagal</option>
            </select>
          </div>

          <div className="evaliene-ws-table-wrap">
            {submissions.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#77766f]">
                Belum ada submisi yang cocok dengan filter saat ini.
              </div>
            ) : (
              <table className="evaliene-ws-table">
                <thead>
                  <tr>
                    <th>Pelajar</th>
                    <th>Tugas</th>
                    <th>Status</th>
                    <th>Skor AI</th>
                    <th>Skor Akhir</th>
                    <th className="text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {submissions.map((sub) => (
                    <tr key={sub.id}>
                      <td>
                        <div className="font-medium text-[#171715]">{sub.student_name}</div>
                        <div className="font-mono text-xs text-[#77766f]">{sub.nim}</div>
                      </td>
                      <td>
                        <div className="text-sm text-[#171715]">{sub.assignment_title}</div>
                        {sub.course_code && (
                          <div className="font-mono text-[11px] text-[#77766f]">{sub.course_code}</div>
                        )}
                      </td>
                      <td>
                        <span
                          className={`evaliene-ws-badge ${STATUS_CLASS[sub.status]}`}
                        >
                          {STATUS_LABEL[sub.status]}
                        </span>
                      </td>
                      <td className="font-mono text-sm">
                        {sub.ai_score !== null ? sub.ai_score.toFixed(1) : "—"}
                      </td>
                      <td className="font-mono text-sm font-semibold">
                        {sub.final_score !== null ? sub.final_score.toFixed(1) : "—"}
                      </td>
                      <td className="text-right">
                        <Link
                          href={`/dosen/validasi/${sub.id}`}
                          className="evaliene-ws-copy-btn"
                        >
                          Validasi →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
