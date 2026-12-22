import { Head, Link, useForm } from "@inertiajs/react";
import { Plus, Trash } from "@phosphor-icons/react";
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
    label: "Custom",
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
  const form = useForm({
    course_code: STARTER_TEMPLATES[0].course_code,
    title: "",
    question: "",
    reference_context: "",
    llm_model: "llama-3.3-70b-versatile",
    due_date: "",
    rubrics: STARTER_TEMPLATES[0].rubrics as RubricRow[],
  });

  const totalWeight = form.data.rubrics.reduce(
    (sum, item) => sum + (Number.isFinite(Number(item.weight)) ? Number(item.weight) : 0),
    0,
  );
  const reachedCap = wallet.plan_id === "free" && activeCount >= freeCap;

  function applyTemplate(tpl: StarterTemplate) {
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
    const next = form.data.rubrics.map((row, i) => (i === idx ? { ...row, ...patch } : row));
    form.setData("rubrics", next);
  }

  function addRubric() {
    form.setData("rubrics", [
      ...form.data.rubrics,
      { aspect_name: "", weight: 0, description: "" },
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

  return (
    <WorkspaceShell
      breadcrumb="Buat Tugas & Rubrik"
      educatorName={user.name}
      educatorEmail={user.email}
      wallet={wallet}
      rightActions={
        <Link href="/dosen" className="evaliene-app-btn">
          ← Kembali ke Ringkasan
        </Link>
      }
    >
      <Head title="Buat Tugas & Rubrik — Evaliene" />

      <div className="evaliene-ws-header">
        <div>
          <p className="evaliene-ws-kicker">Rancang Acuan Koreksi</p>
          <h1 className="evaliene-ws-title">Buat Tugas &amp; Rubrik Baru</h1>
          <p className="evaliene-ws-sub">
            Pilih template lintas mata pelajaran atau susun rubrik kustom. Total bobot wajib tepat 100%.
          </p>
        </div>
      </div>

      {reachedCap && (
        <div className="evaliene-ws-banner">
          <div>
            <strong>Kuota kelas aktif penuh ({activeCount}/{freeCap}).</strong> Arsipkan salah satu tugas di Ringkasan atau upgrade ke Paket Pengajar.
          </div>
          <Link href="/checkout?plan=pro" className="evaliene-app-btn primary">
            Upgrade Paket
          </Link>
        </div>
      )}

      <section className="evaliene-ws-panel mb-5">
        <div className="evaliene-ws-panel-head">
          <div>
            <h2>Template Cepat Lintas Disiplin</h2>
            <p className="text-xs text-[#77766f]">
              Mengisi contoh soal, konteks referensi, dan rubrik 100% dalam sekali klik.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {STARTER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="evaliene-ws-copy-btn"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={submit} className="space-y-5">
        <section className="evaliene-ws-panel space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="course_code" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                Kode Kelas / Mapel
              </label>
              <input
                id="course_code"
                type="text"
                value={form.data.course_code}
                onChange={(e) => form.setData("course_code", e.target.value)}
                placeholder="IF-204"
                className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                Judul Tugas *
              </label>
              <input
                id="title"
                type="text"
                required
                value={form.data.title}
                onChange={(e) => form.setData("title", e.target.value)}
                placeholder="Contoh: UTS Basis Data — Normalisasi 3NF"
                className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
              />
              {form.errors.title && (
                <p className="mt-1 text-xs text-[#7A271A]">{form.errors.title}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="question" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
              Pertanyaan / Instruksi Soal *
            </label>
            <textarea
              id="question"
              required
              rows={4}
              value={form.data.question}
              onChange={(e) => form.setData("question", e.target.value)}
              placeholder="Tuliskan soal lengkap yang akan dijawab oleh pelajar..."
              className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
            />
            {form.errors.question && (
              <p className="mt-1 text-xs text-[#7A271A]">{form.errors.question}</p>
            )}
          </div>

          <div>
            <label htmlFor="reference_context" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
              Konteks Akademik / Kunci Jawaban Pengajar (Privat)
            </label>
            <textarea
              id="reference_context"
              rows={4}
              value={form.data.reference_context}
              onChange={(e) => form.setData("reference_context", e.target.value)}
              placeholder="Acuan teori, poin kunci jawaban, atau potongan solusi yang dirahasiakan dari portal pelajar..."
              className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="llm_model" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                Model AI (Groq)
              </label>
              <select
                id="llm_model"
                value={form.data.llm_model}
                onChange={(e) => form.setData("llm_model", e.target.value)}
                className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
              >
                <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Seimbang)</option>
                <option value="openai/gpt-oss-120b">openai/gpt-oss-120b (Akurasi Tinggi)</option>
                <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (Cepat)</option>
              </select>
            </div>

            <div>
              <label htmlFor="due_date" className="block text-xs font-semibold uppercase tracking-wider text-[#55594A] mb-1.5">
                Tenggat Waktu (Opsional)
              </label>
              <input
                id="due_date"
                type="datetime-local"
                value={form.data.due_date}
                onChange={(e) => form.setData("due_date", e.target.value)}
                className="w-full rounded-xl border border-[#DEDBD2] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#171715] focus:border-[#55594A] focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section className="evaliene-ws-panel space-y-4">
          <div className="evaliene-ws-panel-head">
            <div>
              <h2>Rubrik Penilaian Berbobot</h2>
              <p className="text-xs text-[#77766f]">
                Setiap aspek dievaluasi pada skala partial credit 3-poin (0 / 50 / 100).
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                  totalWeight === 100
                    ? "bg-[#E2E3D9] text-[#454A39]"
                    : "bg-[#F8E8E6] text-[#7A271A]"
                }`}
              >
                Total: {totalWeight}%
              </span>
              <button
                type="button"
                onClick={addRubric}
                className="evaliene-ws-copy-btn inline-flex items-center gap-1"
              >
                <Plus size={13} /> Tambah Aspek
              </button>
            </div>
          </div>

          {form.errors.rubrics && (
            <p className="rounded-lg bg-[#F8E8E6] px-3 py-2 text-xs text-[#7A271A]">
              {form.errors.rubrics}
            </p>
          )}

          <div className="space-y-3">
            {form.data.rubrics.map((row, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-xl border border-[#ECE8E1] bg-[#FAF9F6] p-3.5 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-medium text-[#77766f] mb-1">
                    Nama Aspek
                  </label>
                  <input
                    type="text"
                    required
                    value={row.aspect_name}
                    onChange={(e) => updateRubric(idx, { aspect_name: e.target.value })}
                    placeholder="Ketepatan Konsep"
                    className="w-full rounded-lg border border-[#DEDBD2] bg-white px-3 py-2 text-sm text-[#171715]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#77766f] mb-1">
                    Bobot (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={row.weight}
                    onChange={(e) =>
                      updateRubric(idx, { weight: Number(e.target.value) || 0 })
                    }
                    className="w-full rounded-lg border border-[#DEDBD2] bg-white px-3 py-2 font-mono text-sm text-[#171715]"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-medium text-[#77766f] mb-1">
                    Kriteria Penilaian
                  </label>
                  <input
                    type="text"
                    value={row.description}
                    onChange={(e) => updateRubric(idx, { description: e.target.value })}
                    placeholder="Jelaskan indikator skor penuh..."
                    className="w-full rounded-lg border border-[#DEDBD2] bg-white px-3 py-2 text-sm text-[#171715]"
                  />
                </div>
                <div className="sm:col-span-1 flex items-end justify-end">
                  <button
                    type="button"
                    onClick={() => removeRubric(idx)}
                    disabled={form.data.rubrics.length <= 1}
                    aria-label="Hapus aspek"
                    className="rounded-lg border border-[#DEDBD2] bg-white p-2 text-[#77766f] hover:text-[#7A271A] disabled:opacity-40"
                  >
                    <Trash size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex items-center justify-end gap-3">
          <Link href="/dosen" className="evaliene-app-btn">
            Batal
          </Link>
          <button
            type="submit"
            disabled={form.processing || reachedCap || totalWeight !== 100}
            className="evaliene-app-btn primary disabled:opacity-50"
          >
            {form.processing ? "Menyimpan..." : "Simpan Tugas & Aktifkan Link"}
          </button>
        </div>
      </form>
    </WorkspaceShell>
  );
}
