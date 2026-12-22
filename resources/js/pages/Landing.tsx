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
import { LANDING_COPY, type Locale } from "@/lib/i18n/landing";

interface LandingProps {
  locale?: Locale;
}

export default function Landing({ locale = "id" }: LandingProps) {
  const copy = locale === "en" ? LANDING_COPY.en : LANDING_COPY.id;

  return (
    <>
      <HeroProblemBridge>
        <HeroSection copy={copy} />
        <ProblemSection copy={copy.problem} />
      </HeroProblemBridge>
      <StoryShowcaseSection
        solution={copy.solution}
        howItWorks={copy.howItWorks}
        intelligence={copy.intelligence}
      />
      <WorkspaceSection copy={copy.workspace} />
      <DisciplinesSection locale={locale} />
      <TransparencySection
        copy={copy.transparency}
        students={copy.students}
      />
      <PricingSection locale={locale} />
      <FaqSection copy={copy.faq} />
      <FinalCtaSection
        locale={locale}
        finalCta={copy.finalCta}
        footer={copy.footer}
      />
    </>
  );
}
