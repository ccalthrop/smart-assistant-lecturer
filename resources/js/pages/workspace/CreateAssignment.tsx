import { Link, router, useForm } from "@inertiajs/react";
import { ArrowLeft, Plus, Trash } from "@phosphor-icons/react";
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
}

interface RubricRow {
  aspect_name: string;
  weight: number;
  description: string;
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

const DEFAULT_RUBRICS: RubricRow[] = [
  { aspect_name: "Ketepatan Konsep", weight: 50, description: "" },
  { aspect_name: "Kelengkapan Analisis", weight: 50, description: "" },
];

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

  const form = useForm({
    classroom_id: selectedClassroomId as number | null,
    new_classroom_name: "",
    new_classroom_term: "",
    course_code: prefill?.course_code ?? "",
    title: prefill?.title ?? "",
    question: prefill?.question ?? "",
    reference_context: prefill?.reference_context ?? "",
    llm_model: prefill?.llm_model ?? "llama-3.3-70b-versatile",
    due_date: "",
    rubrics: (prefill && prefill.rubrics.length > 0
      ? prefill.rubrics
      : DEFAULT_RUBRICS) as RubricRow[],
  });

  const totalWeight = form.data.rubrics.reduce(
    (sum, item) => sum + (Number.isFinite(Number(item.weight)) ? Number(item.weight) : 0),
    0,
  );
  const reachedCap = wallet.plan_id === "free" && activeCount >= freeCap;
  const weightBarPct = Math.min(100, Math.max(0, totalWeight));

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

  function updateRubric(idx: number, patch: Partial<RubricRow>) {
    form.setData(
      "rubrics",
      form.data.rubrics.map((row, i) => (i === idx ? { ...row, ...patch } : row)),
    );
  }

  function addRubric() {
    const remaining = Math.max(0, 100 - totalWeight);
    form.setData("rubrics", [
      ...form.data.rubrics,
      { aspect_name: "", weight: remaining, description: "" },
    ]);
  }

  function removeRubric(idx: number) {
    if (form.data.rubrics.length <= 1) return;
    form.setData(
      "rubrics",
      form.data.rubrics.filter((_, i) => i !== idx),
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    form.post("/dosen/buat-tugas");
  }

  const inputClass =
    "w-full rounded-[10px] border border-[#DEDBD2] bg-white px-3.5 py-2.5 text-[13.5px] text-[#171715] placeholder:text-[#969089] transition-colors focus:border-[#55594A] focus:outline-none";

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
                  const kelasSuffix =
                    selectedClassroomId ? `&kelas=${selectedClassroomId}` : "";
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
      <div className="mx-auto max-w-6xl space-y-5">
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
              tautan pengumpulan baru sehingga jawaban pelajar tetap terpisah.
            </span>
            <Link
              href="/dosen/buat-tugas"
              className="font-medium underline underline-offset-4 hover:text-[#171715]"
            >
              Mulai kosong
            </Link>
          </div>
        )}

        {/* Calm 2-Column Builder */}
        <form onSubmit={submit} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left: Assignment Details */}
          <section className="space-y-4 rounded-[16px] border border-[#E6E3DA] bg-white p-5 lg:col-span-7">
            {/* Optional Classroom Container (Apple Notes model) */}
            <div className="rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3.5 space-y-3">
              <div>
                <label htmlFor="classroom_select" className={labelClass}>
                  Kelas (Opsional)
                </label>
                <select
                  id="classroom_select"
                  value={classroomMode}
                  onChange={(e) => handleClassroomSelect(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Tanpa kelas (tugas lepas)</option>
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
                {form.errors.classroom_id && (
                  <p className="mt-1 text-xs text-[#7A271A]">{form.errors.classroom_id}</p>
                )}
              </div>

              {classroomMode === "__new__" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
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

              <div className="sm:col-span-2">
                <label htmlFor="title" className={labelClass}>
                  Judul Tugas *
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={form.data.title}
                  onChange={(e) => form.setData("title", e.target.value)}
                  placeholder="UTS Basis Data — Normalisasi 3NF"
                  className={inputClass}
                />
                {form.errors.title && (
                  <p className="mt-1 text-xs text-[#7A271A]">{form.errors.title}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="question" className={labelClass}>
                Instruksi Soal *
              </label>
              <textarea
                id="question"
                required
                rows={4}
                value={form.data.question}
                onChange={(e) => form.setData("question", e.target.value)}
                placeholder="Tuliskan pertanyaan atau instruksi tugas yang akan dilihat pelajar..."
                className={inputClass}
              />
              {form.errors.question && (
                <p className="mt-1 text-xs text-[#7A271A]">{form.errors.question}</p>
              )}
            </div>

            <div>
              <label htmlFor="reference_context" className={labelClass}>
                Kunci / Referensi Pengajar (Privat)
              </label>
              <textarea
                id="reference_context"
                rows={4}
                value={form.data.reference_context}
                onChange={(e) => form.setData("reference_context", e.target.value)}
                placeholder="Poin kunci jawaban, rumus, atau acuan teori yang dirahasiakan dari pelajar..."
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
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

              <div>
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
          </section>

          {/* Right: Sticky Rubric & 100% Weight Meter */}
          <section className="space-y-4 rounded-[16px] border border-[#E6E3DA] bg-white p-5 lg:sticky lg:top-20 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#171715]">Rubrik Penilaian</h2>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums ${
                  totalWeight === 100
                    ? "bg-[#E2E3D9] text-[#454A39]"
                    : "bg-[#FAF1ED] text-[#7A271A]"
                }`}
              >
                {totalWeight}% / 100%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE5]">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  totalWeight === 100
                    ? "bg-[#55594A]"
                    : totalWeight > 100
                      ? "bg-[#7A271A]"
                      : "bg-[#C18B6B]"
                }`}
                style={{ width: `${weightBarPct}%` }}
              />
            </div>

            {form.errors.rubrics && (
              <p className="rounded-[10px] bg-[#FAF1ED] px-3 py-2 text-xs text-[#7A271A]">
                {form.errors.rubrics}
              </p>
            )}

            <div className="space-y-2.5">
              {form.data.rubrics.map((row, idx) => (
                <div
                  key={idx}
                  className="space-y-2 rounded-[12px] border border-[#EFEDE9] bg-[#FBFAF8] p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={row.aspect_name}
                      onChange={(e) => updateRubric(idx, { aspect_name: e.target.value })}
                      placeholder="Nama kriteria"
                      className="min-w-0 flex-1 rounded-[8px] border border-[#DEDBD2] bg-white px-2.5 py-1.5 text-[13px] text-[#171715] focus:border-[#55594A] focus:outline-none"
                    />
                    <div className="relative w-20">
                      <input
                        type="number"
                        min={1}
                        max={100}
                        required
                        value={row.weight}
                        onChange={(e) =>
                          updateRubric(idx, { weight: Number(e.target.value) || 0 })
                        }
                        className="w-full rounded-[8px] border border-[#DEDBD2] bg-white py-1.5 pl-2.5 pr-6 font-mono text-[13px] text-[#171715] tabular-nums focus:border-[#55594A] focus:outline-none"
                      />
                      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[11px] text-[#969089]">
                        %
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRubric(idx)}
                      disabled={form.data.rubrics.length <= 1}
                      aria-label="Hapus kriteria"
                      className="rounded-[8px] p-1.5 text-[#969089] transition-colors hover:bg-white hover:text-[#7A271A] disabled:opacity-35"
                    >
                      <Trash size={14} />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => updateRubric(idx, { description: e.target.value })}
                    placeholder="Indikator skor penuh (opsional)"
                    className="w-full rounded-[8px] border border-[#E6E3DA] bg-white px-2.5 py-1.5 text-[12px] text-[#55594A] placeholder:text-[#969089] focus:border-[#55594A] focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addRubric}
              className="flex w-full items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-[#D5D1C7] py-2 text-[12.5px] font-medium text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
            >
              <Plus size={14} />
              <span>Tambah Kriteria</span>
            </button>

            <div className="border-t border-[#EFEDE9] pt-4">
              <button
                type="submit"
                disabled={form.processing || reachedCap || totalWeight !== 100}
                className="w-full rounded-full bg-[#171715] px-4 py-2.5 text-[13.5px] font-semibold text-[#F6F4EE] transition-colors hover:bg-[#55594A] disabled:opacity-45"
              >
                {form.processing
                  ? "Menyimpan..."
                  : totalWeight !== 100
                    ? `Total bobot harus 100% (saat ini ${totalWeight}%)`
                    : "Simpan & Aktifkan Tautan"}
              </button>
            </div>
          </section>
        </form>
      </div>
    </WorkspaceShell>
  );
}
