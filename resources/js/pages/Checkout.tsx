import { CheckoutClient } from "@/components/checkout/checkout-client";

interface CheckoutProps {
  isSandbox?: boolean;
}

export default function Checkout({ isSandbox = false }: CheckoutProps) {
  return <CheckoutClient initialIsSandbox={isSandbox} />;
}
