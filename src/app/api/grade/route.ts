import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { composeGradingPrompt } from "@/lib/grading/prompt-composer";
import { getLLMProvider } from "@/lib/grading/providers";
import { parseLLMResponse } from "@/lib/grading/response-parser";
import { computeWeightedTotal, reconcileRubricScores } from "@/lib/grading/policy";

export async function POST(req: NextRequest) {
  try {
    const { submissionId } = await req.json();

    if (!submissionId) {
      return NextResponse.json(
        { error: "Parameter submissionId harus disertakan." },
        { status: 400 }
      );
    }

    const supabase = createAdminClient();

    // 1. Fetch the submission details
    const { data: submission, error: subError } = await supabase
      .from("submissions")
      .select("id, assignment_id, raw_answer_text, nim, student_name")
      .eq("id", submissionId)
      .single();

    if (subError || !submission) {
      console.error("Fetch submission error:", subError);
      return NextResponse.json(
        { error: "Jawaban mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    // 2. Fetch the assignment details
    const { data: assignment, error: assignmentError } = await supabase
      .from("assignments")
      .select("id, educator_id, title, question, reference_context, model")
      .eq("id", submission.assignment_id)
      .single();

    if (assignmentError || !assignment) {
      console.error("Fetch assignment error:", assignmentError);
      return NextResponse.json(
        { error: "Tugas praktikum tidak ditemukan." },
        { status: 404 }
      );
    }

    // 2b. Check educator quota / credit wallet before grading
    let walletSnapshot: {
      monthly_quota: number;
      monthly_used: number;
      payg_credits: number;
      usePayg: boolean;
    } | null = null;

    if (assignment.educator_id) {
      const { data: wallet } = await supabase
        .from("credit_wallets")
        .select("monthly_quota, monthly_used, payg_credits")
        .eq("user_id", assignment.educator_id)
        .maybeSingle();

      if (wallet) {
        if (wallet.monthly_used < wallet.monthly_quota) {
          walletSnapshot = { ...wallet, usePayg: false };
        } else if (wallet.payg_credits > 0) {
          walletSnapshot = { ...wallet, usePayg: true };
        } else {
          return NextResponse.json(
            {
              error:
                "Kuota evaluasi pengajar telah habis. Pengajar dapat melakukan top-up kredit atau upgrade paket di Evaliene.",
            },
            { status: 402 }
          );
        }
      }
    }

    // 3. Load rubric aspects
    const { data: rubrics, error: rubricError } = await supabase
      .from("rubrics")
      .select("aspect_name, weight, description")
      .eq("assignment_id", assignment.id);

    if (rubricError || !rubrics || rubrics.length === 0) {
      return NextResponse.json(
        { error: "Kriteria penilaian rubrik tugas belum terkonfigurasi." },
        { status: 500 }
      );
    }

    const rubricDefinitions = rubrics.map(r => ({
      aspect: r.aspect_name,
      weight: r.weight,
      description: r.description
    }));

    // 4. Menyusun Prompt Template CoT & Memanggil Inferensi Groq API Cloud
    const prompt = composeGradingPrompt({
      assignmentTitle: assignment.title,
      assignmentInstructions: null,
      soalEsai: assignment.question,
      contextGrounding: assignment.reference_context,
      studentAnswer: submission.raw_answer_text || "",
      rubrics: rubricDefinitions
    });

    const provider = getLLMProvider({
      provider: "groq",
      model: assignment.model
    });

    let providerRawOutput = "";
    try {
      // Mengirimkan prompt ke model AI (GPT-OSS 120B via Groq)
      providerRawOutput = await provider.gradeEssay({ prompt });
    } catch (err: any) {
      console.error("LLM Provider error:", err);
      return NextResponse.json(
        { error: `Gagal memanggil API model AI (Groq): ${err.message}` },
        { status: 502 }
      );
    }

    // 5. Menerima & Memilah Keluaran Structured JSON dari AI
    let parsedResult;
    try {
      // Memilah string JSON keluaran AI menggunakan parseLLMResponse()
      parsedResult = parseLLMResponse(providerRawOutput);
    } catch (err: any) {
      console.error("LLM Parser error:", err);
      return NextResponse.json(
        { error: `Format respon dari AI tidak valid: ${err.message}` },
        { status: 502 }
      );
    }

    // Rekonsiliasi skor rubrik parsial (0, 50, 100) dan menghitung total nilai terbobot
    const normalizedRubric = reconcileRubricScores(
      rubricDefinitions,
      parsedResult.rubric,
      parsedResult.holistic.score
    );

    const calculatedTotalScore = computeWeightedTotal(normalizedRubric);

    // 6. Menyimpan Hasil Nilai & Log Reasoning CoT ke Tabel Submissions di Supabase
    const { error: updateError } = await supabase
      .from("submissions")
      .update({
        ai_score: calculatedTotalScore,
        final_score: calculatedTotalScore,
        cot_log: parsedResult.global_reasoning // Simpan narasi penalaran CoT AI
      })
      .eq("id", submission.id);

    if (updateError) {
      console.error("Database update error:", updateError);
      return NextResponse.json(
        { error: `Gagal memperbarui hasil penilaian: ${updateError.message}` },
        { status: 500 }
      );
    }

    // 7. Menyimpan Rincian Skor per Aspek Rubrik ke Tabel rubric_scores di Supabase
    await supabase.from("rubric_scores").delete().eq("submission_id", submission.id);

    const aspectScores = normalizedRubric.map(ar => ({
      submission_id: submission.id,
      aspect_name: ar.aspect,
      score: Number(((ar.score * ar.weight) / 100).toFixed(2)),
      feedback_text: ar.feedback
    }));

    const { error: scoreInsertError } = await supabase
      .from("rubric_scores")
      .insert(aspectScores);

    if (scoreInsertError) {
      console.error("Aspect scores insert error:", scoreInsertError);
    }

    // 8. Deduct 1 quota / PAYG credit on successful grading
    if (assignment.educator_id && walletSnapshot) {
      await supabase
        .from("credit_wallets")
        .update(
          walletSnapshot.usePayg
            ? {
                payg_credits: Math.max(0, walletSnapshot.payg_credits - 1),
                updated_at: new Date().toISOString(),
              }
            : {
                monthly_used: walletSnapshot.monthly_used + 1,
                updated_at: new Date().toISOString(),
              }
        )
        .eq("user_id", assignment.educator_id);
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Grade route error:", err);
    return NextResponse.json(
      { error: `Terjadi kesalahan internal server: ${err.message}` },
      { status: 500 }
    );
  }
}
