"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { UploadSimple } from "@phosphor-icons/react";
import { createClient } from "@/utils/supabase/client";
import "@/components/checkout/checkout.css";

interface AssignmentOption {
  id: string;
  title: string;
  question: string | null;
  course_code: string;
}

function StudentPortalClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedId = searchParams.get("tugas");

  const [nim, setNim] = useState("");
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [assignments, setAssignments] = useState<AssignmentOption[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Portal Pelajar | Evaliene";
    let active = true;

    async function load() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("assignments")
          .select("id, title, question, course_code")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0 && active) {
          setAssignments(data);
          const match = preselectedId
            ? data.find((a) => a.id === preselectedId)
            : null;
          setSelectedId(match ? match.id : data[0].id);
        }
      } catch (err) {
        console.error("Gagal memuat daftar tugas:", err);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [preselectedId]);

  const selectedAssignment = assignments.find((a) => a.id === selectedId) ?? null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!answer.trim() && !file) {
      setErrorMsg("Tuliskan jawaban atau unggah dokumen jawaban terlebih dahulu.");
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append("nim", nim.trim());
      formData.append("name", name.trim());
      formData.append("answer", answer);
      if (selectedId) formData.append("assignmentId", selectedId);
      if (file) formData.append("file", file);

      const res = await fetch("/api/submit", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.submissionId) {
        setErrorMsg(data.error || "Gagal mengirim jawaban.");
        return;
      }

      router.push(
        `/mahasiswa/hasil/${data.submissionId}?name=${encodeURIComponent(name.trim())}`
      );
    } catch {
      setErrorMsg("Gagal mengirim jawaban ke server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="evaliene-checkout-shell">
      <header className="evaliene-checkout-header">
        <Link href="/" className="evaliene-checkout-brand" aria-label="Evaliene home">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#111110" />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>Evaliene</span>
        </Link>

        <Link href="/" className="evaliene-checkout-back">
          ← Kembali ke Beranda
        </Link>
      </header>

      <main className="evaliene-checkout-main">
        <section className="evaliene-checkout-card" aria-labelledby="portal-title">
          <div className="evaliene-checkout-eyebrow">
            Portal Pelajar · Pengumpulan Tugas
          </div>
          <h1 id="portal-title" className="evaliene-checkout-h1">
            Kirim Jawaban &amp; Lihat Umpan Balik
          </h1>
          <p className="evaliene-checkout-sub">
            Tidak perlu membuat akun. Pilih tugas dari pengajar Anda, isi identitas,
            lalu kirim jawaban untuk mendapatkan rincian penilaian berbasis rubrik.
          </p>

          <form className="evaliene-checkout-form" onSubmit={handleSubmit}>
            {assignments.length > 0 && (
              <div className="evaliene-checkout-field">
                <label htmlFor="select-assignment">Pilih Tugas / Kelas</label>
                <select
                  id="select-assignment"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  {assignments.map((a) => (
                    <option key={a.id} value={a.id}>
                      [{a.course_code || "UMUM"}] {a.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <div className="evaliene-checkout-field">
                <label htmlFor="student-nim">NIS / NIM</label>
                <input
                  id="student-nim"
                  type="text"
                  required
                  placeholder="Contoh: 24081"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                />
              </div>
              <div className="evaliene-checkout-field">
                <label htmlFor="student-name">Nama Lengkap</label>
                <input
                  id="student-name"
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="student-answer">Jawaban Tertulis / Kode / Langkah</label>
              <textarea
                id="student-answer"
                rows={7}
                placeholder="Tuliskan jawaban lengkap Anda di sini..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 13px",
                  borderRadius: "10px",
                  border: "1px solid #dedbd2",
                  background: "#fff",
                  fontSize: "13.5px",
                  lineHeight: 1.6,
                }}
              />
            </div>

            <div className="evaliene-checkout-field">
              <label htmlFor="student-file">Atau Unggah Berkas (PDF / DOCX / TXT)</label>
              <label
                htmlFor="student-file"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border: "1px dashed #c8c3b8",
                  background: "#f6f4ee",
                  cursor: "pointer",
                  fontSize: "13px",
                  color: "#55544e",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                  <UploadSimple size={17} />
                  {file ? file.name : "Pilih berkas jawaban (opsional)"}
                </span>
                <span style={{ fontFamily: "var(--mono)", fontSize: "11px" }}>
                  PDF / DOCX
                </span>
              </label>
              <input
                id="student-file"
                type="file"
                accept=".pdf,.docx,.txt,.sql,.py,.js,.ts"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>

            <button
              type="submit"
              className="evaliene-checkout-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Mengirim & Menilai..." : "Kirim Jawaban"}
            </button>
          </form>

          {errorMsg && (
            <div
              className="evaliene-checkout-note"
              style={{
                background: "#f8e8e6",
                color: "#7a271a",
                border: "1px solid rgba(122, 39, 26, 0.2)",
              }}
              role="alert"
            >
              {errorMsg}
            </div>
          )}
        </section>

        <aside className="evaliene-checkout-card" aria-label="Instruksi tugas">
          <div className="evaliene-checkout-eyebrow">Instruksi Tugas Aktif</div>
          <h2 className="evaliene-checkout-h1" style={{ fontSize: "24px" }}>
            {loading
              ? "Memuat tugas..."
              : selectedAssignment?.title || "Siap Menerima Tugas"}
          </h2>

          <div
            style={{
              marginTop: "16px",
              padding: "16px",
              borderRadius: "12px",
              background: "#f6f4ee",
              border: "1px solid #e6e3da",
              fontSize: "13.5px",
              lineHeight: 1.65,
              color: "#33312d",
              whiteSpace: "pre-wrap",
            }}
          >
            {loading
              ? "Mengambil soal dari ruang kerja pengajar..."
              : selectedAssignment?.question ||
                "Belum ada tugas terhubung atau database sedang dalam proses aktivasi. Jawaban Anda tetap dapat diuji coba begitu tugas tersedia."}
          </div>

          <div className="evaliene-checkout-note">
            Nilai dan rincian umpan balik per aspek akan disusun berdasarkan rubrik
            pengajar dan dapat ditinjau ulang oleh pengajar Anda.
          </div>
        </aside>
      </main>
    </div>
  );
}

export default function StudentPortalPage() {
  return (
    <Suspense fallback={null}>
      <StudentPortalClient />
    </Suspense>
  );
}
