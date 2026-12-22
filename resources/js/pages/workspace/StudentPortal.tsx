import { Link, useForm } from "@inertiajs/react";
import { FileArrowUp, PaperPlaneRight, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { EvalieneBrandMark } from "@/layouts/WorkspaceShell";
import "@/layouts/workspace-shell.css";

interface PublicQuestion {
  id: number;
  position: number;
  prompt: string;
  weight: number;
  rubric_names: string[];
}

interface PublicAssignment {
  id: number;
  course_code: string | null;
  title: string;
  question: string;
  due_date: string | null;
  rubric_count: number;
  rubric_names: string[];
  questions?: PublicQuestion[];
}

interface StudentPortalProps {
  user: { id: number; name: string; email: string; student_id_number?: string | null } | null;
  assignments: PublicAssignment[];
  selectedAssignmentId: number | null;
  locale?: "id" | "en";
}

export default function StudentPortal({
  user,
  assignments,
  selectedAssignmentId,
  locale = "id",
}: StudentPortalProps) {
  const isEn = locale === "en";
  const form = useForm({
    assignment_id: selectedAssignmentId ?? assignments[0]?.id ?? 0,
    nim: user?.student_id_number ?? "",
    student_name: user?.name ?? "",
    answer_text: "",
    question_answers: "",
    locale,
    file: null as File | null,
  });

  const activeAssignment =
    assignments.find((a) => a.id === Number(form.data.assignment_id)) ?? assignments[0];
  const questions = activeAssignment?.questions ?? [];
  const isMultiQuestion = questions.length > 1;

  const [submitMode, setSubmitMode] = useState<"per_question" | "file">("per_question");
  const [answersByPosition, setAnswersByPosition] = useState<Record<number, string>>({});

  useEffect(() => {
    setAnswersByPosition({});
    setSubmitMode("per_question");
  }, [activeAssignment?.id]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    form.transform((data) => {
      if (isMultiQuestion && submitMode === "per_question") {
        const serialized = JSON.stringify(
          questions.map((q) => ({
            position: q.position,
            answer: answersByPosition[q.position] ?? "",
          })),
        );
        return { ...data, question_answers: serialized };
      }
      return { ...data, question_answers: "" };
    });
    form.post("/mahasiswa", {
      forceFormData: true,
    });
  }

  const inputClass =
    "w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3.5 py-2.5 text-[14px] text-[#171715] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:outline-none";

  const labelClass =
    "mb-1.5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F]";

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

          {user ? (
            <Link
              href="/dosen"
              className="rounded-full border border-[#DEDBD2] bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-[#171715] hover:border-[#171715]"
            >
              Workspace
            </Link>
          ) : (
            <Link
              href={isEn ? "/en/login" : "/masuk"}
              className="text-[13px] font-medium text-[#77766F] transition-colors hover:text-[#171715]"
            >
              {isEn ? "Educator Sign In" : "Masuk Pengajar"}
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        {assignments.length === 0 ? (
          <div className="rounded-[18px] border border-[#E6E3DA] bg-white px-6 py-14 text-center">
            <h1 className="font-serif text-[24px] text-[#171715]">
              {isEn ? "No active assignments" : "Belum ada tugas aktif"}
            </h1>
            <p className="mt-2 text-[13.5px] text-[#77766F]">
              {isEn
                ? "Ask your educator for an active assignment link."
                : "Minta tautan tugas yang aktif dari pengajar Anda."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Assignment Brief Card */}
            <section className="space-y-4 rounded-[18px] border border-[#E6E3DA] bg-white p-6">
              {assignments.length > 1 && (
                <div>
                  <label htmlFor="assignment_id" className={labelClass}>
                    {isEn ? "Assignment" : "Tugas"}
                  </label>
                  <select
                    id="assignment_id"
                    value={form.data.assignment_id}
                    onChange={(e) => form.setData("assignment_id", Number(e.target.value))}
                    className={inputClass}
                  >
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.course_code ? `[${a.course_code}] ` : ""}
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeAssignment && (
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeAssignment.course_code && (
                      <span className="rounded bg-[#EFECE5] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#55594A]">
                        {activeAssignment.course_code}
                      </span>
                    )}
                    <span className="font-mono text-[11px] text-[#969089]">
                      {isMultiQuestion
                        ? `${questions.length} ${isEn ? "questions" : "butir soal"}`
                        : `${activeAssignment.rubric_count} ${isEn ? "criteria" : "kriteria penilaian"}`}
                    </span>
                  </div>

                  <h1 className="mt-2 font-serif text-[26px] leading-tight tracking-[-0.02em] text-[#171715]">
                    {activeAssignment.title}
                  </h1>

                  {!isMultiQuestion && (
                    <>
                      <p className="mt-3 whitespace-pre-wrap text-[14px] leading-[1.65] text-[#252320]">
                        {activeAssignment.question}
                      </p>

                      {activeAssignment.rubric_names.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {activeAssignment.rubric_names.map((name) => (
                            <span
                              key={name}
                              className="rounded-full bg-[#F1EFE8] px-2.5 py-0.5 text-[11.5px] font-medium text-[#55594A]"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </section>

            {/* Focused Submission Sheet */}
            <form
              onSubmit={submit}
              className="space-y-5 rounded-[18px] border border-[#E6E3DA] bg-white p-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="student_name" className={labelClass}>
                    {isEn ? "Full Name *" : "Nama Lengkap *"}
                  </label>
                  <input
                    id="student_name"
                    type="text"
                    required
                    value={form.data.student_name}
                    onChange={(e) => form.setData("student_name", e.target.value)}
                    placeholder={isEn ? "Alex Rivera" : "Raka Pratama"}
                    className={inputClass}
                  />
                  {form.errors.student_name && (
                    <p className="mt-1 text-xs text-[#7A271A]">{form.errors.student_name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="nim" className={labelClass}>
                    {isEn ? "Student ID *" : "NIM / NIS *"}
                  </label>
                  <input
                    id="nim"
                    type="text"
                    required
                    value={form.data.nim}
                    onChange={(e) => form.setData("nim", e.target.value)}
                    placeholder="23012345"
                    className={inputClass}
                  />
                  {form.errors.nim && (
                    <p className="mt-1 text-xs text-[#7A271A]">{form.errors.nim}</p>
                  )}
                </div>
              </div>

              {/* Hybrid Mode Switcher for Multi-Question Assignments */}
              {isMultiQuestion && (
                <div className="flex items-center justify-between gap-3 border-t border-[#F1EFE9] pt-4">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F]">
                    {isEn ? "Submission Method" : "Cara Pengumpulan"}
                  </span>
                  <div className="inline-flex rounded-full bg-[#F1EFE8] p-0.5 text-[12px] font-medium">
                    <button
                      type="button"
                      onClick={() => setSubmitMode("per_question")}
                      className={`rounded-full px-3.5 py-1 transition-colors ${
                        submitMode === "per_question"
                          ? "bg-white text-[#171715] shadow-xs"
                          : "text-[#77766F] hover:text-[#171715]"
                      }`}
                    >
                      {isEn ? "Answer per Question" : "Jawab per Soal"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitMode("file")}
                      className={`rounded-full px-3.5 py-1 transition-colors ${
                        submitMode === "file"
                          ? "bg-white text-[#171715] shadow-xs"
                          : "text-[#77766F] hover:text-[#171715]"
                      }`}
                    >
                      {isEn ? "Upload Document" : "Unggah Berkas"}
                    </button>
                  </div>
                </div>
              )}

              {isMultiQuestion && submitMode === "per_question" ? (
                <div className="space-y-4">
                  {questions.map((q) => (
                    <div
                      key={q.id}
                      className="space-y-2.5 rounded-[14px] border border-[#EFEDE9] bg-[#FBFAF8] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#EFECE5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#171715]">
                          {isEn ? `Question ${q.position}` : `Soal ${q.position}`}
                        </span>
                        <span className="font-mono text-[11px] text-[#77766F] tabular-nums">
                          {q.weight}%
                        </span>
                      </div>

                      <p className="whitespace-pre-wrap text-[14px] leading-[1.6] text-[#171715]">
                        {q.prompt}
                      </p>

                      {q.rubric_names.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {q.rubric_names.map((name) => (
                            <span
                              key={name}
                              className="rounded-full bg-white px-2 py-0.5 text-[11px] text-[#77766F] border border-[#E6E3DA]"
                            >
                              {name}
                            </span>
                          ))}
                        </div>
                      )}

                      <textarea
                        rows={4}
                        value={answersByPosition[q.position] ?? ""}
                        onChange={(e) =>
                          setAnswersByPosition((prev) => ({
                            ...prev,
                            [q.position]: e.target.value,
                          }))
                        }
                        placeholder={
                          isEn
                            ? `Write your answer for Question ${q.position}...`
                            : `Tulis jawaban untuk Soal ${q.position}...`
                        }
                        className={inputClass}
                      />
                    </div>
                  ))}
                  {form.errors.answer_text && (
                    <p className="text-xs text-[#7A271A]">{form.errors.answer_text}</p>
                  )}
                </div>
              ) : (
                <>
                  {isMultiQuestion && (
                    <div className="space-y-2.5 rounded-[14px] border border-[#EFEDE9] bg-[#FBFAF8] p-4">
                      {questions.map((q) => (
                        <div key={q.id} className="text-[13.5px] leading-relaxed text-[#252320]">
                          <strong className="font-mono text-[11.5px] text-[#55594A]">
                            {isEn ? `Q${q.position}` : `Soal ${q.position}`} ({q.weight}%):
                          </strong>{" "}
                          <span className="whitespace-pre-wrap">{q.prompt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div>
                    <label htmlFor="file" className={labelClass}>
                      {isEn
                        ? "Upload File (PDF, DOCX, Code · Max 12 MB)"
                        : "Unggah Berkas (PDF, DOCX, Kode · Maks 12 MB)"}
                    </label>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="file"
                        className="flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-[12px] border border-dashed border-[#C7C2B6] bg-[#FBFAF8] px-4 py-3.5 text-[13.5px] text-[#55594A] transition-colors hover:border-[#171715]"
                      >
                        <span className="inline-flex min-w-0 items-center gap-2.5 truncate">
                          <FileArrowUp size={18} className="shrink-0" />
                          <span className="truncate">
                            {form.data.file
                              ? form.data.file.name
                              : isEn
                                ? "Choose file (.pdf, .docx, .txt, .py, .sql, ...)"
                                : "Pilih berkas (.pdf, .docx, .txt, .py, .sql, ...)"}
                          </span>
                        </span>
                        <span className="shrink-0 rounded-full border border-[#DEDBD2] bg-white px-3 py-1 text-[12px] font-semibold text-[#171715]">
                          {isEn ? "Browse" : "Pilih"}
                        </span>
                      </label>
                      {form.data.file && (
                        <button
                          type="button"
                          onClick={() => form.setData("file", null)}
                          aria-label={isEn ? "Remove file" : "Hapus berkas"}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-[#DEDBD2] bg-white text-[#77766F] hover:text-[#7A271A]"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>
                    <input
                      id="file"
                      type="file"
                      className="sr-only"
                      accept=".pdf,.docx,.txt,.md,.sql,.py,.js,.ts,.tsx,.jsx,.rs,.java,.c,.cpp,.h,.csv,.json"
                      onChange={(e) => form.setData("file", e.target.files?.[0] ?? null)}
                    />
                    {form.errors.file && (
                      <p className="mt-1 text-xs text-[#7A271A]">{form.errors.file}</p>
                    )}
                  </div>

                  {!isMultiQuestion && (
                    <div>
                      <label htmlFor="answer_text" className={labelClass}>
                        {isEn ? "Or Type / Paste Answer" : "Atau Ketik / Tempel Jawaban"}
                      </label>
                      <textarea
                        id="answer_text"
                        rows={6}
                        value={form.data.answer_text}
                        onChange={(e) => form.setData("answer_text", e.target.value)}
                        placeholder={
                          isEn
                            ? "Write your essay, derivation, or code here..."
                            : "Tulis jawaban esai, langkah hitungan, atau kode di sini..."
                        }
                        className={inputClass}
                      />
                      {form.errors.answer_text && (
                        <p className="mt-1 text-xs text-[#7A271A]">{form.errors.answer_text}</p>
                      )}
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={form.processing}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171715] px-5 py-3 text-[13.5px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-55"
              >
                <PaperPlaneRight size={15} />
                <span>
                  {form.processing
                    ? isEn
                      ? "Submitting..."
                      : "Mengirim..."
                    : isEn
                      ? "Submit Answer"
                      : "Kirim Jawaban"}
                </span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
