import { Link, router } from "@inertiajs/react";
import {
  ArrowLeft,
  ArrowsClockwise,
  CheckCircle,
  HourglassMedium,
  WarningCircle,
} from "@phosphor-icons/react";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/PageSkeleton";
import { EvalieneBrandMark } from "@/layouts/WorkspaceShell";
import "@/layouts/workspace-shell.css";

interface RubricScoreRow {
  id: number;
  aspect_name: string;
  score: number;
  feedback_text: string;
}

interface StudentResultProps {
  locale?: "id" | "en";
  assignment: {
    id: number;
    course_code: string | null;
    title: string;
    question: string;
  };
  submission: {
    id: number;
    nim: string;
    student_name: string;
    status: "pending" | "grading" | "graded" | "validated" | "failed";
    ai_score: number | null;
    final_score: number | null;
    raw_answer_text: string;
    cot_log: string | null;
    updated_at: string;
  };
  rubricScores: RubricScoreRow[];
}

export default function StudentResult({
  locale = "id",
  assignment,
  submission,
  rubricScores,
}: StudentResultProps) {
  const isEn = locale === "en";
  const isWaiting = submission.status === "pending" || submission.status === "grading";

  useEffect(() => {
    if (!isWaiting) return;
    const timer = window.setInterval(() => {
      router.reload({ only: ["submission", "rubricScores"] });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [isWaiting]);

  const displayedScore = submission.final_score ?? submission.ai_score;

  return (
    <div className="min-h-screen bg-[#F6F4EE] text-[#171715]">
      <header className="border-b border-[#E6E3DA] bg-[#F6F4EE]/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link
            href={isEn ? "/en" : "/"}
            className="inline-flex items-center gap-2.5 font-serif text-[20px] tracking-[-0.02em] text-[#171715]"
          >
            <EvalieneBrandMark size={25} />
            <span>Evaliene</span>
          </Link>

          <Link
            href={isEn ? `/en/student?tugas=${assignment.id}` : `/mahasiswa?tugas=${assignment.id}`}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#77766F] transition-colors hover:text-[#171715]"
          >
            <ArrowLeft size={14} />
            <span>{isEn ? "Back to Assignment" : "Kembali ke Tugas"}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
        {/* Clean Receipt Header */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border border-[#E6E3DA] bg-white p-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {assignment.course_code && (
                <span className="rounded bg-[#EFECE5] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#55594A]">
                  {assignment.course_code}
                </span>
              )}
              <span className="truncate text-[13px] text-[#77766F]">{assignment.title}</span>
            </div>

            <h1 className="mt-1.5 font-serif text-[24px] leading-tight text-[#171715]">
              {submission.student_name}{" "}
              <span className="font-mono text-[13px] font-normal text-[#77766F]">
                {submission.nim}
              </span>
            </h1>

            <div className="mt-2.5 inline-flex items-center gap-1.5 text-[13px]">
              {isWaiting && (
                <>
                  <HourglassMedium size={15} className="text-[#8A5B3E]" />
                  <span className="text-[#8A5B3E]">
                    {isEn
                      ? "Grading in progress — updates automatically..."
                      : "Sedang dinilai — diperbarui otomatis..."}
                  </span>
                </>
              )}
              {submission.status === "graded" && (
                <>
                  <CheckCircle size={15} className="text-[#55594A]" />
                  <span className="text-[#55594A]">
                    {isEn
                      ? "Initial score ready (pending educator review)."
                      : "Skor awal siap (menunggu validasi pengajar)."}
                  </span>
                </>
              )}
              {submission.status === "validated" && (
                <>
                  <CheckCircle size={15} weight="fill" className="text-[#171715]" />
                  <span className="font-medium text-[#171715]">
                    {isEn ? "Final score validated by educator." : "Skor akhir telah divalidasi pengajar."}
                  </span>
                </>
              )}
              {submission.status === "failed" && (
                <>
                  <WarningCircle size={15} className="text-[#7A271A]" />
                  <span className="text-[#7A271A]">
                    {isEn
                      ? "Automated grading could not be completed."
                      : "Evaluasi otomatis belum dapat diselesaikan."}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="min-w-[120px] rounded-[14px] border border-[#EFEDE9] bg-[#FBFAF8] px-5 py-3.5 text-center tabular-nums">
            <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#969089]">
              {submission.status === "validated"
                ? isEn
                  ? "Final Score"
                  : "Skor Akhir"
                : isEn
                  ? "Preliminary"
                  : "Sementara"}
            </div>
            <div className="mt-1 font-serif text-[32px] leading-none text-[#171715]">
              {displayedScore !== null ? displayedScore.toFixed(1) : "—"}
            </div>
          </div>
        </section>

        {isWaiting && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => router.reload({ only: ["submission", "rubricScores"] })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDBD2] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#171715] hover:border-[#171715]"
            >
              <ArrowsClockwise size={13} />
              <span>{isEn ? "Refresh" : "Muat Ulang"}</span>
            </button>
          </div>
        )}

        {isWaiting && rubricScores.length === 0 && (
          <section className="rounded-[18px] border border-[#E6E3DA] bg-white p-6 space-y-3.5" aria-busy="true">
            <Skeleton className="h-4 w-36" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[0, 1].map((i) => (
                <div key={i} className="rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-5 w-10 rounded-full" />
                  </div>
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-4/5" />
                </div>
              ))}
            </div>
          </section>
        )}

        {rubricScores.length > 0 && (
          <section className="rounded-[18px] border border-[#E6E3DA] bg-white p-6 space-y-3.5">
            <h2 className="text-[14px] font-semibold text-[#171715]">
              {isEn ? "Rubric Breakdown" : "Rincian Penilaian"}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {rubricScores.map((item) => (
                <div
                  key={item.id}
                  className="rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-[#171715]">
                      {item.aspect_name}
                    </span>
                    <span className="rounded-full bg-[#E2E3D9] px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-[#454A39] tabular-nums">
                      {item.score.toFixed(0)}
                    </span>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-[#55594A]">
                    {item.feedback_text}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="rounded-[18px] border border-[#E6E3DA] bg-white p-6 space-y-3">
          <h2 className="text-[14px] font-semibold text-[#171715]">
            {isEn ? "Submitted Answer" : "Salinan Jawaban"}
          </h2>
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap rounded-[12px] bg-[#FBFAF8] p-4 font-sans text-[13.5px] leading-[1.65] text-[#252320]">
            {submission.raw_answer_text}
          </pre>
        </section>
      </main>
    </div>
  );
}
