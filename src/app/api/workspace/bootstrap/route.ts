import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";

const PLAN_LABELS: Record<string, string> = {
  free: "Paket Rintisan (Gratis)",
  pro: "Paket Pengajar Pro",
  team: "Paket Tim & Prodi",
  institution: "Paket Institusi",
};

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({
        authenticated: false,
        dbReady: true,
        wallet: {
          planId: "free",
          planLabel: PLAN_LABELS.free,
          monthlyQuota: 120,
          monthlyUsed: 0,
          paygCredits: 0,
        },
        assignments: [],
        submissions: [],
      });
    }

    const db = process.env.SUPABASE_SERVICE_ROLE_KEY
      ? createAdminClient()
      : supabase;

    // Ensure profile & free wallet exist
    const fullName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Pengajar";

    const { error: profileErr } = await db.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? "",
        full_name: fullName,
        role: "educator",
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      return NextResponse.json({
        authenticated: true,
        dbReady: false,
        reason: profileErr.message,
        user: { id: user.id, email: user.email, name: fullName },
        wallet: {
          planId: "free",
          planLabel: PLAN_LABELS.free,
          monthlyQuota: 120,
          monthlyUsed: 0,
          paygCredits: 0,
        },
        assignments: [],
        submissions: [],
      });
    }

    await db.from("credit_wallets").upsert(
      {
        user_id: user.id,
        plan_id: "free",
        monthly_quota: 120,
      },
      { onConflict: "user_id", ignoreDuplicates: true }
    );

    // Claim any paid DOKU/Midtrans orders matching user's email
    if (user.email) {
      const { data: paidOrders } = await db
        .from("payment_orders")
        .select("id, plan_id")
        .eq("buyer_email", user.email)
        .eq("status", "paid")
        .is("user_id", null);

      if (paidOrders && paidOrders.length > 0) {
        const { data: currentWallet } = await db
          .from("credit_wallets")
          .select("payg_credits")
          .eq("user_id", user.id)
          .maybeSingle();

        let bonusPayg = currentWallet?.payg_credits ?? 0;

        for (const order of paidOrders) {
          await db
            .from("payment_orders")
            .update({ user_id: user.id, updated_at: new Date().toISOString() })
            .eq("id", order.id);

          if (order.plan_id === "payg") {
            bonusPayg += 250;
            await db.from("credit_wallets").upsert({
              user_id: user.id,
              payg_credits: bonusPayg,
              payg_expires_at: new Date(
                Date.now() + 365 * 24 * 60 * 60 * 1000
              ).toISOString(),
            });
          } else if (order.plan_id === "pro" || order.plan_id === "team") {
            await db.from("credit_wallets").upsert({
              user_id: user.id,
              plan_id: order.plan_id,
              monthly_quota: order.plan_id === "team" ? 2500 : 500,
              monthly_used: 0,
            });
          }
        }
      }
    }

    const { data: walletRow } = await db
      .from("credit_wallets")
      .select("plan_id, monthly_quota, monthly_used, payg_credits")
      .eq("user_id", user.id)
      .maybeSingle();

    const planId = walletRow?.plan_id || "free";

    const { data: assignments } = await db
      .from("assignments")
      .select("id, course_code, title, model, created_at, educator_id")
      .or(`educator_id.eq.${user.id},educator_id.is.null`)
      .order("created_at", { ascending: false });

    const assignmentIds = (assignments ?? []).map((a) => a.id);

    let submissions: any[] = [];
    if (assignmentIds.length > 0) {
      const { data: subs } = await db
        .from("submissions")
        .select(
          "id, assignment_id, nim, student_name, ai_score, final_score, status, created_at"
        )
        .in("assignment_id", assignmentIds)
        .order("created_at", { ascending: false });
      submissions = subs ?? [];
    }

    return NextResponse.json({
      authenticated: true,
      dbReady: true,
      user: { id: user.id, email: user.email, name: fullName },
      wallet: {
        planId,
        planLabel: PLAN_LABELS[planId] || PLAN_LABELS.free,
        monthlyQuota: walletRow?.monthly_quota ?? 120,
        monthlyUsed: walletRow?.monthly_used ?? 0,
        paygCredits: walletRow?.payg_credits ?? 0,
      },
      assignments: assignments ?? [],
      submissions,
    });
  } catch (err) {
    console.error("Workspace bootstrap error:", err);
    return NextResponse.json({
      authenticated: false,
      dbReady: false,
      reason: err instanceof Error ? err.message : "Database belum aktif",
      wallet: {
        planId: "free",
        planLabel: PLAN_LABELS.free,
        monthlyQuota: 120,
        monthlyUsed: 0,
        paygCredits: 0,
      },
      assignments: [],
      submissions: [],
    });
  }
}
