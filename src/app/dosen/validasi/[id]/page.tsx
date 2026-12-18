"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowCounterClockwise, Check } from "@phosphor-icons/react";
import { createClient } from "@/utils/supabase/client";
import {
  WorkspaceShell,
  type WalletSummary,
} from "@/components/workspace/app-shell";

interface PageProps {
  params: Promise<{ id: string }>;
}

interface AspectScoreItem {
  id: string | null;
  aspect_name: string;
  max_weight: number;
  description: string;
  score: number;
  ai_score: number;
  feedback_text: string;
}

export default function ValidasiPage({ params }: PageProps) {
  const { id: submissionId } = use(params);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const [submission, setSubmission] = useState<any>(null);
  const [assignment, setAssignment] = useState<any>(null);
  const [aspectScores, setAspectScores] = useState<AspectScoreItem[]>([]);
  const [overrideReason, setOverrideReason] = useState("");
  const [isOverridden, setIsOverridden] = useState(false);

  useEffect(() => {
    document.title = "Validasi & Audit Nilai | Evaliene";
    let active = true;

    async function load() {
      try {
        fetch("/api/workspace/bootstrap", { cache: "no-store" })
          .then((r) => r.json())
          .then((meta) => {
            if (!active) return;
            setAuthenticated(Boolean(meta.authenticated));
            if (meta.wallet) setWallet(meta.wallet);
            if (meta.user) {
              setEducatorName(meta.user.name || "");
              setEducatorEmail(meta.user.email || "");
            }
          })
          .catch(() => {});

        const supabase = createClient();
        const { data: sub, error: subErr } = await supabase
          .from("submissions")
          .select("*")
          .eq("id", submissionId)
          .single();

        if (subErr || !sub) {
          throw new Error("Lembar submisi tidak ditemukan.");
        }
        if (!active) return;

        setSubmission(sub);
        setIsOverridden(sub.status === "Overridden");

        const [{ data: assign }, { data: rubricsDef }, { data: scores }] =
          await Promise.all([
            supabase.from("assignments").select("*").eq("id", sub.assignment_id).single(),
            supabase.from("rubrics").select("*").eq("assignment_id", sub.assignment_id),
            supabase.from("rubric_scores").select("*").eq("submission_id", submissionId),
          ]);

        if (!active) return;
        setAssignment(assign);

        const merged = (rubricsDef || []).map((rd) => {
          const row = (scores || []).find((s) => s.aspect_name === rd.aspect_name);
          const maxWeight = Number(rd.weight);
          let scoreVal = row ? Number(row.score) : 0;
          if (scoreVal > maxWeight && maxWeight > 0) {
            scoreVal = Number(((scoreVal * maxWeight) / 100).toFixed(2));
          }
          return {
            id: row?.id ?? null,
            aspect_name: rd.aspect_name,
            max_weight: maxWeight,
            description: rd.description || "",
            score: scoreVal,
            ai_score: scoreVal,
            feedback_text: row?.feedback_text || "",
          };
        });

        setAspectScores(merged);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : "Gagal memuat lembar validasi."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [submissionId]);

  const aiTotal = aspectScores.reduce((acc, a) => acc + a.ai_score, 0);
  const finalTotal = aspectScores.reduce((acc, a) => acc + a.score, 0);

  const handleSave = async () => {
    try {
      setSaving(true);
      setErrorMsg(null);
      const res = await fetch(`/api/submissions/${submissionId}/override`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          aspects: aspectScores.map((a) => ({
            id: a.id,
            aspect_name: a.aspect_name,
            score: a.score,
          })),
          finalScore: Number(finalTotal.toFixed(1)),
          isOverridden,
          reason: overrideReason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan validasi.");
        return;
      }

      router.push("/dosen");
      router.refresh();
    } catch {
      setErrorMsg("Gagal terhubung ke server.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <WorkspaceShell
      breadcrumb={`Validasi · ${submission?.student_name || submissionId.slice(0, 8)}`}
      educatorName={educatorName}
      educatorEmail={educatorEmail}
      authenticated={authenticated}
      wallet={wallet}
      rightActions={
        <>
          <Link
            href={`/mahasiswa/hasil/${submissionId}`}
            target="_blank"
            className="evaliene-app-btn"
          >
            Pratinjau Pelajar ↗
          </Link>
          <Link href="/dosen" className="evaliene-app-btn">
            ← Kembali
          </Link>
        </>
      }
    >
      {loading ? (
        <div className="evaliene-ws-panel">Memuat lembar validasi...</div>
      ) : !submission ? (
        <div className="evaliene-ws-panel">{errorMsg || "Data tidak ditemukan."}</div>
      ) : (
        <>
          <div className="evaliene-ws-header">
            <div>
              <div className="evaliene-ws-kicker">
                AUDIT &amp; OVERRIDE · #{submission.nim}
              </div>
              <h1 className="evaliene-ws-title">{submission.student_name}</h1>
              <p className="evaliene-ws-sub">
                {assignment?.title || "Tugas Kelas"} · Skor AI awal:{" "}
                <strong>{aiTotal.toFixed(1)}</strong> → Nilai Final:{" "}
                <strong>{finalTotal.toFixed(1)}</strong>
              </p>
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                type="button"
                className="evaliene-app-btn"
                onClick={() => {
                  setAspectScores((prev) =>
                    prev.map((a) => ({ ...a, score: a.ai_score }))
                  );
                  setIsOverridden(false);
                }}
              >
                <ArrowCounterClockwise size={15} /> Reset ke AI
              </button>
              <button
                type="button"
                disabled={saving}
                className="evaliene-app-btn primary"
                onClick={handleSave}
              >
                <Check size={15} />{" "}
                {saving
                  ? "Menyimpan..."
                  : isOverridden
                    ? "Simpan Override"
                    : "Setujui Nilai"}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              className="evaliene-ws-banner"
              style={{ background: "#f8e8e6", borderColor: "#e4b7b2", color: "#7a271a" }}
            >
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="evaliene-ws-grid">
            {/* Left: Answer + Reasoning Log */}
            <section className="evaliene-ws-panel">
              <div className="evaliene-ws-panel-head">
                <h2>Jawaban Pelajar &amp; Log AI</h2>
              </div>

              <div
                style={{
                  marginTop: "14px",
                  padding: "14px",
                  borderRadius: "10px",
                  background: "#f6f4ee",
                  border: "1px solid #e6e3da",
                  whiteSpace: "pre-wrap",
                  fontSize: "13px",
                  lineHeight: 1.65,
                }}
              >
                {submission.raw_answer_text || "(Tidak ada teks jawaban)"}
              </div>

              <div style={{ marginTop: "18px" }}>
                <div className="evaliene-ws-kicker">LOG PENALARAN AI</div>
                <div
                  style={{
                    padding: "14px",
                    borderRadius: "10px",
                    background: "#faf9f5",
                    border: "1px solid #efede9",
                    fontSize: "12.5px",
                    lineHeight: 1.65,
                    color: "#4d4b45",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {typeof submission.cot_log === "string"
                    ? submission.cot_log
                    : JSON.stringify(submission.cot_log, null, 2) ||
                      "Belum ada log penalaran."}
                </div>
              </div>
            </section>

            {/* Right: Rubric Aspect Adjustments */}
            <section className="evaliene-ws-panel">
              <div className="evaliene-ws-panel-head">
                <h2>Rincian Per Aspek Rubrik</h2>
                <span className="evaliene-ws-badge">
                  Total {finalTotal.toFixed(1)} / 100
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "14px", marginTop: "14px" }}>
                {aspectScores.map((aspect, idx) => (
                  <div
                    key={aspect.aspect_name}
                    style={{
                      padding: "14px",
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
                      <b style={{ fontSize: "13.5px" }}>{aspect.aspect_name}</b>
                      <span style={{ fontFamily: "var(--mono)", fontSize: "12.5px", fontWeight: 600 }}>
                        {aspect.score.toFixed(1)} / {aspect.max_weight}
                      </span>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={aspect.max_weight}
                      step={0.5}
                      value={aspect.score}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setAspectScores((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, score: val } : item
                          )
                        );
                        setIsOverridden(true);
                      }}
                      style={{ width: "100%", marginTop: "10px", accentColor: "#55594a" }}
                    />

                    {aspect.feedback_text && (
                      <p style={{ margin: "8px 0 0", fontSize: "12px", color: "#5f5c54", lineHeight: 1.55 }}>
                        {aspect.feedback_text}
                      </p>
                    )}
                  </div>
                ))}

                <div style={{ marginTop: "4px" }}>
                  <label
                    htmlFor="override-note"
                    style={{ display: "block", fontSize: "12px", fontWeight: 600, marginBottom: "6px" }}
                  >
                    Catatan Validasi / Audit (Opsional)
                  </label>
                  <input
                    id="override-note"
                    type="text"
                    placeholder="Misal: Logika langkah kedua tepat, toleransi notasi minor"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "9px",
                      border: "1px solid #dedbd2",
                      fontSize: "13px",
                      background: "#fff",
                    }}
                  />
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </WorkspaceShell>
  );
}
