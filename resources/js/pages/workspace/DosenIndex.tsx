import { Link, router } from "@inertiajs/react";
import {
  Archive,
  ArrowCounterClockwise,
  Check,
  Copy,
  CopySimple,
  DownloadSimple,
  MagnifyingGlass,
  Plus,
} from "@phosphor-icons/react";
import { useState } from "react";
import {
  EmptyNotebookArt,
  KurzgesagtGrain,
  QuotaOrbitArt,
  ReviewPaperArt,
  ValidatedSealArt,
} from "@/components/workspace/KurzgesagtArt";
import {
  WorkspaceShell,
  type SidebarClassroom,
  type WalletSummary,
} from "@/layouts/WorkspaceShell";
import { getAvatarTone, getEditorialSwatch } from "@/lib/editorial-palette";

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
  classroom_id: number | null;
  classroom_name: string | null;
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
  classrooms: SidebarClassroom[];
  assignments: AssignmentSummary[];
  submissions: SubmissionSummary[];
  filters: {
    kelas?: number | null;
    tugas?: number | null;
    status?: string | null;
    q?: string | null;
  };
  freeCap: number;
}

const STATUS_LABEL: Record<SubmissionSummary["status"], string> = {
  pending: "Antre",
  grading: "Mengoreksi",
  graded: "Siap Validasi",
  validated: "Tervalidasi",
  failed: "Gagal",
};

const STATUS_CLASS: Record<SubmissionSummary["status"], string> = {
  pending: "bg-[#2C3E57] text-[#FAF8F2]",
  grading: "bg-[#2C3E57] text-[#FAF8F2]",
  graded: "bg-[#F2B84B] text-[#1D1709]",
  validated: "bg-[#266E67] text-[#FAF8F2]",
  failed: "bg-[#D4654C] text-[#FAF8F2]",
};

export default function DosenIndex({
  user,
  wallet,
  kpis,
  classrooms,
  assignments,
  submissions,
  filters,
  freeCap,
}: DosenIndexProps) {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [searchText, setSearchText] = useState(filters.q ?? "");

  const selectedKelas = filters.kelas ? String(filters.kelas) : "";
  const activeClassroom = filters.kelas
    ? classrooms.find((c) => c.id === filters.kelas) ?? null
    : null;
  const selectedTugas = filters.tugas ? String(filters.tugas) : "";
  const selectedStatus = filters.status ?? "all";
  const remainingQuota =
    Math.max(0, wallet.monthly_quota - wallet.monthly_used) + wallet.payg_credits;

  function applyFilters(next: { kelas?: string; tugas?: string; status?: string; q?: string }) {
    const params: Record<string, string> = {};
    const kelas = next.kelas ?? selectedKelas;
    const tugas = next.tugas ?? selectedTugas;
    const status = next.status ?? selectedStatus;
    const q = (next.q ?? searchText).trim();
    if (kelas) params.kelas = kelas;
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
      window.setTimeout(
        () => setCopiedId((prev) => (prev === assignment.id ? null : prev)),
        1800,
      );
    } catch {
      window.prompt("Salin tautan pengumpulan:", absoluteUrl);
    }
  }

  const activeClassSwatch = activeClassroom ? getEditorialSwatch(activeClassroom.id) : null;

  return (
    <WorkspaceShell
      breadcrumb={activeClassroom ? activeClassroom.name : "Ringkasan"}
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      classrooms={classrooms}
      activeClassroomId={activeClassroom?.id ?? null}
      rightActions={
        <Link
          href={
            activeClassroom
              ? `/dosen/buat-tugas?kelas=${activeClassroom.id}`
              : "/dosen/buat-tugas"
          }
          className="evaliene-app-btn primary"
        >
          <Plus size={14} weight="bold" />
          <span>Buat Tugas</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-6xl space-y-6">
        {activeClassroom && activeClassSwatch && (
          <div
            className={`relative flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-[20px] px-5 py-4 ${activeClassSwatch.surface}`}
          >
            <KurzgesagtGrain id="ev-grain-classroom" />
            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <h1 className={`font-serif text-[22px] leading-tight ${activeClassSwatch.ink}`}>
                {activeClassroom.name}
              </h1>
              {activeClassroom.academic_term && (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${activeClassSwatch.badge}`}
                >
                  {activeClassroom.academic_term}
                </span>
              )}
              {activeClassroom.is_archived && (
                <span className="rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                  Arsip
                </span>
              )}
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2">
              <a
                href={`/dosen/ekspor?kelas=${activeClassroom.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#171715] shadow-xs transition-transform hover:scale-[1.02]"
              >
                <DownloadSimple size={14} />
                <span>Rekap Nilai Kelas (CSV)</span>
              </a>
              <button
                type="button"
                onClick={() => router.post(`/dosen/kelas/${activeClassroom.id}/arsip`)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${activeClassSwatch.iconBtn}`}
              >
                {activeClassroom.is_archived ? (
                  <>
                    <ArrowCounterClockwise size={13} />
                    <span>Aktifkan Kelas</span>
                  </>
                ) : (
                  <>
                    <Archive size={13} />
                    <span>Arsipkan Kelas</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {wallet.plan_id === "free" && kpis.active_assignments >= freeCap && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#ECC7B9] bg-[#FBE7DF] px-4 py-3 text-[13px] text-[#572419]">
            <span>
              <strong>
                Batas tugas aktif tercapai ({kpis.active_assignments}/{freeCap}).
              </strong>{" "}
              Arsipkan tugas selesai atau tingkatkan paket untuk kelas tanpa batas.
            </span>
            <Link
              href="/dosen/kuota"
              className="rounded-full bg-[#171715] px-3.5 py-1.5 text-[12px] font-semibold text-[#F6F4EE] hover:bg-[#55594A]"
            >
              Kelola Paket
            </Link>
          </div>
        )}

        {/* Rich Editorial Color-Blocked KPI Strip */}
        <section
          aria-label="Ringkasan"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => applyFilters({ status: selectedStatus === "graded" ? "all" : "graded" })}
            className={`group relative overflow-hidden rounded-[20px] px-5 py-5 text-left transition-all duration-200 hover:-translate-y-0.5 ${
              selectedStatus === "graded"
                ? "bg-[#F2B84B] ring-2 ring-[#171715] shadow-[0_12px_28px_rgba(242,184,75,0.3)]"
                : "bg-[#F2B84B] shadow-[0_6px_18px_rgba(242,184,75,0.2)]"
            }`}
          >
            <KurzgesagtGrain id="ev-grain-review" />
            <div className="relative z-10 pr-20">
              <div className="text-[12.5px] font-semibold text-[#4D390D]">
                Menunggu Validasi
              </div>
              <div className="mt-2 font-serif text-[36px] leading-none text-[#1D1709] tabular-nums">
                {kpis.needs_review_count}
              </div>
              <div className="mt-2.5 text-[11.5px] font-medium text-[#4D390D]/85 tabular-nums">
                {kpis.pending_count > 0
                  ? `+${kpis.pending_count} dalam antrean AI`
                  : "Klik untuk memfilter"}
              </div>
            </div>
            <ReviewPaperArt className="pointer-events-none absolute -bottom-2 right-1 h-24 w-24 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2" />
          </button>

          <div className="group relative overflow-hidden rounded-[20px] bg-[#266E67] px-5 py-5 shadow-[0_6px_18px_rgba(38,110,103,0.2)]">
            <KurzgesagtGrain id="ev-grain-valid" />
            <div className="relative z-10 pr-20">
              <div className="text-[12.5px] font-semibold text-[#CFECE8]">
                Tervalidasi
              </div>
              <div className="mt-2 font-serif text-[36px] leading-none text-[#FAF8F2] tabular-nums">
                {kpis.validated_count}
              </div>
              <div className="mt-2.5 text-[11.5px] font-medium text-[#CFECE8]/90 tabular-nums">
                {kpis.average_score !== null
                  ? `Rata-rata skor ${kpis.average_score.toFixed(1)}`
                  : `${kpis.total_submissions} total submisi`}
              </div>
            </div>
            <ValidatedSealArt className="pointer-events-none absolute -bottom-2 right-1 h-24 w-24 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-2" />
          </div>

          <Link
            href="/dosen/kuota"
            className="group relative overflow-hidden rounded-[20px] bg-[#D4654C] px-5 py-5 shadow-[0_8px_22px_rgba(212,101,76,0.22)] transition-all duration-200 hover:-translate-y-0.5"
          >
            <KurzgesagtGrain id="ev-grain-quota" />
            <div className="relative z-10 pr-20">
              <div className="text-[12.5px] font-semibold text-[#FCE0D8]">
                Sisa Kuota
              </div>
              <div className="mt-2 font-serif text-[36px] leading-none text-[#FAF8F2] tabular-nums">
                {remainingQuota}
              </div>
              <div className="mt-2.5 text-[11.5px] font-medium text-[#FCE0D8]/90">
                {wallet.plan_label}
              </div>
            </div>
            <QuotaOrbitArt className="pointer-events-none absolute -bottom-2 right-1 h-24 w-24 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2" />
          </Link>
        </section>

        {/* Color-Coded Assignments Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[15px] font-semibold text-[#171715]">
              Tugas ({assignments.length})
            </h2>
            {selectedTugas && (
              <button
                type="button"
                onClick={() => applyFilters({ tugas: "" })}
                className="text-[12px] font-medium text-[#55594A] underline underline-offset-4 hover:text-[#171715]"
              >
                Tampilkan semua tugas
              </button>
            )}
          </div>

          {assignments.length === 0 ? (
            <div className="flex flex-col items-center rounded-[18px] border border-[#E6E3DA] bg-white px-6 py-10 text-center">
              <EmptyNotebookArt className="h-28 w-32" />
              <p className="mt-3 font-serif text-[19px] text-[#171715]">
                Belum ada tugas di sini
              </p>
              <p className="mt-1 text-[13px] text-[#77766F]">
                Buat tugas pertama Anda lengkap dengan rubrik penilaian dan bagikan tautannya.
              </p>
              <Link
                href={
                  activeClassroom
                    ? `/dosen/buat-tugas?kelas=${activeClassroom.id}`
                    : "/dosen/buat-tugas"
                }
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#171715] px-4 py-2 text-[12.5px] font-semibold text-[#F6F4EE] hover:bg-[#55594A]"
              >
                <Plus size={14} weight="bold" />
                <span>Buat Tugas Pertama</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {assignments.map((assignment) => {
                const isSelected = selectedTugas === String(assignment.id);
                const swatch = getEditorialSwatch(assignment.classroom_id ?? assignment.id);
                const progressPct =
                  assignment.submission_count > 0
                    ? Math.round((assignment.graded_count / assignment.submission_count) * 100)
                    : 0;

                return (
                  <div
                    key={assignment.id}
                    className={`relative flex flex-col justify-between gap-4 overflow-hidden rounded-[20px] p-5 transition-all duration-200 ${
                      !assignment.is_active
                        ? "bg-[#3A3C42] text-white opacity-80"
                        : isSelected
                          ? `${swatch.surface} ring-2 ring-[#171715] shadow-[0_14px_30px_rgba(23,23,21,0.18)]`
                          : `${swatch.surface} shadow-[0_8px_22px_rgba(23,23,21,0.1)] hover:-translate-y-0.5`
                    }`}
                  >
                    {/* Kurzgesagt geometric hue-shifted corner arc */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 120"
                      className="pointer-events-none absolute -bottom-4 -right-4 h-36 w-44 opacity-90"
                    >
                      <circle
                        cx="145"
                        cy="105"
                        r="72"
                        fill={assignment.is_active ? swatch.arcFill : "#2B2D33"}
                      />
                      <circle
                        cx="145"
                        cy="105"
                        r="92"
                        fill="none"
                        stroke="white"
                        strokeOpacity="0.16"
                        strokeWidth="1.5"
                        strokeDasharray="4 6"
                      />
                    </svg>
                    <KurzgesagtGrain id={`ev-grain-card-${assignment.id}`} />

                    <button
                      type="button"
                      onClick={() =>
                        applyFilters({ tugas: isSelected ? "" : String(assignment.id) })
                      }
                      className="relative z-10 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        {assignment.course_code && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                              assignment.is_active ? swatch.badge : "bg-white/15 text-white"
                            }`}
                          >
                            {assignment.course_code}
                          </span>
                        )}
                        {!activeClassroom && assignment.classroom_name && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                              assignment.is_active ? swatch.badge : "bg-white/15 text-white"
                            }`}
                          >
                            {assignment.classroom_name}
                          </span>
                        )}
                        {!assignment.is_active && (
                          <span className="rounded-full bg-black/25 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white/85">
                            Arsip
                          </span>
                        )}
                      </div>

                      <h3
                        className={`mt-2.5 font-serif text-[20px] leading-snug ${
                          assignment.is_active ? swatch.ink : "text-white"
                        }`}
                      >
                        {assignment.title}
                      </h3>

                      <div className="mt-3.5 flex items-center gap-3">
                        <div
                          className={`h-2 flex-1 overflow-hidden rounded-full ${
                            assignment.is_active ? swatch.barTrack : "bg-black/25"
                          }`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              assignment.is_active ? swatch.barFill : "bg-white/70"
                            }`}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <span
                          className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                            assignment.is_active ? swatch.muted : "text-white/80"
                          }`}
                        >
                          {assignment.graded_count}/{assignment.submission_count} dinilai
                        </span>
                      </div>
                    </button>

                    <div className="relative z-10 flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void copyStudentLink(assignment)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#171715] shadow-xs transition-transform hover:scale-[1.02]"
                      >
                        {copiedId === assignment.id ? (
                          <>
                            <Check size={13} weight="bold" className="text-[#216E6A]" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>Salin Tautan</span>
                          </>
                        )}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/dosen/buat-tugas?salin=${assignment.id}`}
                          title="Duplikasi untuk kelas atau semester baru"
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            assignment.is_active
                              ? swatch.iconBtn
                              : "bg-white/15 text-white hover:bg-white/25"
                          }`}
                        >
                          <CopySimple size={14} />
                        </Link>

                        <a
                          href={`/dosen/ekspor?tugas=${assignment.id}`}
                          title="Ekspor CSV nilai tugas ini"
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            assignment.is_active
                              ? swatch.iconBtn
                              : "bg-white/15 text-white hover:bg-white/25"
                          }`}
                        >
                          <DownloadSimple size={14} />
                        </a>

                        <button
                          type="button"
                          onClick={() => router.post(`/dosen/tugas/${assignment.id}/status`)}
                          title={assignment.is_active ? "Arsipkan tugas" : "Aktifkan kembali"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            assignment.is_active
                              ? swatch.iconBtn
                              : "bg-white/15 text-white hover:bg-white/25"
                          }`}
                        >
                          {assignment.is_active ? (
                            <Archive size={14} />
                          ) : (
                            <ArrowCounterClockwise size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Vola-Inspired Submissions Validation Table */}
        <section className="rounded-[18px] border border-[#E6E3DA] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEDE9] px-5 py-3.5">
            <h2 className="text-[14.5px] font-semibold text-[#171715]">
              Antrean Penilaian
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <form
                className="relative"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyFilters({ q: searchText });
                }}
              >
                <MagnifyingGlass
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#969089]"
                />
                <input
                  type="search"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Cari nama atau NIM..."
                  className="w-48 rounded-full border border-[#DEDBD2] bg-[#FBFAF8] py-1.5 pl-8 pr-3 text-[12.5px] text-[#171715] placeholder:text-[#969089] focus:border-[#55594A] focus:bg-white focus:outline-none sm:w-56"
                />
              </form>

              <select
                aria-label="Filter status"
                value={selectedStatus}
                onChange={(e) => applyFilters({ status: e.target.value })}
                className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1.5 text-[12.5px] text-[#171715] focus:border-[#55594A] focus:outline-none"
              >
                <option value="all">Semua</option>
                <option value="graded">Siap Validasi</option>
                <option value="pending">Antre</option>
                <option value="validated">Tervalidasi</option>
                <option value="failed">Gagal</option>
              </select>
            </div>
          </div>

          {submissions.length === 0 ? (
            <div className="px-5 py-10 text-center text-[13px] text-[#77766F]">
              Belum ada submisi untuk filter ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#EFEDE9] font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#969089]">
                    <th className="px-5 py-2.5 font-medium">Pelajar</th>
                    <th className="px-5 py-2.5 font-medium">Tugas</th>
                    <th className="px-5 py-2.5 font-medium">Status</th>
                    <th className="px-5 py-2.5 text-right font-medium">AI</th>
                    <th className="px-5 py-2.5 text-right font-medium">Akhir</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFE9] tabular-nums">
                  {submissions.map((sub) => {
                    const initials = sub.student_name
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part.charAt(0).toUpperCase())
                      .join("");

                    return (
                      <tr
                        key={sub.id}
                        onClick={() => router.visit(`/dosen/validasi/${sub.id}`)}
                        className="cursor-pointer transition-colors hover:bg-[#FAF8F3]"
                      >
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${getAvatarTone(sub.student_name)}`}
                            >
                              {initials || "P"}
                            </span>
                            <div>
                              <div className="font-medium text-[#171715]">{sub.student_name}</div>
                              <div className="font-mono text-[11px] text-[#77766F]">{sub.nim}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="text-[#171715]">{sub.assignment_title}</div>
                          {sub.course_code && (
                            <div className="font-mono text-[11px] text-[#969089]">
                              {sub.course_code}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_CLASS[sub.status]}`}
                          >
                            {STATUS_LABEL[sub.status]}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-[#77766F]">
                          {sub.ai_score !== null ? sub.ai_score.toFixed(1) : "—"}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-[#171715]">
                          {sub.final_score !== null ? sub.final_score.toFixed(1) : "—"}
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
