import { HeroSection } from "@/components/landing/hero-section";
import { ProblemSection } from "@/components/landing/problem-section";
import { HeroProblemBridge } from "@/components/landing/hero-problem-bridge";
import { StoryShowcaseSection } from "@/components/landing/story-showcase-section";
import { WorkspaceSection } from "@/components/landing/workspace-section";
import { DisciplinesSection } from "@/components/landing/disciplines-section";
import { TransparencySection } from "@/components/landing/transparency-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaSection } from "@/components/landing/final-cta-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export default function EnglishHomePage() {
  return (
    <>
      <HeroProblemBridge>
        <HeroSection copy={LANDING_COPY.en} />
        <ProblemSection copy={LANDING_COPY.en.problem} />
      </HeroProblemBridge>
      <StoryShowcaseSection
        solution={LANDING_COPY.en.solution}
        howItWorks={LANDING_COPY.en.howItWorks}
        intelligence={LANDING_COPY.en.intelligence}
      />
      <WorkspaceSection copy={LANDING_COPY.en.workspace} />
      <DisciplinesSection locale="en" />
      <TransparencySection
        copy={LANDING_COPY.en.transparency}
        students={LANDING_COPY.en.students}
      />
      <PricingSection locale="en" />
      <FaqSection copy={LANDING_COPY.en.faq} />
      <FinalCtaSection
        locale="en"
        finalCta={LANDING_COPY.en.finalCta}
        footer={LANDING_COPY.en.footer}
      />
    </>
  );
}
