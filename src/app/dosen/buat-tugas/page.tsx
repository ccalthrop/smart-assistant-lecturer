"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash } from "@phosphor-icons/react";
import {
  WorkspaceShell,
  type WalletSummary,
} from "@/components/workspace/app-shell";
import { DEFAULT_LLM_MODEL, getModelDisplayName } from "@/lib/grading/model-policy";

interface RubricItem {
  id: string;
  name: string;
  weight: number;
  description: string;
}

const TEMPLATES: Record<
  string,
  {
    label: string;
    courseCode: string;
    title: string;
    question: string;
    referenceContext: string;
    rubrics: RubricItem[];
  }
> = {
  economics: {
    label: "Ekonomi & Esai",
    courseCode: "EKO-11",
    title: "Analisis Elastisitas & Kebijakan Subsidi",
    question:
      "Jelaskan dampak pemberian subsidi langsung kepada produsen pangan terhadap kurva penawaran, harga keseimbangan, dan potensi surplus konsumen dalam jangka pendek. Sertakan asumsi ceteris paribus yang memengaruhi efektivitas kebijakan tersebut.",
    referenceContext:
      "KUNCI JAWABAN PENGUJI:\n1. Kurva penawaran bergeser ke kanan bawah (biaya produksi efektif turun), menurunkan harga keseimbangan dan menaikkan kuantitas.\n2. Pembagian manfaat (surplus konsumen vs produsen) bergantung pada elastisitas harga permintaan dan penawaran.\n3. Asumsi ceteris paribus: tidak ada gangguan distribusi, kelangkaan input, atau penimbunan pasar.",
    rubrics: [
      {
        id: "1",
        name: "Logika Kausalitas & Kurva",
        weight: 40,
        description:
          "Ketepatan menjelaskan arah pergeseran kurva penawaran, harga keseimbangan, dan jumlah barang.",
      },
      {
        id: "2",
        name: "Asumsi & Elastisitas Pasar",
        weight: 35,
        description:
          "Menyebutkan peran elastisitas permintaan/penawaran serta batasan asumsi ceteris paribus.",
      },
      {
        id: "3",
        name: "Ketepatan Istilah & Simpulan",
        weight: 25,
        description:
          "Penggunaan terminologi ekonomi baku dan simpulan dampak terhadap kesejahteraan konsumen.",
      },
    ],
  },
  physics: {
    label: "Fisika / Sains",
    courseCode: "FIS-12",
    title: "Hukum Kekekalan Momentum & Tumbukan",
    question:
      "Sebuah balok bermassa 2 kg bergerak ke kanan dengan laju 6 m/s menumbuk balok diam bermassa 4 kg hingga keduanya menyatu setelah tumbukan. Hitung kecepatan akhir kedua balok serta energi kinetik yang hilang selama proses tumbukan.",
    referenceContext:
      "KUNCI PENYELESAIAN:\n1. Tumbukan tidak lenting sempurna: m1*v1 + m2*v2 = (m1 + m2)*v'.\n   2(6) + 4(0) = 6 * v'  =>  v' = 2 m/s ke kanan.\n2. Ek awal = 0.5 * 2 * 6^2 = 36 Joule.\n   Ek akhir = 0.5 * (2+4) * 2^2 = 12 Joule.\n   Energi hilang = 36 - 12 = 24 Joule.",
    rubrics: [
      {
        id: "1",
        name: "Pemodelan Hukum Kekekalan",
        weight: 40,
        description:
          "Menuliskan rumus tumbukan tidak lenting sempurna dengan substitusi massa dan arah kecepatan yang benar.",
      },
      {
        id: "2",
        name: "Perhitungan Kecepatan & Energi",
        weight: 40,
        description:
          "Langkah aljabar penentuan v' = 2 m/s serta selisih Ek awal dan Ek akhir = 24 J (toleransi pembulatan minor).",
      },
      {
        id: "3",
        name: "Satuan & Interpretasi Fisis",
        weight: 20,
        description:
          "Konsistensi satuan SI (kg, m/s, Joule) dan penjelasan arah gerak atau energi yang berubah menjadi panas/bunyi.",
      },
    ],
  },
  math: {
    label: "Matematika",
    courseCode: "MAT-12",
    title: "Integral Tentu Metode Substitusi",
    question:
      "Hitung nilai integral tentu dari ∫ (dari x = 0 hingga x = 2) untuk fungsi 2x * (x^2 + 1)^2 dx menggunakan metode substitusi. Tuliskan transformasi batas integrasinya secara eksplisit.",
    referenceContext:
      "KUNCI PENYELESAIAN:\n1. Misalkan u = x^2 + 1, maka du = 2x dx.\n2. Transformasi batas: x = 0 => u = 1; x = 2 => u = 5.\n3. Integral menjadi ∫(1..5) u^2 du = [u^3 / 3](1..5) = (125 - 1)/3 = 124/3 ≈ 41.33.",
    rubrics: [
      {
        id: "1",
        name: "Pemilihan Substitusi & Turunan",
        weight: 35,
        description: "Pemisalan u = x^2 + 1 dan penurunan du = 2x dx benar.",
      },
      {
        id: "2",
        name: "Penyesuaian Batas Integrasi",
        weight: 35,
        description:
          "Transformasi batas bawah x=0->1 dan batas atas x=2->5 dituliskan sebelum integrasi (kredit parsial jika disubstitusi balik di akhir).",
      },
      {
        id: "3",
        name: "Hasil Numerik Akhir",
        weight: 30,
        description: "Anti-turunan u^3/3 dan hasil akhir 124/3 atau 41.33 akurat.",
      },
    ],
  },
  coding: {
    label: "Informatika & SQL",
    courseCode: "IF-204",
    title: "Query Relasional JOIN & Filter Agregasi",
    question:
      "Tuliskan query SQL untuk menampilkan nama pelajar, nama mata pelajaran/kuliah, dan nilai akhir dari tabel students, enrollments, dan courses khusus pelajar dengan nilai akhir > 80. Jelaskan urutan eksekusi logis query Anda.",
    referenceContext:
      "GROUND TRUTH SQL:\nSELECT s.name, c.title, e.grade\nFROM students s\nINNER JOIN enrollments e ON s.id = e.student_id\nINNER JOIN courses c ON e.course_id = c.id\nWHERE e.grade > 80;\n\nURUTAN LOGIS: FROM & JOIN -> WHERE -> SELECT.",
    rubrics: [
      {
        id: "1",
        name: "Struktur Relasi JOIN",
        weight: 40,
        description:
          "Relasi antar ketiga tabel melalui foreign key tepat (alias tabel opsional diperbolehkan).",
      },
      {
        id: "2",
        name: "Kondisi Filter & Proyeksi",
        weight: 35,
        description:
          "Klausa WHERE grade > 80 dan kolom SELECT sesuai permintaan (kesalahan tanda kutip/semicolon minor mendapat kredit parsial).",
      },
      {
        id: "3",
        name: "Penjelasan Alur Eksekusi",
        weight: 25,
        description:
          "Penjelasan urutan pemrosesan logis FROM/JOIN mendahului WHERE lalu SELECT.",
      },
    ],
  },
  custom: {
    label: "Kosong (Custom)",
    courseCode: "",
    title: "",
    question: "",
    referenceContext: "",
    rubrics: [
      { id: "1", name: "Pemahaman Konsep Inti", weight: 40, description: "" },
      { id: "2", name: "Kelengkapan Argumen / Langkah", weight: 35, description: "" },
      { id: "3", name: "Ketepatan Detail & Simpulan", weight: 25, description: "" },
    ],
  },
};

export default function CreateAssignmentPage() {
  const router = useRouter();
  const [courseCode, setCourseCode] = useState(TEMPLATES.economics.courseCode);
  const [title, setTitle] = useState(TEMPLATES.economics.title);
  const [question, setQuestion] = useState(TEMPLATES.economics.question);
  const [referenceContext, setReferenceContext] = useState(
    TEMPLATES.economics.referenceContext
  );
  const [rubrics, setRubrics] = useState<RubricItem[]>(TEMPLATES.economics.rubrics);
  const [model, setModel] = useState(DEFAULT_LLM_MODEL);
  const [modelOptions, setModelOptions] = useState<string[]>([DEFAULT_LLM_MODEL]);

  const [authenticated, setAuthenticated] = useState(false);
  const [educatorName, setEducatorName] = useState("");
  const [educatorEmail, setEducatorEmail] = useState("");
  const [wallet, setWallet] = useState<WalletSummary>({
    planId: "free",
    planLabel: "Paket Rintisan (Gratis)",
    monthlyQuota: 120,
    monthlyUsed: 0,
    paygCredits: 0,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [upgradeRequired, setUpgradeRequired] = useState(false);

  const totalWeight = rubrics.reduce((acc, r) => acc + Number(r.weight || 0), 0);

  useEffect(() => {
    document.title = "Buat Tugas & Rubrik | Evaliene";
    fetch("/api/workspace/bootstrap", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        if (data.wallet) setWallet(data.wallet);
        if (data.user) {
          setEducatorName(data.user.name || "");
          setEducatorEmail(data.user.email || "");
        }
      })
      .catch(() => {});

    fetch("/api/internal/llm/models?provider=groq")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.models?.length) {
          setModelOptions(data.models);
          setModel(data.recommendedModel || DEFAULT_LLM_MODEL);
        }
      })
      .catch(() => {});
  }, []);

  const applyTemplate = (key: string) => {
    const tpl = TEMPLATES[key];
    if (!tpl) return;
    setCourseCode(tpl.courseCode);
    setTitle(tpl.title);
    setQuestion(tpl.question);
    setReferenceContext(tpl.referenceContext);
    setRubrics(tpl.rubrics.map((r) => ({ ...r })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setUpgradeRequired(false);

    if (Math.round(totalWeight) !== 100) {
      setErrorMsg(`Total bobot aspek harus tepat 100% (saat ini ${totalWeight}%).`);
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode,
          title,
          model,
          question,
          referenceContext,
          rubrics,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan tugas.");
        setUpgradeRequired(Boolean(data.upgradeRequired));
        return;
      }

      router.push("/dosen");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <WorkspaceShell
      breadcrumb="Buat Tugas & Rubrik"
      educatorName={educatorName}
      educatorEmail={educatorEmail}
      authenticated={authenticated}
      wallet={wallet}
      rightActions={
        <Link href="/dosen" className="evaliene-app-btn">
          ← Kembali ke Ringkasan
        </Link>
      }
    >
      <div className="evaliene-ws-header">
        <div>
          <div className="evaliene-ws-kicker">KONFIGURASI RUBRIK PENGAJAR</div>
          <h1 className="evaliene-ws-title">Buat Tugas &amp; Kunci Jawaban</h1>
          <p className="evaliene-ws-sub">
            Pilih templat lintas mata pelajaran atau susun rubrik khusus Anda sendiri.
          </p>
        </div>
      </div>

      {/* Multi-subject Template Selector */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "22px" }}>
        {Object.entries(TEMPLATES).map(([key, tpl]) => (
          <button
            key={key}
            type="button"
            className="evaliene-app-btn"
            style={
              title === tpl.title && key !== "custom"
                ? { background: "#171715", color: "#fff", borderColor: "#171715" }
                : undefined
            }
            onClick={() => applyTemplate(key)}
          >
            {tpl.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <section className="evaliene-ws-panel">
          <div className="evaliene-ws-panel-head">
            <h2>1. Identitas &amp; Soal Tugas</h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "14px",
              marginTop: "16px",
            }}
          >
            <div className="evaliene-checkout-field">
              <label htmlFor="course-code">Kode / Kelas</label>
              <input
                id="course-code"
                type="text"
                required
                placeholder="Misal: FIS-12 / EKO-11"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
              />
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="assign-title">Judul Tugas</label>
              <input
                id="assign-title"
                type="text"
                required
                placeholder="Misal: Ujian Esai Bab 3"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="assign-model">Model Penalaran</label>
              <select
                id="assign-model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                {modelOptions.map((m) => (
                  <option key={m} value={m}>
                    {getModelDisplayName(m)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="evaliene-checkout-field" style={{ marginTop: "14px" }}>
            <label htmlFor="assign-question">Instruksi &amp; Pertanyaan</label>
            <textarea
              id="assign-question"
              required
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 13px",
                borderRadius: "10px",
                border: "1px solid #dedbd2",
                fontSize: "13.5px",
                background: "#fff",
              }}
            />
          </div>

          <div className="evaliene-checkout-field" style={{ marginTop: "14px" }}>
            <label htmlFor="assign-context">
              Kunci Jawaban &amp; Referensi Pengajar (Knowledge Grounding)
            </label>
            <textarea
              id="assign-context"
              required
              rows={5}
              value={referenceContext}
              onChange={(e) => setReferenceContext(e.target.value)}
              style={{
                width: "100%",
                padding: "11px 13px",
                borderRadius: "10px",
                border: "1px solid #dedbd2",
                fontFamily: "var(--mono)",
                fontSize: "12.5px",
                background: "#faf9f5",
              }}
            />
          </div>
        </section>

        <section className="evaliene-ws-panel">
          <div className="evaliene-ws-panel-head">
            <h2>2. Bobot Rubrik (Total: {totalWeight}%)</h2>
            <button
              type="button"
              className="evaliene-ws-copy-btn"
              onClick={() =>
                setRubrics((prev) => [
                  ...prev,
                  { id: String(Date.now()), name: "", weight: 0, description: "" },
                ])
              }
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                <Plus size={12} /> Tambah Aspek
              </span>
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "16px" }}>
            {rubrics.map((r, idx) => (
              <div
                key={r.id}
                style={{
                  padding: "14px",
                  borderRadius: "12px",
                  background: "#f6f4ee",
                  border: "1px solid #e5e1d8",
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1.4fr) 110px auto",
                  gap: "10px",
                  alignItems: "start",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  <input
                    type="text"
                    required
                    placeholder={`Nama aspek #${idx + 1}`}
                    value={r.name}
                    onChange={(e) =>
                      setRubrics((prev) =>
                        prev.map((item) =>
                          item.id === r.id ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    style={{
                      padding: "9px 11px",
                      borderRadius: "8px",
                      border: "1px solid #dedbd2",
                      background: "#fff",
                      fontSize: "13px",
                      fontWeight: 600,
                    }}
                  />
                  <input
                    type="text"
                    required
                    placeholder="Deskripsi kriteria penilaian aspek ini..."
                    value={r.description}
                    onChange={(e) =>
                      setRubrics((prev) =>
                        prev.map((item) =>
                          item.id === r.id
                            ? { ...item, description: e.target.value }
                            : item
                        )
                      )
                    }
                    style={{
                      padding: "9px 11px",
                      borderRadius: "8px",
                      border: "1px solid #dedbd2",
                      background: "#fff",
                      fontSize: "12.5px",
                    }}
                  />
                </div>

                <div>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    required
                    value={r.weight}
                    onChange={(e) =>
                      setRubrics((prev) =>
                        prev.map((item) =>
                          item.id === r.id
                            ? { ...item, weight: Number(e.target.value) }
                            : item
                        )
                      )
                    }
                    style={{
                      width: "100%",
                      padding: "9px 10px",
                      borderRadius: "8px",
                      border: "1px solid #dedbd2",
                      background: "#fff",
                      fontFamily: "var(--mono)",
                      fontSize: "13px",
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="evaliene-ws-copy-btn"
                  aria-label="Hapus aspek"
                  disabled={rubrics.length <= 1}
                  onClick={() =>
                    setRubrics((prev) => prev.filter((item) => item.id !== r.id))
                  }
                >
                  <Trash size={14} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {errorMsg && (
          <div
            className="evaliene-ws-banner"
            style={{ background: "#f8e8e6", borderColor: "#e4b7b2", color: "#7a271a" }}
            role="alert"
          >
            <span>{errorMsg}</span>
            {upgradeRequired && <Link href="/checkout?plan=pro">Upgrade Paket Pengajar →</Link>}
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end", gap: "12px" }}>
          <Link href="/dosen" className="evaliene-app-btn">
            Batal
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="evaliene-app-btn primary"
            style={{ padding: "12px 24px" }}
          >
            {isSaving ? "Menyimpan..." : "Simpan & Terbitkan Tugas"}
          </button>
        </div>
      </form>
    </WorkspaceShell>
  );
}
