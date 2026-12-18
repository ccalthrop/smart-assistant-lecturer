import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

interface CreateAssignmentBody {
  courseCode: string;
  title: string;
  model: string;
  question: string;
  referenceContext: string;
  rubrics: { name: string; weight: number; description: string }[];
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Silakan masuk atau daftar akun gratis terlebih dahulu." },
        { status: 401 }
      );
    }

    const body = (await req.json()) as CreateAssignmentBody;
    if (!body.title?.trim() || !body.question?.trim() || !body.rubrics?.length) {
      return NextResponse.json(
        { error: "Judul, soal tugas, dan minimal satu aspek rubrik wajib diisi." },
        { status: 400 }
      );
    }

    const totalWeight = body.rubrics.reduce((acc, r) => acc + Number(r.weight), 0);
    if (Math.round(totalWeight) !== 100) {
      return NextResponse.json(
        { error: `Total bobot rubrik harus 100% (saat ini ${totalWeight}%).` },
        { status: 400 }
      );
    }

    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    // Enforce Free tier 3-active-assignments limit
    const { data: wallet } = await db
      .from("credit_wallets")
      .select("plan_id")
      .eq("user_id", user.id)
      .maybeSingle();

    const planId = wallet?.plan_id || "free";
    if (planId === "free") {
      const { count } = await db
        .from("assignments")
        .select("id", { count: "exact", head: true })
        .eq("educator_id", user.id);

      if ((count ?? 0) >= 3) {
        return NextResponse.json(
          {
            error:
              "Batas Paket Rintisan (maksimal 3 tugas aktif) tercapai. Upgrade ke Paket Pengajar untuk kelas tanpa batas.",
            upgradeRequired: true,
          },
          { status: 403 }
        );
      }
    }

    const { data: assignment, error: assignErr } = await db
      .from("assignments")
      .insert({
        educator_id: user.id,
        course_code: body.courseCode?.trim() || "UMUM",
        title: body.title.trim(),
        model: body.model,
        llm_model: body.model,
        question: body.question,
        soal_esai: body.question,
        reference_context: body.referenceContext,
        context_grounding: body.referenceContext,
      })
      .select("id")
      .single();

    if (assignErr || !assignment) {
      return NextResponse.json(
        { error: assignErr?.message || "Gagal menyimpan tugas ke database." },
        { status: 500 }
      );
    }

    const rubricRows = body.rubrics.map((r) => ({
      assignment_id: assignment.id,
      aspect_name: r.name.trim(),
      aspect: r.name.trim(),
      weight: Number(r.weight),
      description: r.description.trim(),
    }));

    const { error: rubricErr } = await db.from("rubrics").insert(rubricRows);
    if (rubricErr) {
      return NextResponse.json({ error: rubricErr.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: assignment.id });
  } catch (err) {
    console.error("Create assignment error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat membuat tugas." },
      { status: 500 }
    );
  }
}
