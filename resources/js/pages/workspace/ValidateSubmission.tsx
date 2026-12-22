import { Head, Link, useForm } from "@inertiajs/react";
import { CheckCircle, ClockCounterClockwise } from "@phosphor-icons/react";
import { useMemo } from "react";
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
  const initialAspects = rubrics.length > 0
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
      final_score: action === "approve" ? submission.final_score ?? submission.ai_score ?? 0 : computedWeightedScore,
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
      breadcrumb={`Validasi #${submission.id}`}
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      rightActions={
        <Link href="/dosen" className="evaliene-app-btn">
          ← Kembali ke Ringkasan
        </Link>
      }
    >
      <Head title={`Validasi ${submission.student_name} — Evaliene`} />

      <div className="evaliene-ws-header">
        <div>
          <p className="evaliene-ws-kicker">
            {assignment.course_code ? `${assignment.course_code} · ` : ""}
            {assignment.title}
          </p>
          <h1 className="evaliene-ws-title">
            {submission.student_name}{" "}
            <span className="font-mono text-base font-normal text-[#77766f]">
              ({submission.nim})
            </span>
          </h1>
          <p className="evaliene-ws-sub">
            Status: <strong className="uppercase">{submission.status}</strong> · Model: {assignment.llm_model}
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[#DEDBD2] bg-white px-4 py-2.5">
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-[#77766f]">Skor AI</div>
            <div className="font-mono text-lg font-semibold text-[#55594A]">
              {submission.ai_score !== null ? submission.ai_score.toFixed(1) : "—"}
            </div>
          </div>
          <div className="h-8 w-px bg-[#DEDBD2]" />
          <div className="text-right">
            <div className="text-[11px] uppercase tracking-wider text-[#77766f]">Skor Akhir</div>
            <div className="font-mono text-lg font-bold text-[#171715]">
              {submission.final_score !== null ? submission.final_score.toFixed(1) : computedWeightedScore.toFixed(1)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <section className="evaliene-ws-panel">
            <div className="evaliene-ws-panel-head">
              <h2>Jawaban Pelajar</h2>
              {submission.file_path && (
                <span className="font-mono text-[11px] text-[#77766f]">
                  Berkas terlampir
                </span>
              )}
            </div>
            <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-4 font-sans text-sm leading-relaxed text-[#252320]">
              {submission.raw_answer_text}
            </pre>
          </section>

          <section className="evaliene-ws-panel">
            <div className="evaliene-ws-panel-head">
              <h2>Log Penalaran AI (Chain-of-Thought)</h2>
            </div>
            <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-4 font-mono text-xs leading-relaxed text-[#252320]">
              {submission.cot_log || "Log penalaran belum tersedia (submisi mungkin masih dalam antrean)."}
            </pre>
          </section>
        </div>

        <div className="space-y-5">
          <section className="evaliene-ws-panel space-y-4">
            <div className="evaliene-ws-panel-head">
              <div>
                <h2>Penyesuaian Rubrik &amp; Validasi</h2>
                <p className="text-xs text-[#77766f]">
                  Skor bobot otomatis: <strong className="font-mono">{computedWeightedScore.toFixed(1)}</strong>
                </p>
              </div>
            </div>

            {form.data.rubric_scores.length === 0 ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                  Skor Akhir Manual (0–100)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={form.data.final_score}
                  onChange={(e) => form.setData("final_score", Number(e.target.value))}
                  className="w-full accent-[#55594A]"
                />
                <div className="font-mono text-right text-sm font-semibold">
                  {form.data.final_score}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {form.data.rubric_scores.map((aspect, idx) => (
                  <div
                    key={aspect.aspect_name}
                    className="rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <strong className="text-sm text-[#171715]">
                          {aspect.aspect_name}
                        </strong>
                        <span className="ml-2 font-mono text-xs text-[#77766f]">
                          Bobot {aspect.weight}%
                        </span>
                      </div>
                      <span className="font-mono text-sm font-semibold text-[#171715]">
                        {aspect.score}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {[0, 50, 100].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => updateAspect(idx, preset)}
                          className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium border ${
                            aspect.score === preset
                              ? "border-[#171715] bg-[#171715] text-white"
                              : "border-[#DEDBD2] bg-white text-[#55594A]"
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={aspect.score}
                        onChange={(e) => updateAspect(idx, Number(e.target.value))}
                        className="ml-2 flex-1 accent-[#55594A]"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={aspect.feedback_text}
                      onChange={(e) => updateAspect(idx, aspect.score, e.target.value)}
                      placeholder="Umpan balik aspek untuk pelajar..."
                      className="w-full rounded-lg border border-[#DEDBD2] bg-white px-3 py-2 text-xs text-[#171715]"
                    />
                  </div>
                ))}
              </div>
            )}

            <div>
              <label htmlFor="reason" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                Catatan Audit Validasi / Override
              </label>
              <textarea
                id="reason"
                rows={2}
                value={form.data.reason}
                onChange={(e) => form.setData("reason", e.target.value)}
                placeholder="Alasan singkat jika mengubah skor AI..."
                className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3 py-2 text-sm text-[#171715]"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                disabled={form.processing}
                onClick={() => submitAction("approve")}
                className="evaliene-app-btn inline-flex items-center gap-1.5"
              >
                <CheckCircle size={16} />
                Setujui Skor AI
              </button>
              <button
                type="button"
                disabled={form.processing}
                onClick={() => submitAction("override")}
                className="evaliene-app-btn primary"
              >
                Simpan Override ({computedWeightedScore.toFixed(1)})
              </button>
            </div>
          </section>

          <section className="evaliene-ws-panel">
            <div className="evaliene-ws-panel-head">
              <h2 className="inline-flex items-center gap-1.5">
                <ClockCounterClockwise size={17} />
                Riwayat Audit
              </h2>
            </div>

            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#77766f]">Belum ada riwayat validasi atau override.</p>
            ) : (
              <ul className="space-y-2.5">
                {auditLogs.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-[#171715]">{log.actor_name}</strong>
                      <span className="rounded-full bg-[#E2E3D9] px-2 py-0.5 text-[10px] font-semibold uppercase text-[#454A39]">
                        {log.action === "override" ? "Override" : "Approve"}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[#55594A]">
                      {log.previous_score !== null ? log.previous_score.toFixed(1) : "—"} →{" "}
                      <strong>{log.new_score.toFixed(1)}</strong>
                    </p>
                    {log.reason && <p className="mt-1 text-[#77766f]">{log.reason}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </WorkspaceShell>
  );
}
