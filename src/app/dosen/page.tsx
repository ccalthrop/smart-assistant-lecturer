import type { Metadata } from "next";
import { UnderDevelopmentPage } from "@/components/workspace/under-development-page";

export const metadata: Metadata = {
  title: "Workspace Dosen — Dalam Pengembangan | Evaliene",
  description:
    "Workspace dosen Evaliene sedang dalam tahap pengembangan skema rubrik dan autentikasi.",
};

export default function DosenDashboard() {
  return <UnderDevelopmentPage role="dosen" />;
}
