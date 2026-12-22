import { CheckoutClient } from "@/components/checkout/checkout-client";

interface CheckoutProps {
  isSandbox?: boolean;
  locale?: "id" | "en";
}

export default function Checkout({ isSandbox = false, locale = "id" }: CheckoutProps) {
  return <CheckoutClient initialIsSandbox={isSandbox} locale={locale} />;
}
