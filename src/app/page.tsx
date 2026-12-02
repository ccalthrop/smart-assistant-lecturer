import { FlooLandingScroll } from "@/components/ui/floo-landing-scroll";
import { ProblemSection } from "@/components/landing/problem-section";
import { StoryShowcaseSection } from "@/components/landing/story-showcase-section";
import { TransparencySection } from "@/components/landing/transparency-section";
import { StudentsSection } from "@/components/landing/students-section";
import { FaqSection } from "@/components/landing/faq-section";
import { FinalCtaSection } from "@/components/landing/final-cta-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export default function HomePage() {
  return (
    <>
      <FlooLandingScroll locale="id" />
      <ProblemSection copy={LANDING_COPY.id.problem} />
      <StoryShowcaseSection
        solution={LANDING_COPY.id.solution}
        howItWorks={LANDING_COPY.id.howItWorks}
        intelligence={LANDING_COPY.id.intelligence}
      />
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
