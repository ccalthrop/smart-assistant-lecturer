import type { Metadata } from "next";
import { HeroSection } from "@/components/landing/hero-section";
import { LANDING_COPY } from "@/lib/i18n/landing";

export const metadata: Metadata = {
  title: "Evaliene — Asisten Koreksi Esai & Praktikum Berbasis AI",
  description:
    "Nilai otomatis berbasis kunci jawaban dosen dan rubrik parsial 3-poin dengan log penalaran transparan.",
};

export default function Home() {
  return <HeroSection copy={LANDING_COPY.id} />;
}
