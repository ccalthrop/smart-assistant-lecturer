import { Link, router } from "@inertiajs/react";
import { ArrowsClockwise, CheckCircle, HourglassMedium, WarningCircle } from "@phosphor-icons/react";
import { useEffect } from "react";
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
      <header className="border-b border-[#DEDBD2] bg-[#F4F2EF]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <Link
            href={isEn ? "/en" : "/"}
            className="inline-flex items-center gap-2.5 font-serif text-xl text-[#171715]"
          >
            <EvalieneBrandMark size={26} />
            <span>Evaliene</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href={isEn ? `/mahasiswa/hasil/${submission.id}` : `/en/student/results/${submission.id}`}
              className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
            >
              {isEn ? "ID" : "EN"}
            </Link>
            <Link
              href={isEn ? `/en/student?tugas=${assignment.id}` : `/mahasiswa?tugas=${assignment.id}`}
              className="evaliene-app-btn"
            >
              {isEn ? "← Submit Another Answer" : "← Kirim Jawaban Lain"}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-5">
        <div className="evaliene-ws-panel flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="evaliene-ws-kicker">
              {assignment.course_code ? `${assignment.course_code} · ` : ""}
              {assignment.title}
            </p>
            <h1 className="evaliene-ws-title text-2xl">
              {submission.student_name}{" "}
              <span className="font-mono text-sm font-normal text-[#77766f]">
                ({submission.nim})
              </span>
            </h1>
            <div className="mt-2 inline-flex items-center gap-1.5 text-sm">
              {isWaiting && (
                <>
                  <HourglassMedium size={16} className="text-[#8A5B3E]" />
                  <span className="text-[#8A5B3E]">
                    Sedang dievaluasi otomatis, halaman ini diperbarui otomatis...
                  </span>
                </>
              )}
              {submission.status === "graded" && (
                <>
                  <CheckCircle size={16} className="text-[#55594A]" />
                  <span className="text-[#55594A]">
                    Evaluasi AI selesai (menunggu konfirmasi akhir pengajar).
                  </span>
                </>
              )}
              {submission.status === "validated" && (
                <>
                  <CheckCircle size={16} weight="fill" className="text-[#171715]" />
                  <span className="font-medium text-[#171715]">
                    Skor akhir telah divalidasi oleh pengajar.
                  </span>
                </>
              )}
              {submission.status === "failed" && (
                <>
                  <WarningCircle size={16} className="text-[#7A271A]" />
                  <span className="text-[#7A271A]">
                    Evaluasi otomatis belum berhasil diselesaikan.
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-6 py-4 text-center min-w-[140px]">
            <div className="text-[11px] uppercase tracking-wider text-[#77766f]">
              {submission.status === "validated" ? "Skor Akhir" : "Skor Sementara"}
            </div>
            <div className="mt-1 font-mono text-3xl font-bold text-[#171715]">
              {displayedScore !== null ? displayedScore.toFixed(1) : "—"}
            </div>
          </div>
        </div>

        {isWaiting && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => router.reload({ only: ["submission", "rubricScores"] })}
              className="evaliene-ws-copy-btn inline-flex items-center gap-1.5"
            >
              <ArrowsClockwise size={14} /> Muat Ulang Status
            </button>
          </div>
        )}

        {rubricScores.length > 0 && (
          <section className="evaliene-ws-panel space-y-3">
            <div className="evaliene-ws-panel-head">
              <h2>Umpan Balik per Kriteria Rubrik</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {rubricScores.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-[#171715]">{item.aspect_name}</strong>
                    <span className="rounded-full bg-[#E2E3D9] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#454A39]">
                      {item.score.toFixed(0)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#55594A]">
                    {item.feedback_text}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="evaliene-ws-panel">
          <div className="evaliene-ws-panel-head">
            <h2>Salinan Jawaban Terkirim</h2>
          </div>
          <pre className="max-h-[360px] overflow-auto whitespace-pre-wrap rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-4 font-sans text-sm leading-relaxed text-[#252320]">
            {submission.raw_answer_text}
          </pre>
        </section>
      </main>
    </div>
  );
}
