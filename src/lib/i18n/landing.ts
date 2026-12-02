export type Locale = "id" | "en";

export interface LandingHeroCopy {
  locale: Locale;
  nav: {
    brand: string;
    studentPortal: string;
    startCta: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtext: string;
    primaryCta: string;
    secondaryCta: string;
  };
  specimen: {
    headerTitle: string;
    modeEvaliene: string;
    modeBinary: string;
    studentLabel: string;
    answerLabel: string;
    aspectLabel: string;
    cotLabel: string;
    finalScoreLabel: string;
    lecturerTruthLabel: string;
    evaliene: {
      aspectBadge: string;
      aspectScore: string;
      finalScore: string;
      cotText: string;
      statusLabel: string;
    };
    binary: {
      aspectBadge: string;
      aspectScore: string;
      finalScore: string;
      cotText: string;
      statusLabel: string;
    };
  };
}

export const LANDING_COPY: Record<Locale, LandingHeroCopy> = {
  id: {
    locale: "id",
    nav: {
      brand: "Evaliene",
      studentPortal: "Portal Mahasiswa",
      startCta: "Mulai Gratis",
    },
    hero: {
      eyebrow: "EVALIENE · ASISTEN KOREKSI AKADEMIK",
      headline: "Koreksi esai & tugas koding lebih cepat, tetap adil.",
      subtext:
        "Nilai otomatis berbasis kunci jawaban dosen dan rubrik parsial 3-poin dengan log penalaran transparan.",
      primaryCta: "Mulai Gratis",
      secondaryCta: "Portal Mahasiswa",
    },
    specimen: {
      headerTitle: "Simulasi Evaluasi · Basis Data (IF204)",
      modeEvaliene: "Evaliene (Partial Credit)",
      modeBinary: "Skema Biner Kaku",
      studentLabel: "Submisi Mahasiswa #230102004",
      answerLabel: "Jawaban Query SQL",
      aspectLabel: "Aspek: Pengisian Data (INSERT)",
      cotLabel: "Penalaran Chain-of-Thought",
      finalScoreLabel: "Skor Akhir AI",
      lecturerTruthLabel: "Acuan Dosen: 85.0",
      evaliene: {
        aspectBadge: "Kredit Parsial",
        aspectScore: "50 / 100",
        finalScore: "85.0",
        cotText:
          "Logika INSERT INTO dan urutan kolom sudah benar. Penalti parsial (-50) hanya pada literal NIM tanpa tanda kutip tunggal.",
        statusLabel: "Selaras dengan Dosen",
      },
      binary: {
        aspectBadge: "Penalti Penuh",
        aspectScore: "0 / 100",
        finalScore: "20.0",
        cotText:
          "Ditemukan kesalahan sintaks tanda kutip pada string NIM. Skema biner menjatuhkan nilai 0 penuh pada aspek terkait.",
        statusLabel: "Deviasi -65.0 Poin",
      },
    },
  },
  en: {
    locale: "en",
    nav: {
      brand: "Evaliene",
      studentPortal: "Student Portal",
      startCta: "Start Free",
    },
    hero: {
      eyebrow: "EVALIENE · ACADEMIC GRADING ENGINE",
      headline: "Grade essays & code assignments faster, stay fair.",
      subtext:
        "Automated grading grounded in your answer key and 3-point partial rubrics with transparent reasoning logs.",
      primaryCta: "Start Free",
      secondaryCta: "Student Portal",
    },
    specimen: {
      headerTitle: "Evaluation Specimen · Database Lab (IF204)",
      modeEvaliene: "Evaliene (Partial Credit)",
      modeBinary: "Rigid Binary",
      studentLabel: "Student Submission #230102004",
      answerLabel: "SQL Query Answer",
      aspectLabel: "Aspect: Data Insertion (INSERT)",
      cotLabel: "Chain-of-Thought Reasoning",
      finalScoreLabel: "AI Weighted Score",
      lecturerTruthLabel: "Instructor Key: 85.0",
      evaliene: {
        aspectBadge: "Partial Credit",
        aspectScore: "50 / 100",
        finalScore: "85.0",
        cotText:
          "INSERT INTO structure and column order are valid. Partial deduction (-50) only for unquoted NIM string literal.",
        statusLabel: "Aligned with Instructor",
      },
      binary: {
        aspectBadge: "Full Penalty",
        aspectScore: "0 / 100",
        finalScore: "20.0",
        cotText:
          "Missing string quotes detected on NIM value. Rigid binary rubric assigns 0 points across affected criteria.",
        statusLabel: "Deviation -65.0 pts",
      },
    },
  },
};
