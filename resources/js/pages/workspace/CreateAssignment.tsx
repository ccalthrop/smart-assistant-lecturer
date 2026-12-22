import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { WorkspaceShell, type WalletSummary } from "@/layouts/WorkspaceShell";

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

interface StarterTemplate {
  key: string;
  label: string;
  course_code: string;
  title: string;
  question: string;
  reference_context: string;
  rubrics: RubricRow[];
}

const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    key: "ekonomi",
    label: "Ekonomi & Esai",
    course_code: "EKO-101",
    title: "Analisis Elastisitas Permintaan",
    question:
      "Jelaskan perbedaan elastisitas permintaan elastis dan inelastis beserta contoh produk nyata dan dampaknya terhadap strategi harga produsen.",
    reference_context:
      "Elastisitas harga permintaan |Ed| > 1 berarti elastis (perubahan jumlah diminta lebih besar daripada perubahan harga); |Ed| < 1 berarti inelastis. Kenaikan harga pada barang inelastis menaikkan total penerimaan.",
    rubrics: [
      {
        aspect_name: "Ketepatan Konsep",
        weight: 40,
        description: "Definisi elastis vs inelastis serta rumus/ambang batas |Ed| akurat.",
      },
      {
        aspect_name: "Contoh Empiris",
        weight: 30,
        description: "Menyebutkan contoh barang yang relevan dan logis.",
      },
      {
        aspect_name: "Analisis Strategi Harga",
        weight: 30,
        description: "Menghubungkan elastisitas dengan dampak ke total penerimaan.",
      },
    ],
  },
  {
    key: "fisika",
    label: "Fisika",
    course_code: "FIS-102",
    title: "Hukum II Newton pada Bidang Miring",
    question:
      "Sebuah balok bermassa m meluncur pada bidang miring bersudut θ dengan koefisien gesek kinetik μk. Turunkan persamaan percepatan balok dan jelaskan arah tiap gaya.",
    reference_context:
      "Komponen gaya berat sejajar bidang: m*g*sin(θ). Gaya normal N = m*g*cos(θ). Gaya gesek fk = μk*N berlawanan arah gerak. Percepatan a = g*(sin(θ) - μk*cos(θ)).",
    rubrics: [
      {
        aspect_name: "Diagram Gaya",
        weight: 35,
        description: "Menguraikan gaya berat, gaya normal, dan gaya gesek dengan benar.",
      },
      {
        aspect_name: "Penurunan Matematis",
        weight: 40,
        description: "Menerapkan ΣF = m*a secara konsisten hingga persamaan akhir.",
      },
      {
        aspect_name: "Satuan & Interpretasi",
        weight: 25,
        description: "Interpretasi fisis saat θ atau μk berubah serta konsistensi satuan.",
      },
    ],
  },
  {
    key: "matematika",
    label: "Matematika",
    course_code: "MAT-201",
    title: "Turunan Berantai & Optimasi",
    question:
      "Tentukan nilai maksimum lokal dari fungsi f(x) = -x^3 + 3x^2 + 9x menggunakan uji turunan pertama dan kedua beserta langkah penyelesaian lengkap.",
    reference_context:
      "f'(x) = -3x^2 + 6x + 9 = -3(x-3)(x+1). Titik stasioner: x = -1 dan x = 3. f''(x) = -6x + 6; di x = 3 nilai f''(3) = -12 < 0 (maksimum lokal), f(3) = 27.",
    rubrics: [
      {
        aspect_name: "Turunan Pertama",
        weight: 35,
        description: "Menentukan f'(x) dan titik stasioner dengan tepat.",
      },
      {
        aspect_name: "Uji Jenis Ekstrem",
        weight: 35,
        description: "Menggunakan uji turunan kedua atau garis bilangan secara benar.",
      },
      {
        aspect_name: "Kesimpulan Nilai Akhir",
        weight: 30,
        description: "Substitusi nilai titik maksimum dan hasil akhir f(3) = 27 benar.",
      },
    ],
  },
  {
    key: "informatika",
    label: "Informatika & SQL",
    course_code: "IF-204",
    title: "Query Agregasi & Normalisasi SQL",
    question:
      "Tuliskan query SQL untuk menampilkan 5 program studi dengan rata-rata IPK tertinggi dari tabel mahasiswa dan prodi, hanya untuk prodi yang memiliki minimal 10 mahasiswa aktif.",
    reference_context:
      "Gunakan JOIN mahasiswa m ON m.prodi_id = p.id, WHERE m.status = 'aktif', GROUP BY p.id, p.nama_prodi, HAVING COUNT(*) >= 10, ORDER BY AVG(m.ipk) DESC LIMIT 5.",
    rubrics: [
      {
        aspect_name: "JOIN & Filter Awal",
        weight: 30,
        description: "Relasi antar tabel dan filter mahasiswa aktif di klausa WHERE tepat.",
      },
      {
        aspect_name: "GROUP BY & HAVING",
        weight: 40,
        description: "Pengelompokan dan filter agregat minimal 10 memakai HAVING.",
      },
      {
        aspect_name: "Pengurutan & LIMIT",
        weight: 30,
        description: "ORDER BY AVG(ipk) DESC dan pembatasan 5 baris akurat.",
      },
    ],
  },
  {
    key: "custom",
    label: "Kosong",
    course_code: "",
    title: "",
    question: "",
    reference_context: "",
    rubrics: [
      { aspect_name: "Ketepatan Konsep", weight: 50, description: "" },
      { aspect_name: "Kelengkapan Analisis", weight: 50, description: "" },
    ],
  },
];

interface CreateAssignmentProps {
  user: UserInfo;
  wallet: WalletSummary;
  activeCount: number;
  freeCap: number;
}

export default function CreateAssignment({
  user,
  wallet,
  activeCount,
  freeCap,
}: CreateAssignmentProps) {
  const [activeTemplate, setActiveTemplate] = useState<string>("custom");
  const form = useForm({
    course_code: "",
    title: "",
    question: "",
    reference_context: "",
    llm_model: "llama-3.3-70b-versatile",
    due_date: "",
    rubrics: [
      { aspect_name: "Ketepatan Konsep", weight: 50, description: "" },
      { aspect_name: "Kelengkapan Analisis", weight: 50, description: "" },
    ] as RubricRow[],
  });

  const totalWeight = form.data.rubrics.reduce(
    (sum, item) => sum + (Number.isFinite(Number(item.weight)) ? Number(item.weight) : 0),
    0,
  );
  const reachedCap = wallet.plan_id === "free" && activeCount >= freeCap;
  const weightBarPct = Math.min(100, Math.max(0, totalWeight));

  function applyTemplate(tpl: StarterTemplate) {
    setActiveTemplate(tpl.key);
    form.setData({
      ...form.data,
      course_code: tpl.course_code,
      title: tpl.title,
      question: tpl.question,
      reference_context: tpl.reference_context,
      rubrics: tpl.rubrics.map((r) => ({ ...r })),
    });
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
      breadcrumb="Buat Tugas"
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      rightActions={
        <Link href="/dosen" className="evaliene-app-btn">
          <ArrowLeft size={14} />
          <span>Ringkasan</span>
        </Link>
      }
    >
      <div className="mx-auto max-w-6xl space-y-5">
        {reachedCap && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#E3D5C5] bg-[#FAF4EC] px-4 py-3 text-[13px] text-[#5F442E]">
            <span>
              <strong>
                Kuota kelas aktif penuh ({activeCount}/{freeCap}).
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

        {/* Quick Template Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#969089] mr-1">
            Template:
          </span>
          {STARTER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                activeTemplate === tpl.key
                  ? "border-[#171715] bg-[#171715] text-[#F6F4EE]"
                  : "border-[#DEDBD2] bg-white text-[#55594A] hover:border-[#171715] hover:text-[#171715]"
              }`}
            >
              {tpl.label}
            </button>
          ))}
        </div>

        {/* Calm 2-Column Builder */}
        <form onSubmit={submit} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Left: Assignment Details */}
          <section className="space-y-4 rounded-[16px] border border-[#E6E3DA] bg-white p-5 lg:col-span-7">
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
