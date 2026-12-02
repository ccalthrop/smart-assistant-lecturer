import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export const metadata: Metadata = {
  title: "Evaliene — AI Essay & Code Grading Assistant",
  description:
    "Automated grading grounded in your answer key and 3-point partial rubrics with transparent reasoning logs.",
};

export default function EnglishHome() {
  return <HeroSection copy={LANDING_COPY.en} />;
}
