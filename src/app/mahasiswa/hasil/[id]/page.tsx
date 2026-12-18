"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import "@/components/checkout/checkout.css";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface RubricView {
  name: string;
  score: number;
  max: number;
  feedback: string;
}

export default function StudentResultPage({ params }: PageProps) {
  const { id: submissionId } = use(params);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [rubrics, setRubrics] = useState<RubricView[]>([]);

  useEffect(() => {
    document.title = "Hasil Evaluasi Pelajar | Evaliene";
    let active = true;

    async function loadAndGrade() {
      try {
        const supabase = createClient();
        let { data: sub, error: subErr } = await supabase
          .from("submissions")
          .select(
            "id, assignment_id, nim, student_name, ai_score, final_score, status, cot_log"
          )
          .eq("id", submissionId)
          .single();

        if (subErr || !sub) {
          throw new Error("Hasil evaluasi tidak ditemukan.");
        }

        if (sub.ai_score === null) {
          const res = await fetch("/api/grade", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ submissionId }),
          });
          if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || "Gagal memproses evaluasi.");
          }

          const { data: updated } = await supabase
            .from("submissions")
            .select(
              "id, assignment_id, nim, student_name, ai_score, final_score, status, cot_log"
            )
            .eq("id", submissionId)
            .single();
          if (updated) sub = updated;
        }

        const [{ data: rubScores }, { data: rubDefs }] = await Promise.all([
          supabase
            .from("rubric_scores")
            .select("aspect_name, score, feedback_text")
            .eq("submission_id", submissionId),
          supabase
            .from("rubrics")
            .select("aspect_name, weight")
            .eq("assignment_id", sub.assignment_id),
        ]);

        const merged: RubricView[] = (rubScores || []).map((rs) => {
          const def = (rubDefs || []).find((d) => d.aspect_name === rs.aspect_name);
          const max = def ? Number(def.weight) : 100;
          let val = Number(rs.score);
          if (val > max && max > 0) val = Number(((val * max) / 100).toFixed(2));
          return {
            name: rs.aspect_name,
            score: val,
            max,
            feedback: rs.feedback_text || "",
          };
        });

        if (active) {
          setSubmission(sub);
          setRubrics(merged);
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat hasil evaluasi."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAndGrade();
    return () => {
      active = false;
    };
  }, [submissionId]);

  const finalScore = submission?.final_score ?? submission?.ai_score ?? 0;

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

        <Link href="/mahasiswa" className="evaliene-checkout-back">
          ← Kirim Jawaban Lain
        </Link>
      </header>

      <main className="evaliene-legal-main">
        {loading ? (
          <div className="evaliene-legal-article">
            <div className="evaliene-checkout-eyebrow">Sedang Menilai</div>
            <h1 className="evaliene-checkout-h1">Mengevaluasi Jawaban Sesuai Rubrik...</h1>
            <p className="evaliene-checkout-sub">
              Mohon tunggu beberapa detik sementara Evaliene menyusun rincian skor dan catatan perbaikan Anda.
            </p>
          </div>
        ) : errorMsg || !submission ? (
          <div className="evaliene-legal-article">
            <div className="evaliene-checkout-eyebrow">Pemberitahuan</div>
            <h1 className="evaliene-checkout-h1">Hasil Belum Tersedia</h1>
            <p className="evaliene-checkout-sub">{errorMsg || "Data tidak ditemukan."}</p>
          </div>
        ) : (
          <article className="evaliene-legal-article">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "16px",
                paddingBottom: "20px",
                borderBottom: "1px solid #efede9",
              }}
            >
              <div>
                <div className="evaliene-checkout-eyebrow">
                  LAPORAN HASIL EVALUASI · #{submission.nim}
                </div>
                <h1 className="evaliene-checkout-h1">{submission.student_name}</h1>
                <p className="evaliene-checkout-sub">
                  Status:{" "}
                  <strong>
                    {submission.status === "Overridden"
                      ? "Disetujui dengan Penyesuaian Pengajar"
                      : submission.status === "Approved"
                        ? "Terverifikasi Pengajar"
                        : "Draf Evaluasi Awal"}
                  </strong>
                </p>
              </div>

              <div style={{ textAlign: "right" }}>
                <div className="evaliene-checkout-eyebrow">Nilai Akhir</div>
                <div
                  style={{
                    fontFamily: "var(--serif)",
                    fontSize: "48px",
                    lineHeight: 1,
                    color: "#171715",
                    marginTop: "4px",
                  }}
                >
                  {Number(finalScore).toFixed(1)}
                </div>
              </div>
            </div>

            <div style={{ marginTop: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {rubrics.map((r) => (
                <div
                  key={r.name}
                  style={{
                    padding: "16px",
                    borderRadius: "12px",
                    background: "#f6f4ee",
                    border: "1px solid #e6e3da",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <strong style={{ fontSize: "14px" }}>{r.name}</strong>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "999px",
                        background: r.score >= r.max * 0.85 ? "#e2e3d9" : "#efe3d8",
                        color: r.score >= r.max * 0.85 ? "#55594a" : "#8a5b3e",
                      }}
                    >
                      {r.score.toFixed(1)} / {r.max}
                    </span>
                  </div>
                  {r.feedback && (
                    <p style={{ margin: "8px 0 0", fontSize: "13px", lineHeight: 1.6, color: "#4d4b45" }}>
                      {r.feedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
