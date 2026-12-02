import { HeroSection } from "@/components/landing/hero-section";
import { ProblemSection } from "@/components/landing/problem-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export default function EnglishHomePage() {
  return (
    <>
      <HeroSection copy={LANDING_COPY.en} />
      <ProblemSection copy={LANDING_COPY.en.problem} />
    </>
  );
}
