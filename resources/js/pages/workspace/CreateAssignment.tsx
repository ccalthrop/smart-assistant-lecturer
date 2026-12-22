import { Link, router, useForm } from "@inertiajs/react";
import { ArrowLeft, CaretDown, Plus, SlidersHorizontal, Trash } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import {
  WorkspaceShell,
  type SidebarClassroom,
  type WalletSummary,
} from "@/layouts/WorkspaceShell";

interface UserInfo {
  id: number;
  name: string;
  email: string;
}

interface RubricRow {
  aspect_name: string;
  weight: number;
  description: string;
}

interface QuestionRow {
  prompt: string;
  reference_context: string;
  weight: number;
  rubrics: RubricRow[];
}

interface PreviousAssignmentOption {
  id: number;
  title: string;
  course_code: string | null;
  classroom_name: string | null;
}

interface PrefillAssignment {
  source_id: number;
  course_code: string;
  title: string;
  question: string;
  reference_context: string;
  llm_model: string;
  rubrics: RubricRow[];
  questions?: QuestionRow[];
}

interface CreateAssignmentProps {
  user: UserInfo;
  wallet: WalletSummary;
  activeCount: number;
  freeCap: number;
  classrooms: SidebarClassroom[];
  previousAssignments: PreviousAssignmentOption[];
  prefill: PrefillAssignment | null;
  selectedClassroomId: number | null;
}

function splitEvenly(count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(100 / count);
  const rem = 100 - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rem ? 1 : 0));
}

function AutoGrowTextarea({
  value,
  onChange,
  minRows = 3,
  className = "",
  ...rest
}: Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  minRows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`overflow-hidden resize-none ${className}`}
      {...rest}
    />
  );
}

const DEFAULT_QUESTION: QuestionRow = {
  prompt: "",
  reference_context: "",
  weight: 100,
  rubrics: [{ aspect_name: "Ketepatan Jawaban", weight: 100, description: "" }],
};

export default function CreateAssignment({
  user,
  wallet,
  activeCount,
  freeCap,
  classrooms,
  previousAssignments,
  prefill,
  selectedClassroomId,
}: CreateAssignmentProps) {
  const [classroomMode, setClassroomMode] = useState<string>(
    selectedClassroomId ? String(selectedClassroomId) : "",
  );
  const [openQuestionIdx, setOpenQuestionIdx] = useState<number>(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const initialQuestions: QuestionRow[] =
    prefill?.questions && prefill.questions.length > 0
      ? prefill.questions.map((q) => ({
          prompt: q.prompt,
          reference_context: q.reference_context,
          weight: q.weight,
          rubrics:
            q.rubrics.length > 0
              ? q.rubrics
              : [{ aspect_name: "Ketepatan Jawaban", weight: 100, description: "" }],
        }))
      : [DEFAULT_QUESTION];

  const form = useForm({
    classroom_id: selectedClassroomId as number | null,
    new_classroom_name: "",
    new_classroom_term: "",
    course_code: prefill?.course_code ?? "",
    title: prefill?.title ?? "",
    llm_model: prefill?.llm_model ?? "llama-3.3-70b-versatile",
    due_date: "",
    questions: initialQuestions,
  });

  const totalQuestionWeight = form.data.questions.reduce(
    (sum, q) => sum + (Number.isFinite(Number(q.weight)) ? Number(q.weight) : 0),
    0,
  );
  const allRubricsValid = form.data.questions.every((q) => {
    if (q.rubrics.length === 0) return true;
    const sum = q.rubrics.reduce(
      (acc, r) => acc + (Number.isFinite(Number(r.weight)) ? Number(r.weight) : 0),
      0,
    );
    return sum === 100;
  });

  const reachedCap = wallet.plan_id === "free" && activeCount >= freeCap;
  const canSubmit = !form.processing && !reachedCap && totalQuestionWeight === 100 && allRubricsValid;

  function handleClassroomSelect(value: string) {
    setClassroomMode(value);
    if (value === "__new__") {
      form.setData("classroom_id", null);
    } else if (value === "") {
      form.setData({
        ...form.data,
        classroom_id: null,
        new_classroom_name: "",
        new_classroom_term: "",
      });
    } else {
      form.setData({
        ...form.data,
        classroom_id: Number(value),
        new_classroom_name: "",
        new_classroom_term: "",
      });
    }
  }

  function updateQuestion(qIdx: number, patch: Partial<QuestionRow>) {
    form.setData(
      "questions",
      form.data.questions.map((q, i) => (i === qIdx ? { ...q, ...patch } : q)),
    );
  }

  function addQuestion() {
    const nextCount = form.data.questions.length + 1;
    const weights = splitEvenly(nextCount);
    const nextQuestions: QuestionRow[] = [
      ...form.data.questions.map((q, i) => ({ ...q, weight: weights[i] })),
      {
        prompt: "",
        reference_context: "",
        weight: weights[nextCount - 1],
        rubrics: [{ aspect_name: "Ketepatan Jawaban", weight: 100, description: "" }],
      },
    ];
    form.setData("questions", nextQuestions);
    setOpenQuestionIdx(nextCount - 1);
  }

  function removeQuestion(qIdx: number) {
    if (form.data.questions.length <= 1) return;
    const remaining = form.data.questions.filter((_, i) => i !== qIdx);
    const weights = splitEvenly(remaining.length);
    form.setData(
      "questions",
      remaining.map((q, i) => ({ ...q, weight: weights[i] })),
    );
    setOpenQuestionIdx((prev) => Math.max(0, Math.min(prev, remaining.length - 1)));
  }

  function distributeQuestionsEvenly() {
    const weights = splitEvenly(form.data.questions.length);
    form.setData(
      "questions",
      form.data.questions.map((q, i) => ({ ...q, weight: weights[i] })),
    );
  }

  function updateRubric(qIdx: number, rIdx: number, patch: Partial<RubricRow>) {
    const target = form.data.questions[qIdx];
    const nextRubrics = target.rubrics.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
    updateQuestion(qIdx, { rubrics: nextRubrics });
  }

  function addRubric(qIdx: number) {
    const target = form.data.questions[qIdx];
    const nextCount = target.rubrics.length + 1;
    const weights = splitEvenly(nextCount);
    const nextRubrics: RubricRow[] = [
      ...target.rubrics.map((r, i) => ({ ...r, weight: weights[i] })),
      { aspect_name: "", weight: weights[nextCount - 1], description: "" },
    ];
    updateQuestion(qIdx, { rubrics: nextRubrics });
  }

  function removeRubric(qIdx: number, rIdx: number) {
    const target = form.data.questions[qIdx];
    if (target.rubrics.length <= 1) return;
    const remaining = target.rubrics.filter((_, i) => i !== rIdx);
    const weights = splitEvenly(remaining.length);
    updateQuestion(
      qIdx,
      { rubrics: remaining.map((r, i) => ({ ...r, weight: weights[i] })) },
    );
  }

  function distributeRubricsEvenly(qIdx: number) {
    const target = form.data.questions[qIdx];
    const weights = splitEvenly(target.rubrics.length);
    updateQuestion(
      qIdx,
      { rubrics: target.rubrics.map((r, i) => ({ ...r, weight: weights[i] })) },
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    form.post("/dosen/buat-tugas");
  }

  const inputClass =
    "w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3.5 py-2.5 text-[14px] text-[#171715] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:outline-none";

  const labelClass =
    "mb-1.5 block font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#77766F]";

  return (
    <WorkspaceShell
      breadcrumb={prefill ? "Duplikasi Tugas" : "Buat Tugas"}
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      classrooms={classrooms}
      rightActions={
        <div className="flex items-center gap-2">
          {previousAssignments.length > 0 && (
            <select
              aria-label="Isi dari tugas sebelumnya"
              value={prefill ? String(prefill.source_id) : ""}
              onChange={(e) => {
                const id = e.target.value;
                if (!id) {
                  router.visit("/dosen/buat-tugas");
                } else {
                  const kelasSuffix = selectedClassroomId ? `&kelas=${selectedClassroomId}` : "";
                  router.visit(`/dosen/buat-tugas?salin=${id}${kelasSuffix}`);
                }
              }}
              className="max-w-[220px] rounded-full border border-[#DEDBD2] bg-white px-3 py-1.5 text-[12px] font-medium text-[#55594A] focus:border-[#171715] focus:outline-none"
            >
              <option value="">Isi dari tugas sebelumnya…</option>
              {previousAssignments.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.course_code ? `[${item.course_code}] ` : ""}
                  {item.title}
                  {item.classroom_name ? ` — ${item.classroom_name}` : ""}
                </option>
              ))}
            </select>
          )}
          <Link href="/dosen" className="evaliene-app-btn">
            <ArrowLeft size={14} />
            <span>Ringkasan</span>
          </Link>
        </div>
      }
    >
      <form onSubmit={submit} className="mx-auto max-w-4xl space-y-5 pb-10">
        {reachedCap && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E3D5C5] bg-[#FAF4EC] px-4 py-3 text-[13px] text-[#5F442E]">
            <span>
              <strong>
                Kuota tugas aktif penuh ({activeCount}/{freeCap}).
              </strong>{" "}
              Arsipkan tugas lama atau tingkatkan paket untuk membuat tugas baru.
            </span>
            <Link
              href="/dosen/kuota"
              className="rounded-full bg-[#171715] px-3.5 py-1.5 text-[12px] font-semibold text-[#F6F4EE] hover:bg-[#55594A]"
            >
              Kelola Paket
            </Link>
          </div>
        )}

        {prefill && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-[#E2E3D9] bg-[#F3F4EE] px-4 py-2.5 text-[12.5px] text-[#454A39]">
            <span>
              Disalin dari <strong>{prefill.title}</strong> — menyimpan akan membuat tugas dan
              tautan baru sehingga jawaban pelajar tetap terpisah.
            </span>
            <Link
              href="/dosen/buat-tugas"
              className="font-medium underline underline-offset-4 hover:text-[#171715]"
            >
              Mulai kosong
            </Link>
          </div>
        )}

        {/* Section 1: Compact Assignment Metadata */}
        <section className="space-y-4 rounded-[16px] border border-[#E6E3DA] bg-white p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="classroom_select" className={labelClass}>
                Kelas (Opsional)
              </label>
              <select
                id="classroom_select"
                value={classroomMode}
                onChange={(e) => handleClassroomSelect(e.target.value)}
                className={inputClass}
              >
                <option value="">Tanpa kelas</option>
                {classrooms
                  .filter((c) => !c.is_archived)
                  .map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                      {cls.academic_term ? ` · ${cls.academic_term}` : ""}
                    </option>
                  ))}
                <option value="__new__">+ Buat kelas baru…</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="course_code" className={labelClass}>
                Kode Mapel / MK
              </label>
              <input
                id="course_code"
                type="text"
                value={form.data.course_code}
                onChange={(e) => form.setData("course_code", e.target.value)}
                placeholder="IF-204"
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-4">
              <label htmlFor="due_date" className={labelClass}>
                Tenggat (Opsional)
              </label>
              <input
                id="due_date"
                type="datetime-local"
                value={form.data.due_date}
                onChange={(e) => form.setData("due_date", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {classroomMode === "__new__" && (
            <div className="grid grid-cols-1 gap-3 rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="new_classroom_name" className={labelClass}>
                  Nama Kelas *
                </label>
                <input
                  id="new_classroom_name"
                  type="text"
                  required
                  value={form.data.new_classroom_name}
                  onChange={(e) => form.setData("new_classroom_name", e.target.value)}
                  placeholder="Basis Data IF-2A"
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="new_classroom_term" className={labelClass}>
                  Semester / Tahun (Opsional)
                </label>
                <input
                  id="new_classroom_term"
                  type="text"
                  value={form.data.new_classroom_term}
                  onChange={(e) => form.setData("new_classroom_term", e.target.value)}
                  placeholder="2026/2027 Ganjil"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="title" className={labelClass}>
              Judul Tugas *
            </label>
            <input
              id="title"
              type="text"
              required
              value={form.data.title}
              onChange={(e) => form.setData("title", e.target.value)}
              placeholder="UTS Basis Data — Normalisasi & Query"
              className={inputClass}
            />
            {form.errors.title && (
              <p className="mt-1 text-xs text-[#7A271A]">{form.errors.title}</p>
            )}
          </div>

          {/* Quiet Advanced Disclosure for AI Model */}
          <div className="border-t border-[#F1EFE9] pt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#77766F] transition-colors hover:text-[#171715]"
            >
              <SlidersHorizontal size={13} />
              <span>Pengaturan Lanjutan</span>
              <CaretDown
                size={12}
                className={`transition-transform ${showAdvanced ? "rotate-180" : ""}`}
              />
            </button>

            {showAdvanced && (
              <div className="mt-3 max-w-xs">
                <label htmlFor="llm_model" className={labelClass}>
                  Model AI
                </label>
                <select
                  id="llm_model"
                  value={form.data.llm_model}
                  onChange={(e) => form.setData("llm_model", e.target.value)}
                  className={inputClass}
                >
                  <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Seimbang)</option>
                  <option value="openai/gpt-oss-120b">GPT-OSS 120B (Akurasi Tinggi)</option>
                  <option value="llama-3.1-8b-instant">Llama 3.1 8B (Cepat)</option>
                </select>
              </div>
            )}
          </div>
        </section>

        {/* Section 2: Full-Width Questions & Per-Question Criteria */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2.5">
              <h2 className="text-[14.5px] font-semibold text-[#171715]">
                Butir Soal ({form.data.questions.length})
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                  totalQuestionWeight === 100
                    ? "bg-[#E2E3D9] text-[#454A39]"
                    : "bg-[#FAF1ED] text-[#7A271A]"
                }`}
              >
                {totalQuestionWeight}% / 100%
              </span>
            </div>

            <div className="flex items-center gap-2">
              {form.data.questions.length > 1 && (
                <button
                  type="button"
                  onClick={distributeQuestionsEvenly}
                  className="rounded-full border border-[#DEDBD2] bg-white px-3 py-1 text-[12px] font-medium text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
                >
                  Bagi Rata
                </button>
              )}
              <button
                type="button"
                onClick={addQuestion}
                className="inline-flex items-center gap-1 rounded-full border border-[#171715] bg-[#171715] px-3.5 py-1 text-[12px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A]"
              >
                <Plus size={13} weight="bold" />
                <span>Tambah Soal</span>
              </button>
            </div>
          </div>

          {(form.errors.questions || (form.errors as Record<string, string | undefined>).rubrics) && (
            <p className="rounded-[12px] border border-[#E5C5B8] bg-[#FAF1ED] px-4 py-2.5 text-[12.5px] text-[#7A271A]">
              {form.errors.questions || (form.errors as Record<string, string | undefined>).rubrics}
            </p>
          )}

          <div className="space-y-3">
            {form.data.questions.map((q, qIdx) => {
              const isOpen = openQuestionIdx === qIdx;
              const qRubricSum = q.rubrics.reduce(
                (acc, r) => acc + (Number.isFinite(Number(r.weight)) ? Number(r.weight) : 0),
                0,
              );
              const preview = q.prompt.trim().split("\n")[0] || "Belum diisi…";

              return (
                <div
                  key={qIdx}
                  className={`rounded-[16px] border bg-white transition-colors ${
                    isOpen ? "border-[#C9C4B8]" : "border-[#E6E3DA] hover:border-[#C9C4B8]"
                  }`}
                >
                  {/* Accordion Header */}
                  <div className="flex items-center gap-3 px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => setOpenQuestionIdx(isOpen ? -1 : qIdx)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span className="shrink-0 rounded-full bg-[#EFECE5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#171715] tabular-nums">
                        Soal {qIdx + 1}
                      </span>
                      {!isOpen && (
                        <span className="truncate text-[13.5px] text-[#55594A]">{preview}</span>
                      )}
                      {!isOpen && (
                        <span className="ml-auto shrink-0 font-mono text-[11px] text-[#969089] tabular-nums">
                          {q.rubrics.length} kriteria
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      {form.data.questions.length > 1 && (
                        <div className="relative w-20">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            aria-label={`Bobot Soal ${qIdx + 1}`}
                            value={q.weight}
                            onChange={(e) =>
                              updateQuestion(qIdx, { weight: Number(e.target.value) || 0 })
                            }
                            className="w-full rounded-[8px] border border-[#DEDBD2] bg-[#FBFAF8] py-1 pl-2.5 pr-6 font-mono text-[12.5px] font-semibold text-[#171715] tabular-nums focus:border-[#55594A] focus:bg-white focus:outline-none"
                          />
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-[#969089]">
                            %
                          </span>
                        </div>
                      )}

                      {form.data.questions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIdx)}
                          aria-label={`Hapus Soal ${qIdx + 1}`}
                          className="rounded-[8px] p-1.5 text-[#969089] transition-colors hover:bg-[#FAF1ED] hover:text-[#7A271A]"
                        >
                          <Trash size={14} />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setOpenQuestionIdx(isOpen ? -1 : qIdx)}
                        aria-label={isOpen ? "Lipat soal" : "Buka soal"}
                        className="rounded-[8px] p-1.5 text-[#77766F] hover:bg-[#F6F4EE] hover:text-[#171715]"
                      >
                        <CaretDown
                          size={14}
                          className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Body */}
                  {isOpen && (
                    <div className="space-y-4 border-t border-[#EFEDE9] px-5 py-4">
                      <div>
                        <label htmlFor={`q-prompt-${qIdx}`} className={labelClass}>
                          Pertanyaan / Instruksi *
                        </label>
                        <AutoGrowTextarea
                          id={`q-prompt-${qIdx}`}
                          required
                          minRows={3}
                          value={q.prompt}
                          onChange={(val) => updateQuestion(qIdx, { prompt: val })}
                          placeholder="Tuliskan soal lengkap yang akan dilihat pelajar..."
                          className={`${inputClass} leading-relaxed`}
                        />
                      </div>

                      <div>
                        <label htmlFor={`q-ref-${qIdx}`} className={labelClass}>
                          Kunci / Referensi Pengajar (Privat)
                        </label>
                        <AutoGrowTextarea
                          id={`q-ref-${qIdx}`}
                          minRows={2}
                          value={q.reference_context}
                          onChange={(val) => updateQuestion(qIdx, { reference_context: val })}
                          placeholder="Poin kunci jawaban, rumus, atau acuan teori yang dirahasiakan dari pelajar..."
                          className="w-full rounded-[10px] border border-[#E6E3DA] bg-[#FBFAF8] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#252320] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:bg-white focus:outline-none"
                        />
                      </div>

                      {/* Per-Question Criteria */}
                      <div className="space-y-2.5 rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#55594A]">
                              Kriteria Penilaian
                            </span>
                            <span
                              className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums ${
                                qRubricSum === 100
                                  ? "bg-[#E2E3D9] text-[#454A39]"
                                  : "bg-[#FAF1ED] text-[#7A271A]"
                              }`}
                            >
                              {qRubricSum}%
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {q.rubrics.length > 1 && (
                              <button
                                type="button"
                                onClick={() => distributeRubricsEvenly(qIdx)}
                                className="text-[11.5px] font-medium text-[#55594A] underline underline-offset-4 hover:text-[#171715]"
                              >
                                Bagi rata
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => addRubric(qIdx)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#DEDBD2] bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#171715] hover:border-[#171715]"
                            >
                              <Plus size={12} />
                              <span>Kriteria</span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {q.rubrics.map((row, rIdx) => (
                            <div
                              key={rIdx}
                              className="grid grid-cols-1 gap-2 rounded-[10px] border border-[#E6E3DA] bg-white p-2.5 sm:grid-cols-12"
                            >
                              <input
                                type="text"
                                required
                                value={row.aspect_name}
                                onChange={(e) =>
                                  updateRubric(qIdx, rIdx, { aspect_name: e.target.value })
                                }
                                placeholder="Nama kriteria"
                                className="rounded-[8px] border border-[#DEDBD2] px-2.5 py-1.5 text-[13px] text-[#171715] focus:border-[#55594A] focus:outline-none sm:col-span-4"
                              />
                              <input
                                type="text"
                                value={row.description}
                                onChange={(e) =>
                                  updateRubric(qIdx, rIdx, { description: e.target.value })
                                }
                                placeholder="Indikator skor penuh (opsional)"
                                className="rounded-[8px] border border-[#E6E3DA] px-2.5 py-1.5 text-[12.5px] text-[#55594A] placeholder:text-[#969089] focus:border-[#55594A] focus:outline-none sm:col-span-5"
                              />
                              <div className="flex items-center gap-1.5 sm:col-span-3">
                                <div className="relative flex-1">
                                  <input
                                    type="number"
                                    min={1}
                                    max={100}
                                    required
                                    value={row.weight}
                                    onChange={(e) =>
                                      updateRubric(qIdx, rIdx, {
                                        weight: Number(e.target.value) || 0,
                                      })
                                    }
                                    className="w-full rounded-[8px] border border-[#DEDBD2] py-1.5 pl-2.5 pr-6 font-mono text-[12.5px] text-[#171715] tabular-nums focus:border-[#55594A] focus:outline-none"
                                  />
                                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10.5px] text-[#969089]">
                                    %
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeRubric(qIdx, rIdx)}
                                  disabled={q.rubrics.length <= 1}
                                  aria-label="Hapus kriteria"
                                  className="rounded-[8px] p-1.5 text-[#969089] hover:text-[#7A271A] disabled:opacity-35"
                                >
                                  <Trash size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Sticky Bottom Save Bar */}
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#DEDBD2] bg-[#F6F4EE]/95 px-5 py-3.5 shadow-[0_12px_32px_rgba(23,23,21,0.08)] backdrop-blur">
          <div className="text-[12.5px] text-[#55594A] tabular-nums">
            <strong>{form.data.questions.length} soal</strong> · Total bobot{" "}
            <strong
              className={
                totalQuestionWeight === 100 && allRubricsValid
                  ? "text-[#171715]"
                  : "text-[#7A271A]"
              }
            >
              {totalQuestionWeight}%
            </strong>
            {!allRubricsValid && (
              <span className="ml-2 text-[#7A271A]">
                (Pastikan total kriteria di tiap soal 100%)
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-full bg-[#171715] px-5 py-2.5 text-[13px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-45"
          >
            {form.processing ? "Menyimpan..." : "Simpan & Aktifkan Tautan"}
          </button>
        </div>
      </form>
    </WorkspaceShell>
  );
}
