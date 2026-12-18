import crypto from "crypto";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/utils/supabase/admin";

interface DokuCheckoutRequest {
  planId: "pro" | "team" | "payg";
  planName: string;
  amount: number;
  name: string;
  email: string;
  institution?: string;
}

function sanitizeDokuText(value: string, fallback = "Evaliene"): string {
  const cleaned = value
    .replace(/&/g, "dan")
    .replace(/[^a-zA-Z0-9 .\-/+,=_:'@%()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned || fallback;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as DokuCheckoutRequest;

    if (!body.amount || body.amount <= 0 || !body.name || !body.email) {
      return NextResponse.json(
        { error: "Data pemesanan tidak lengkap." },
        { status: 400 }
      );
    }

    const clientId = process.env.DOKU_CLIENT_ID?.trim();
    const secretKey = process.env.DOKU_SECRET_KEY?.trim();
    const isSandbox = process.env.DOKU_ENV === "sandbox";

    const invoiceNumber = `EVL-${Date.now()}`;

    if (!clientId || !secretKey) {
      return NextResponse.json({
        configured: false,
        invoiceNumber,
        isSandbox,
      });
    }

    const requestTarget = "/checkout/v1/payment";
    const baseUrl = isSandbox
      ? "https://api-sandbox.doku.com"
      : "https://api.doku.com";

    const origin =
      req.headers.get("origin") || "https://evaliene.kromiatech.com";

    const payload = {
      order: {
        amount: Math.round(body.amount),
        invoice_number: invoiceNumber,
        currency: "IDR",
        callback_url: `${origin}/checkout?status=success&invoice=${invoiceNumber}`,
        callback_url_cancel: `${origin}/checkout?status=cancelled&invoice=${invoiceNumber}`,
        line_items: [
          {
            name: sanitizeDokuText(`Evaliene - ${body.planName}`, "Evaliene Plan").slice(0, 64),
            price: Math.round(body.amount),
            quantity: 1,
          },
        ],
      },
      payment: {
        payment_due_date: 60,
      },
      customer: {
        id: body.email.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 32) || "customer",
        name: sanitizeDokuText(body.name, "Customer").slice(0, 50),
        email: body.email.trim(),
      },
    };

    const rawBody = JSON.stringify(payload);
    const requestId = crypto.randomUUID();
    const timestamp = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
    const digest = crypto
      .createHash("sha256")
      .update(rawBody, "utf8")
      .digest("base64");

    const componentSignature = [
      `Client-Id:${clientId}`,
      `Request-Id:${requestId}`,
      `Request-Timestamp:${timestamp}`,
      `Request-Target:${requestTarget}`,
      `Digest:${digest}`,
    ].join("\n");

    const hmac = crypto
      .createHmac("sha256", secretKey)
      .update(componentSignature, "utf8")
      .digest("base64");

    const dokuRes = await fetch(`${baseUrl}${requestTarget}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Client-Id": clientId,
        "Request-Id": requestId,
        "Request-Timestamp": timestamp,
        Signature: `HMACSHA256=${hmac}`,
      },
      body: rawBody,
    });

    const data = await dokuRes.json();

    if (!dokuRes.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            data?.message?.[0] ||
            "Gagal membuat sesi pembayaran DOKU.",
          details: data,
        },
        { status: dokuRes.status }
      );
    }

    const paymentUrl: string | undefined = data?.response?.payment?.url;
    if (!paymentUrl) {
      return NextResponse.json(
        { error: "URL pembayaran DOKU tidak ditemukan pada respons." },
        { status: 502 }
      );
    }

    if (
      process.env.SUPABASE_SERVICE_ROLE_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_URL
    ) {
      const supabase = createAdminClient();
      await supabase.from("payment_orders").insert({
        invoice_number: invoiceNumber,
        buyer_name: body.name,
        buyer_email: body.email,
        institution: body.institution ?? null,
        plan_id: body.planId,
        billing_cycle: body.planId === "payg" ? "one_time" : "monthly",
        amount_idr: Math.round(body.amount),
        provider: "doku",
        payment_url: paymentUrl,
        status: "pending",
      });
    }

    return NextResponse.json({
      configured: true,
      invoiceNumber,
      paymentUrl,
      isSandbox,
    });
  } catch (err) {
    console.error("DOKU checkout error:", err);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menghubungi gateway pembayaran." },
      { status: 500 }
    );
  }
}
