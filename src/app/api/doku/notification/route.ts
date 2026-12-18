import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";

function verifyDokuSignature(params: {
  clientId: string;
  requestId: string;
  timestamp: string;
  requestTarget: string;
  rawBody: string;
  signatureHeader: string;
  secretKey: string;
}): boolean {
  const digest = crypto
    .createHash("sha256")
    .update(params.rawBody, "utf8")
    .digest("base64");

  const componentSignature = [
    `Client-Id:${params.clientId}`,
    `Request-Id:${params.requestId}`,
    `Request-Timestamp:${params.timestamp}`,
    `Request-Target:${params.requestTarget}`,
    `Digest:${digest}`,
  ].join("\n");

  const expected =
    "HMACSHA256=" +
    crypto
      .createHmac("sha256", params.secretKey)
      .update(componentSignature, "utf8")
      .digest("base64");

  return params.signatureHeader === expected;
}

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const secretKey = process.env.DOKU_SECRET_KEY?.trim();

    if (secretKey) {
      const clientId = req.headers.get("client-id") ?? "";
      const requestId = req.headers.get("request-id") ?? "";
      const timestamp = req.headers.get("request-timestamp") ?? "";
      const signature = req.headers.get("signature") ?? "";

      const valid = verifyDokuSignature({
        clientId,
        requestId,
        timestamp,
        requestTarget: "/api/doku/notification",
        rawBody,
        signatureHeader: signature,
        secretKey,
      });

      if (!valid) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
      }
    }

    const payload = JSON.parse(rawBody);
    const invoiceNumber: string | undefined = payload?.order?.invoice_number;
    const txStatus: string = (payload?.transaction?.status ?? "").toUpperCase();

    if (!invoiceNumber) {
      return NextResponse.json({ error: "Missing invoice_number" }, { status: 400 });
    }

    const mappedStatus =
      txStatus === "SUCCESS"
        ? "paid"
        : txStatus === "EXPIRED"
          ? "expired"
          : txStatus === "FAILED"
            ? "failed"
            : "pending";

    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const supabase = createAdminClient();
      const { data: order } = await supabase
        .from("payment_orders")
        .update({
          status: mappedStatus,
          paid_at: mappedStatus === "paid" ? new Date().toISOString() : null,
          raw_webhook: payload,
          updated_at: new Date().toISOString(),
        })
        .eq("invoice_number", invoiceNumber)
        .select("user_id, plan_id")
        .maybeSingle();

      if (mappedStatus === "paid" && order?.user_id) {
        if (order.plan_id === "payg") {
          const { data: wallet } = await supabase
            .from("credit_wallets")
            .select("payg_credits")
            .eq("user_id", order.user_id)
            .maybeSingle();

          await supabase.from("credit_wallets").upsert({
            user_id: order.user_id,
            payg_credits: (wallet?.payg_credits ?? 0) + 250,
            payg_expires_at: new Date(
              Date.now() + 365 * 24 * 60 * 60 * 1000
            ).toISOString(),
            updated_at: new Date().toISOString(),
          });
        } else if (order.plan_id === "pro" || order.plan_id === "team") {
          await supabase.from("credit_wallets").upsert({
            user_id: order.user_id,
            plan_id: order.plan_id,
            monthly_quota: order.plan_id === "team" ? 2500 : 500,
            monthly_used: 0,
            period_resets_at: new Date(
              Date.now() + 30 * 24 * 60 * 60 * 1000
            ).toISOString(),
            updated_at: new Date().toISOString(),
          });
        }
      }
    }

    return NextResponse.json({ received: true, invoiceNumber, status: mappedStatus });
  } catch (err) {
    console.error("DOKU notification webhook error:", err);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}
