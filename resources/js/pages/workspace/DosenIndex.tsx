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
  WorkspaceShell,
  type SidebarClassroom,
  type WalletSummary,
} from "@/layouts/WorkspaceShell";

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
  pending: "bg-[#EFE3D8] text-[#8A5B3E]",
  grading: "bg-[#EFE3D8] text-[#8A5B3E]",
  graded: "bg-[#E2E3D9] text-[#454A39]",
  validated: "bg-[#171715] text-[#F6F4EE]",
  failed: "bg-[#F8E8E6] text-[#7A271A]",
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
        {activeClassroom && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-3.5">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-[20px] leading-tight text-[#171715]">
                  {activeClassroom.name}
                </h1>
                {activeClassroom.academic_term && (
                  <span className="rounded-full bg-[#EFECE5] px-2.5 py-0.5 font-mono text-[10.5px] text-[#55594A]">
                    {activeClassroom.academic_term}
                  </span>
                )}
                {activeClassroom.is_archived && (
                  <span className="rounded-full bg-[#FAF1ED] px-2.5 py-0.5 font-mono text-[10.5px] text-[#7A271A]">
                    Arsip
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`/dosen/ekspor?kelas=${activeClassroom.id}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD2] bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#171715] transition-colors hover:border-[#171715]"
              >
                <DownloadSimple size={14} />
                <span>Rekap Nilai Kelas (CSV)</span>
              </a>
              <button
                type="button"
                onClick={() => router.post(`/dosen/kelas/${activeClassroom.id}/arsip`)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD2] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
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
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E3D5C5] bg-[#FAF4EC] px-4 py-3 text-[13px] text-[#5F442E]">
            <span>
              <strong>
                Batas kelas aktif tercapai ({kpis.active_assignments}/{freeCap}).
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

        {/* Glanceable 3-Metric Strip */}
        <section
          aria-label="Ringkasan"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          <button
            type="button"
            onClick={() => applyFilters({ status: selectedStatus === "graded" ? "all" : "graded" })}
            className={`rounded-[14px] border px-5 py-4 text-left transition-colors ${
              selectedStatus === "graded"
                ? "border-[#171715] bg-white"
                : "border-[#E6E3DA] bg-white hover:border-[#C9C4B8]"
            }`}
          >
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Menunggu Validasi
            </div>
            <div className="mt-1.5 flex items-baseline justify-between tabular-nums">
              <span className="font-serif text-[30px] leading-none text-[#171715]">
                {kpis.needs_review_count}
              </span>
              {kpis.pending_count > 0 && (
                <span className="font-mono text-[11px] text-[#8A5B3E]">
                  +{kpis.pending_count} antre AI
                </span>
              )}
            </div>
          </button>

          <div className="rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-4">
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Tervalidasi
            </div>
            <div className="mt-1.5 flex items-baseline justify-between tabular-nums">
              <span className="font-serif text-[30px] leading-none text-[#171715]">
                {kpis.validated_count}
              </span>
              <span className="font-mono text-[11px] text-[#77766F]">
                {kpis.average_score !== null
                  ? `Rata-rata ${kpis.average_score.toFixed(1)}`
                  : `${kpis.total_submissions} total`}
              </span>
            </div>
          </div>

          <Link
            href="/dosen/kuota"
            className="rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-4 transition-colors hover:border-[#C9C4B8]"
          >
            <div className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#77766F]">
              Sisa Kuota
            </div>
            <div className="mt-1.5 flex items-baseline justify-between tabular-nums">
              <span className="font-serif text-[30px] leading-none text-[#171715]">
                {remainingQuota}
              </span>
              <span className="font-mono text-[11px] uppercase text-[#55594A]">
                {wallet.plan_label}
              </span>
            </div>
          </Link>
        </section>

        {/* Assignments Row */}
        <section className="rounded-[16px] border border-[#E6E3DA] bg-white">
          <div className="flex items-center justify-between border-b border-[#EFEDE9] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#171715]">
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
            <div className="px-5 py-10 text-center">
              <p className="text-[13.5px] text-[#77766F]">Belum ada tugas dibuat.</p>
              <Link
                href="/dosen/buat-tugas"
                className="mt-3 inline-flex rounded-full bg-[#171715] px-4 py-2 text-[12.5px] font-semibold text-[#F6F4EE] hover:bg-[#55594A]"
              >
                Buat Tugas Pertama
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F1EFE9]">
              {assignments.map((assignment) => {
                const isSelected = selectedTugas === String(assignment.id);
                const progressPct =
                  assignment.submission_count > 0
                    ? Math.round((assignment.graded_count / assignment.submission_count) * 100)
                    : 0;

                return (
                  <div
                    key={assignment.id}
                    className={`flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 transition-colors ${
                      isSelected ? "bg-[#F6F4EE]" : "hover:bg-[#FBFAF8]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        applyFilters({ tugas: isSelected ? "" : String(assignment.id) })
                      }
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        {assignment.course_code && (
                          <span className="rounded bg-[#EFECE5] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#55594A]">
                            {assignment.course_code}
                          </span>
                        )}
                        <span className="truncate text-[14px] font-semibold text-[#171715]">
                          {assignment.title}
                        </span>
                        {!activeClassroom && assignment.classroom_name && (
                          <span className="rounded-full bg-[#F1EFE8] px-2 py-0.5 text-[10.5px] font-medium text-[#55594A]">
                            {assignment.classroom_name}
                          </span>
                        )}
                        {!assignment.is_active && (
                          <span className="rounded-full bg-[#EFECE5] px-2 py-0.5 font-mono text-[10px] uppercase text-[#77766F]">
                            Arsip
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex items-center gap-3">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#ECE9E1]">
                          <div
                            className="h-full rounded-full bg-[#55594A]"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-[#77766F] tabular-nums">
                          {assignment.graded_count}/{assignment.submission_count} dinilai
                          {assignment.pending_count > 0
                            ? ` · ${assignment.pending_count} antre`
                            : ""}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void copyStudentLink(assignment)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD2] bg-white px-3 py-1.5 text-[12px] font-medium text-[#171715] transition-colors hover:border-[#171715]"
                      >
                        {copiedId === assignment.id ? (
                          <>
                            <Check size={13} weight="bold" className="text-[#55594A]" />
                            <span>Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} />
                            <span>Salin Tautan</span>
                          </>
                        )}
                      </button>

                      <Link
                        href={`/dosen/buat-tugas?salin=${assignment.id}`}
                        title="Duplikasi untuk kelas atau semester baru"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDBD2] bg-white text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
                      >
                        <CopySimple size={14} />
                      </Link>

                      <a
                        href={`/dosen/ekspor?tugas=${assignment.id}`}
                        title="Ekspor CSV nilai tugas ini"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDBD2] bg-white text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
                      >
                        <DownloadSimple size={14} />
                      </a>

                      <button
                        type="button"
                        onClick={() => router.post(`/dosen/tugas/${assignment.id}/status`)}
                        title={assignment.is_active ? "Arsipkan tugas" : "Aktifkan kembali"}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDBD2] bg-white text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
                      >
                        {assignment.is_active ? (
                          <Archive size={14} />
                        ) : (
                          <ArrowCounterClockwise size={14} />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Submissions Validation Queue */}
        <section className="rounded-[16px] border border-[#E6E3DA] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEDE9] px-5 py-3.5">
            <h2 className="text-[14px] font-semibold text-[#171715]">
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
                  {submissions.map((sub) => (
                    <tr
                      key={sub.id}
                      onClick={() => router.visit(`/dosen/validasi/${sub.id}`)}
                      className="cursor-pointer transition-colors hover:bg-[#F6F4EE]"
                    >
                      <td className="px-5 py-3">
                        <div className="font-medium text-[#171715]">{sub.student_name}</div>
                        <div className="font-mono text-[11px] text-[#77766F]">{sub.nim}</div>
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
