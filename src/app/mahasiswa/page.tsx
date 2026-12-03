import type { Metadata } from "next";
import { UnderDevelopmentPage } from "@/components/workspace/under-development-page";

export const metadata: Metadata = {
  title: "Portal Mahasiswa — Dalam Pengembangan | Evaliene",
  description:
    "Portal umpan balik mahasiswa Evaliene sedang dalam tahap pengembangan.",
};

export default function StudentPortal() {
  return <UnderDevelopmentPage role="mahasiswa" />;
}
