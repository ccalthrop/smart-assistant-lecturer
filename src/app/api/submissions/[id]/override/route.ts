import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

interface OverrideBody {
  aspects: { id: string | null; aspect_name: string; score: number }[];
  finalScore: number;
  isOverridden: boolean;
  reason?: string;
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: submissionId } = await context.params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Sesi pengajar diperlukan untuk menyimpan validasi." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as OverrideBody;
    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    const { data: existingSub } = await db
      .from("submissions")
      .select("id, ai_score, final_score")
      .eq("id", submissionId)
      .maybeSingle();

    if (!existingSub) {
      return NextResponse.json(
        { error: "Submisi tidak ditemukan." },
        { status: 404 }
      );
    }

    for (const aspect of body.aspects) {
      if (aspect.id) {
        await db
          .from("rubric_scores")
          .update({ score: aspect.score })
          .eq("id", aspect.id);
      }
    }

    const nextStatus = body.isOverridden ? "Overridden" : "Approved";

    const { error: subErr } = await db
      .from("submissions")
      .update({
        final_score: body.finalScore,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", submissionId);

    if (subErr) {
      return NextResponse.json({ error: subErr.message }, { status: 500 });
    }

    await db.from("audit_logs").insert({
      submission_id: submissionId,
      actor_id: user.id,
      actor_name:
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Pengajar",
      action: body.isOverridden ? "MANUAL_OVERRIDE" : "APPROVED_AS_IS",
      previous_score: existingSub.final_score ?? existingSub.ai_score,
      new_score: body.finalScore,
      reason:
        body.reason?.trim() ||
        (body.isOverridden
          ? "Penyesuaian manual oleh pengajar"
          : "Disetujui sesuai rekomendasi AI"),
    });

    return NextResponse.json({ success: true, status: nextStatus });
  } catch (err) {
    console.error("Override error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan validasi nilai." },
      { status: 500 }
    );
  }
}
