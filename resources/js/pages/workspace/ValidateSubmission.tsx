import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, CaretDown, CheckCircle, ClockCounterClockwise } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { WorkspaceShell, type WalletSummary } from "@/layouts/WorkspaceShell";

interface UserInfo {
  id: number;
  name: string;
  email: string;
}

interface AssignmentInfo {
  id: number;
  course_code: string | null;
  title: string;
  question: string;
  reference_context: string | null;
  llm_model: string;
}

interface RubricDef {
  id: number;
  aspect_name: string;
  weight: number;
  description: string | null;
}

interface RubricScoreRow {
  id: number;
  aspect_name: string;
  score: number;
  feedback_text: string;
}

interface SubmissionInfo {
  id: number;
  nim: string;
  student_name: string;
  file_path: string | null;
  raw_answer_text: string;
  ai_score: number | null;
  final_score: number | null;
  status: string;
  cot_log: string | null;
  updated_at: string;
}

interface AuditLogRow {
  id: number;
  actor_name: string;
  action: "approve" | "override";
  previous_score: number | null;
  new_score: number;
  reason: string | null;
  created_at: string;
}

interface ValidateSubmissionProps {
  user: UserInfo;
  wallet: WalletSummary;
  submission: SubmissionInfo;
  assignment: AssignmentInfo;
  rubrics: RubricDef[];
  rubricScores: RubricScoreRow[];
  auditLogs: AuditLogRow[];
}

export default function ValidateSubmission({
  user,
  wallet,
  submission,
  assignment,
  rubrics,
  rubricScores,
  auditLogs,
}: ValidateSubmissionProps) {
  const [leftTab, setLeftTab] = useState<"answer" | "cot" | "prompt">("answer");
  const [showAudit, setShowAudit] = useState(false);

  const initialAspects =
    rubrics.length > 0
      ? rubrics.map((r) => {
          const matched = rubricScores.find(
            (s) => s.aspect_name.toLowerCase() === r.aspect_name.toLowerCase(),
          );
          return {
            aspect_name: r.aspect_name,
            weight: r.weight,
            score: matched ? matched.score : submission.final_score ?? submission.ai_score ?? 50,
            feedback_text: matched ? matched.feedback_text : "",
          };
        })
      : rubricScores.map((s) => ({
          aspect_name: s.aspect_name,
          weight: 100 / Math.max(1, rubricScores.length),
          score: s.score,
          feedback_text: s.feedback_text,
        }));

  const form = useForm({
    action: "override" as "approve" | "override",
    final_score: submission.final_score ?? submission.ai_score ?? 0,
    reason: "",
    rubric_scores: initialAspects,
  });

  const computedWeightedScore = useMemo(() => {
    if (form.data.rubric_scores.length === 0) {
      return Number(form.data.final_score) || 0;
    }
    const totalWeight = form.data.rubric_scores.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) return Number(form.data.final_score) || 0;
    const weighted =
      form.data.rubric_scores.reduce((sum, item) => sum + item.score * item.weight, 0) /
      totalWeight;
    return Math.round(weighted * 100) / 100;
  }, [form.data.rubric_scores, form.data.final_score]);

  function updateAspect(idx: number, score: number, feedback_text?: string) {
    form.setData(
      "rubric_scores",
      form.data.rubric_scores.map((row, i) =>
        i === idx
          ? {
              ...row,
              score,
              feedback_text: feedback_text !== undefined ? feedback_text : row.feedback_text,
            }
          : row,
      ),
    );
  }

  function submitAction(action: "approve" | "override") {
    form.transform((data) => ({
      action,
      final_score:
        action === "approve"
          ? submission.final_score ?? submission.ai_score ?? 0
          : computedWeightedScore,
      reason: data.reason,
      rubric_scores: data.rubric_scores.map((r) => ({
        aspect_name: r.aspect_name,
        score: r.score,
        feedback_text: r.feedback_text,
      })),
    }));
    form.post(`/dosen/validasi/${submission.id}`, {
      preserveScroll: true,
    });
  }

  return (
    <WorkspaceShell
      breadcrumb={`${submission.student_name} (${submission.nim})`}
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      defaultCollapsed
      rightActions={
        <Link href="/dosen" className="evaliene-app-btn">
          <ArrowLeft size={14} />
          <span>Ringkasan</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Compact Student & Score Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-[#E6E3DA] bg-white px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {assignment.course_code && (
                <span className="rounded bg-[#EFECE5] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#55594A]">
                  {assignment.course_code}
                </span>
              )}
              <span className="truncate text-[13px] text-[#77766F]">{assignment.title}</span>
            </div>
            <h1 className="mt-0.5 font-serif text-[22px] leading-tight text-[#171715]">
              {submission.student_name}{" "}
              <span className="font-mono text-[13px] font-normal text-[#77766F]">
                {submission.nim}
              </span>
            </h1>
          </div>

          <div className="flex items-center gap-5 tabular-nums">
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#969089]">
                AI
              </div>
              <div className="font-mono text-[18px] font-semibold text-[#55594A]">
                {submission.ai_score !== null ? submission.ai_score.toFixed(1) : "—"}
              </div>
            </div>
            <div className="h-7 w-px bg-[#ECE9E1]" />
            <div className="text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#969089]">
                Akhir
              </div>
              <div className="font-mono text-[18px] font-bold text-[#171715]">
                {computedWeightedScore.toFixed(1)}
              </div>
            </div>
          </div>
        </div>

        {/* 50/50 Focused Split-Pane */}
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          {/* Left Reading Pane */}
          <section className="rounded-[16px] border border-[#E6E3DA] bg-white">
            <div className="flex items-center justify-between border-b border-[#EFEDE9] px-4 py-2.5">
              <div className="inline-flex rounded-full bg-[#F1EFE8] p-0.5 text-[12px] font-medium">
                {(
                  [
                    ["answer", "Jawaban"],
                    ["cot", "Penalaran AI"],
                    ["prompt", "Soal"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLeftTab(key)}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      leftTab === key
                        ? "bg-white text-[#171715] shadow-xs"
                        : "text-[#77766F] hover:text-[#171715]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {submission.file_path && (
                <span className="font-mono text-[10.5px] text-[#969089]">Lampiran berkas</span>
              )}
            </div>

            <div className="p-5">
              {leftTab === "answer" && (
                <pre className="max-h-[620px] overflow-auto whitespace-pre-wrap font-sans text-[14px] leading-[1.7] text-[#252320]">
                  {submission.raw_answer_text}
                </pre>
              )}
              {leftTab === "cot" && (
                <pre className="max-h-[620px] overflow-auto whitespace-pre-wrap font-mono text-[12px] leading-[1.65] text-[#45433D]">
                  {submission.cot_log || "Log penalaran belum tersedia."}
                </pre>
              )}
              {leftTab === "prompt" && (
                <div className="space-y-4 text-[13.5px] leading-relaxed text-[#252320]">
                  <div>
                    <div className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#969089]">
                      Instruksi Tugas
                    </div>
                    <p className="whitespace-pre-wrap">{assignment.question}</p>
                  </div>
                  {assignment.reference_context && (
                    <div className="rounded-[12px] bg-[#F6F4EE] p-4">
                      <div className="mb-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#77766F]">
                        Kunci / Referensi
                      </div>
                      <p className="whitespace-pre-wrap text-[13px] text-[#55594A]">
                        {assignment.reference_context}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Right Grading & Override Pane */}
          <div className="space-y-4">
            <section className="rounded-[16px] border border-[#E6E3DA] bg-white p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-[#171715]">Penilaian Rubrik</h2>
                <span className="font-mono text-[12px] text-[#77766F] tabular-nums">
                  Bobot akhir: <strong className="text-[#171715]">{computedWeightedScore.toFixed(1)}</strong>
                </span>
              </div>

              {form.data.rubric_scores.length === 0 ? (
                <div className="space-y-2">
                  <label className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-[#77766F]">
                    Skor Manual (0–100)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={form.data.final_score}
                    onChange={(e) => form.setData("final_score", Number(e.target.value))}
                    className="w-full accent-[#171715]"
                  />
                  <div className="text-right font-mono text-sm font-semibold tabular-nums">
                    {form.data.final_score}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {form.data.rubric_scores.map((aspect, idx) => (
                    <div
                      key={aspect.aspect_name}
                      className="rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[13.5px] font-semibold text-[#171715]">
                            {aspect.aspect_name}
                          </span>
                          <span className="ml-2 font-mono text-[11px] text-[#969089]">
                            {aspect.weight}%
                          </span>
                        </div>
                        <span className="font-mono text-[14px] font-semibold text-[#171715] tabular-nums">
                          {aspect.score}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="inline-flex rounded-full border border-[#DEDBD2] bg-white p-0.5">
                          {[0, 50, 100].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => updateAspect(idx, preset)}
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[11.5px] font-semibold transition-colors ${
                                aspect.score === preset
                                  ? "bg-[#171715] text-[#F6F4EE]"
                                  : "text-[#55594A] hover:text-[#171715]"
                              }`}
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={aspect.score}
                          onChange={(e) => updateAspect(idx, Number(e.target.value))}
                          className="flex-1 accent-[#55594A]"
                        />
                      </div>

                      <textarea
                        rows={2}
                        value={aspect.feedback_text}
                        onChange={(e) => updateAspect(idx, aspect.score, e.target.value)}
                        placeholder="Catatan umpan balik untuk kriteria ini..."
                        className="w-full rounded-[9px] border border-[#E6E3DA] bg-white px-3 py-2 text-[12.5px] text-[#171715] placeholder:text-[#969089] focus:border-[#55594A] focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label
                  htmlFor="reason"
                  className="mb-1.5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F]"
                >
                  Catatan Override (opsional)
                </label>
                <textarea
                  id="reason"
                  rows={2}
                  value={form.data.reason}
                  onChange={(e) => form.setData("reason", e.target.value)}
                  placeholder="Alasan singkat jika mengubah skor AI..."
                  className="w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3 py-2 text-[13px] text-[#171715] placeholder:text-[#969089] focus:border-[#55594A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EFEDE9] pt-4">
                <button
                  type="button"
                  disabled={form.processing}
                  onClick={() => submitAction("approve")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD2] bg-white px-4 py-2 text-[13px] font-semibold text-[#171715] transition-colors hover:border-[#171715] disabled:opacity-55"
                >
                  <CheckCircle size={15} />
                  <span>Setujui AI</span>
                </button>
                <button
                  type="button"
                  disabled={form.processing}
                  onClick={() => submitAction("override")}
                  className="rounded-full bg-[#171715] px-4 py-2 text-[13px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-55"
                >
                  Validasi &amp; Simpan ({computedWeightedScore.toFixed(1)})
                </button>
              </div>
            </section>

            {/* Progressive Disclosure Audit Log */}
            <section className="rounded-[14px] border border-[#E6E3DA] bg-white">
              <button
                type="button"
                onClick={() => setShowAudit((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-3 text-left text-[13px] font-medium text-[#55594A] hover:text-[#171715]"
              >
                <span className="inline-flex items-center gap-2">
                  <ClockCounterClockwise size={15} />
                  <span>Riwayat Audit ({auditLogs.length})</span>
                </span>
                <CaretDown
                  size={14}
                  className={`transition-transform ${showAudit ? "rotate-180" : ""}`}
                />
              </button>

              {showAudit && (
                <div className="border-t border-[#EFEDE9] px-4 py-3">
                  {auditLogs.length === 0 ? (
                    <p className="text-[12.5px] text-[#969089]">Belum ada catatan validasi.</p>
                  ) : (
                    <ul className="space-y-2">
                      {auditLogs.map((log) => (
                        <li
                          key={log.id}
                          className="rounded-[10px] bg-[#FBFAF8] px-3 py-2 text-[12px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[#171715]">{log.actor_name}</span>
                            <span className="font-mono text-[11px] text-[#55594A] tabular-nums">
                              {log.previous_score !== null ? log.previous_score.toFixed(1) : "—"} →{" "}
                              <strong>{log.new_score.toFixed(1)}</strong>
                            </span>
                          </div>
                          {log.reason && <p className="mt-1 text-[#77766F]">{log.reason}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
