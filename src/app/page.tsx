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

export default function HomePage() {
  return (
    <>
      <HeroProblemBridge>
        <HeroSection copy={LANDING_COPY.id} />
        <ProblemSection copy={LANDING_COPY.id.problem} />
      </HeroProblemBridge>
      <StoryShowcaseSection
        solution={LANDING_COPY.id.solution}
        howItWorks={LANDING_COPY.id.howItWorks}
        intelligence={LANDING_COPY.id.intelligence}
      />
      <WorkspaceSection copy={LANDING_COPY.id.workspace} />
      <DisciplinesSection locale="id" />
      <TransparencySection
        copy={LANDING_COPY.id.transparency}
        students={LANDING_COPY.id.students}
      />
      <PricingSection locale="id" />
      <FaqSection copy={LANDING_COPY.id.faq} />
      <FinalCtaSection
        locale="id"
        finalCta={LANDING_COPY.id.finalCta}
        footer={LANDING_COPY.id.footer}
      />
    </>
  );
}
