import { Link, router, useForm } from "@inertiajs/react";
import { ArrowLeft, CaretDown, Plus, SlidersHorizontal } from "@phosphor-icons/react";
import { useState } from "react";
import {
  QuestionEditorCard,
  splitEvenly,
  type QuestionRow,
  type RubricRow,
} from "@/components/workspace/QuestionEditorCard";
import {
  WorkspaceShell,
  type SidebarClassroom,
  type WalletSummary,
} from "@/layouts/WorkspaceShell";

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
  llm_model: string;
  rubrics: RubricRow[];
  questions?: QuestionRow[];
}

interface CreateAssignmentProps {
  user: { id: number; name: string; email: string };
  wallet: WalletSummary;
  activeCount: number;
  freeCap: number;
  classrooms: SidebarClassroom[];
  previousAssignments: PreviousAssignmentOption[];
  prefill: PrefillAssignment | null;
  selectedClassroomId: number | null;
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
  const [classroomMode, setClassroomMode] = useState(
    selectedClassroomId ? String(selectedClassroomId) : "",
  );
  const [openQuestionIdx, setOpenQuestionIdx] = useState(0);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const initialQuestions: QuestionRow[] =
    prefill?.questions && prefill.questions.length > 0
      ? prefill.questions.map((q) => ({
          ...q,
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
  const allRubricsValid = form.data.questions.every(
    (q) =>
      q.rubrics.length === 0 ||
      q.rubrics.reduce((acc, r) => acc + (Number(r.weight) || 0), 0) === 100,
  );
  const reachedCap = wallet.plan_id === "free" && activeCount >= freeCap;
  const canSubmit = !form.processing && !reachedCap && totalQuestionWeight === 100 && allRubricsValid;
  const rubricError = (form.errors as Record<string, string | undefined>).rubrics;

  function handleClassroomSelect(value: string) {
    setClassroomMode(value);
    if (value === "__new__") {
      form.setData("classroom_id", null);
    } else {
      form.setData({
        ...form.data,
        classroom_id: value ? Number(value) : null,
        new_classroom_name: "",
        new_classroom_term: "",
      });
    }
  }

  function addQuestion() {
    const weights = splitEvenly(form.data.questions.length + 1);
    form.setData("questions", [
      ...form.data.questions.map((q, i) => ({ ...q, weight: weights[i] })),
      {
        prompt: "",
        reference_context: "",
        weight: weights[weights.length - 1],
        rubrics: [{ aspect_name: "Ketepatan Jawaban", weight: 100, description: "" }],
      },
    ]);
    setOpenQuestionIdx(form.data.questions.length);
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
                const kelasSuffix = selectedClassroomId ? `&kelas=${selectedClassroomId}` : "";
                router.visit(id ? `/dosen/buat-tugas?salin=${id}${kelasSuffix}` : "/dosen/buat-tugas");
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
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.post("/dosen/buat-tugas");
        }}
        className="mx-auto max-w-4xl space-y-5 pb-10"
      >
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
              tautan baru.
            </span>
            <Link
              href="/dosen/buat-tugas"
              className="font-medium underline underline-offset-4 hover:text-[#171715]"
            >
              Mulai kosong
            </Link>
          </div>
        )}

        {/* Metadata Card */}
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

        {/* Questions List */}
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
                  onClick={() => {
                    const weights = splitEvenly(form.data.questions.length);
                    form.setData(
                      "questions",
                      form.data.questions.map((q, i) => ({ ...q, weight: weights[i] })),
                    );
                  }}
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

          {(form.errors.questions || rubricError) && (
            <p className="rounded-[12px] border border-[#E5C5B8] bg-[#FAF1ED] px-4 py-2.5 text-[12.5px] text-[#7A271A]">
              {form.errors.questions || rubricError}
            </p>
          )}

          <div className="space-y-3">
            {form.data.questions.map((q, qIdx) => (
              <QuestionEditorCard
                key={qIdx}
                index={qIdx}
                totalQuestions={form.data.questions.length}
                question={q}
                isOpen={openQuestionIdx === qIdx}
                onToggle={() => setOpenQuestionIdx(openQuestionIdx === qIdx ? -1 : qIdx)}
                onChange={(patch) =>
                  form.setData(
                    "questions",
                    form.data.questions.map((item, i) =>
                      i === qIdx ? { ...item, ...patch } : item,
                    ),
                  )
                }
                onRemove={() => removeQuestion(qIdx)}
              />
            ))}
          </div>
        </section>

        {/* Sticky Save Bar */}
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
