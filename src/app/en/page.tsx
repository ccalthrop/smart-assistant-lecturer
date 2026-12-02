import { FlooLandingScroll } from "@/components/ui/floo-landing-scroll";
import { ProblemSection } from "@/components/landing/problem-section";
import { StoryShowcaseSection } from "@/components/landing/story-showcase-section";
import { TransparencySection } from "@/components/landing/transparency-section";
import { StudentsSection } from "@/components/landing/students-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaSection } from "@/components/landing/final-cta-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export default function EnglishHomePage() {
  return (
    <>
      <FlooLandingScroll locale="en" />
      <ProblemSection copy={LANDING_COPY.en.problem} />
      <StoryShowcaseSection
        solution={LANDING_COPY.en.solution}
        howItWorks={LANDING_COPY.en.howItWorks}
        intelligence={LANDING_COPY.en.intelligence}
      />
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
