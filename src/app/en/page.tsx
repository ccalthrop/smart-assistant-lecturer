import { HeroSection } from "@/components/landing/hero-section";
import { ProblemSection } from "@/components/landing/problem-section";
import { HeroProblemBridge } from "@/components/landing/hero-problem-bridge";
import { SolutionSection } from "@/components/landing/solution-section";
import { HowItWorksSection } from "@/components/landing/how-it-works-section";
import { IntelligenceSection } from "@/components/landing/intelligence-section";
import { WorkspaceSection } from "@/components/landing/workspace-section";
import { TransparencySection } from "@/components/landing/transparency-section";
import { StudentsSection } from "@/components/landing/students-section";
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
      <SolutionSection copy={LANDING_COPY.en.solution} />
      <HowItWorksSection copy={LANDING_COPY.en.howItWorks} />
      <IntelligenceSection copy={LANDING_COPY.en.intelligence} />
      <WorkspaceSection copy={LANDING_COPY.en.workspace} />
      <TransparencySection copy={LANDING_COPY.en.transparency} />
      <StudentsSection copy={LANDING_COPY.en.students} />
      <FaqSection copy={LANDING_COPY.en.faq} />
      <FinalCtaSection
        locale="en"
        finalCta={LANDING_COPY.en.finalCta}
        footer={LANDING_COPY.en.footer}
      />
    </>
  );
}
