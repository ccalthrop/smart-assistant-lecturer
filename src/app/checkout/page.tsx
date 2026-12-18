import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const metadata: Metadata = {
  title: "Pemesanan Paket (IDR) | Evaliene",
  description:
    "Pesan paket langganan atau kredit evaluasi Evaliene dalam mata uang Rupiah (IDR).",
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutClient />
    </Suspense>
  );
}
