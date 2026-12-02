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

export default function HomePage() {
  return (
    <>
      <HeroProblemBridge>
        <HeroSection copy={LANDING_COPY.id} />
        <ProblemSection copy={LANDING_COPY.id.problem} />
      </HeroProblemBridge>
      <SolutionSection copy={LANDING_COPY.id.solution} />
      <HowItWorksSection copy={LANDING_COPY.id.howItWorks} />
      <IntelligenceSection copy={LANDING_COPY.id.intelligence} />
      <WorkspaceSection copy={LANDING_COPY.id.workspace} />
      <TransparencySection copy={LANDING_COPY.id.transparency} />
      <StudentsSection copy={LANDING_COPY.id.students} />
      <FaqSection copy={LANDING_COPY.id.faq} />
      <FinalCtaSection
        locale="id"
        finalCta={LANDING_COPY.id.finalCta}
        footer={LANDING_COPY.id.footer}
      />
    </>
  );
}
