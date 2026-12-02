export type Locale = "id" | "en";

export interface LandingHeroCopy {
  locale: Locale;
  nav: {
    brand: string;
    links: {
      product: string;
      solutions: string;
      resources: string;
      pricing: string;
    };
    studentPortal: string;
    startCta: string;
  };
  hero: {
    indexLabel: string;
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    subtext: string;
    primaryCta: string;
    secondaryCta: string;
    trustLabel: string;
    pillars: [string, string, string, string];
    artCaption: string;
  };
  dashboard: {
    workspaceName: string;
    workspacePlan: string;
    navWorkspace: string;
    navOverview: string;
    navAssignments: string;
    navSchedule: string;
    navReviewQueue: string;
    navManage: string;
    navReports: string;
    navSettings: string;
    lecturerName: string;
    lecturerRole: string;
    breadcrumbRoot: string;
    breadcrumbCurrent: string;
    dateLabel: string;
    kickerDate: string;
    greeting: string;
    greetingSub: string;
    inviteBtn: string;
    overviewHeading: string;
    overviewPeriod: string;
    metrics: [
      { label: string; value: string; unit?: string; delta: string; foot: string },
      { label: string; value: string; unit?: string; delta: string; foot: string },
      { label: string; value: string; unit?: string; delta: string; foot: string },
    ];
    coursesHeading: string;
    viewAll: string;
    courses: [
      { code: string; title: string; meta: string; pct: number },
      { code: string; title: string; meta: string; pct: number },
      { code: string; title: string; meta: string; pct: number },
    ];
    upcomingHeading: string;
    upcomingDay: string;
    upcomingMonth: string;
    upcomingItems: [
      { title: string; time: string },
      { title: string; time: string },
    ];
  };
  problem: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineLine3Prefix: string;
    headlineEmphasis: string;
    introCopy: string;
    issues: [
      { number: string; title: string; body: string },
      { number: string; title: string; body: string },
      { number: string; title: string; body: string },
    ];
    closingLabel: string;
    closingStatement: string;
    closingMark: string;
  };
}

export const LANDING_COPY: Record<Locale, LandingHeroCopy> = {
  id: {
    locale: "id",
    nav: {
      brand: "Evaliene",
      links: {
        product: "Produk",
        solutions: "Solusi",
        resources: "Riset",
        pricing: "Harga",
      },
      studentPortal: "Portal Mahasiswa",
      startCta: "Mulai Gratis",
    },
    hero: {
      indexLabel: "01 / EVALIENE WORKSPACE",
      eyebrow: "Asisten koreksi akademik berbasis rubrik",
      headlineLine1: "Koreksi Cerdas.",
      headlineLine2: "Nilai Tetap Adil.",
      subtext:
        "Evaliene menilai jawaban esai dan koding berdasarkan kunci jawaban dosen dengan rubrik parsial 3-poin dan log penalaran transparan.",
      primaryCta: "Coba Workspace Dosen",
      secondaryCta: "Portal Mahasiswa",
      trustLabel: "Satu ruang evaluasi. Standar penilaian lebih terukur.",
      pillars: ["RUBRIK", "ANALISIS", "KREDIT PARSIAL", "AUDIT LOG"],
      artCaption: "EVALIENE WORKSPACE / OVERVIEW",
    },
    dashboard: {
      workspaceName: "Lab Informatika",
      workspacePlan: "Pro Workspace",
      navWorkspace: "WORKSPACE",
      navOverview: "Ringkasan",
      navAssignments: "Tugas & Kuis",
      navSchedule: "Jadwal",
      navReviewQueue: "Antrean Review",
      navManage: "KELOLA",
      navReports: "Laporan Nilai",
      navSettings: "Pengaturan",
      lecturerName: "Dr. Rina Kusuma",
      lecturerRole: "Koordinator Kuliah",
      breadcrumbRoot: "Workspace",
      breadcrumbCurrent: "Ringkasan",
      dateLabel: "3 Des 2026",
      kickerDate: "KAMIS, 3 DESEMBER",
      greeting: "Selamat pagi, Bu Rina",
      greetingSub: "Ringkasan koreksi esai & praktikum terbaru.",
      inviteBtn: "+ Undang Asdos",
      overviewHeading: "Ikhtisar evaluasi",
      overviewPeriod: "30 hari terakhir",
      metrics: [
        { label: "Submisi Dinilai", value: "342", delta: "↑ 18.4%", foot: "vs. bulan lalu" },
        { label: "Waktu Koreksi", value: "1.4", unit: "m", delta: "↓ 74%", foot: "hemat per kelas" },
        { label: "Akurasi Rubrik", value: "94", unit: "%", delta: "↑ 4.2%", foot: "selaras dosen" },
      ],
      coursesHeading: "Kelas aktif dinilai",
      viewAll: "Lihat semua →",
      courses: [
        { code: "B", title: "Basis Data (IF204)", meta: "SQL Query · 48 submisi", pct: 92 },
        { code: "A", title: "Algoritma & Struktur Data", meta: "Esai Analisis · 64 submisi", pct: 78 },
        { code: "J", title: "Jaringan Komputer", meta: "Subnetting · 35 submisi", pct: 100 },
      ],
      upcomingHeading: "Jadwal Validasi",
      upcomingDay: "04",
      upcomingMonth: "JUM\nDES",
      upcomingItems: [
        { title: "Validasi Nilai UTS", time: "09:30 – 10:30 WIB" },
        { title: "Kalibrasi Rubrik Asdos", time: "13:00 – 14:00 WIB" },
      ],
    },
    problem: {
      eyebrow: "Tantangan dalam evaluasi akademik",
      headlineLine1: "Koreksi yang baik",
      headlineLine2: "membutuhkan lebih dari",
      headlineLine3Prefix: "sekadar",
      headlineEmphasis: "memberi nilai.",
      introCopy:
        "Di balik setiap tugas, ada jawaban yang perlu dipahami, standar yang perlu dijaga, dan pertimbangan yang tidak selalu sederhana. Ketika jumlah pekerjaan bertambah, proses itu semakin menantang.",
      issues: [
        {
          number: "01 / WAKTU",
          title: "Banyak jawaban. Waktu tetap terbatas.",
          body: "Tugas terus berdatangan, sementara setiap jawaban membutuhkan perhatian. Memeriksa semuanya dengan saksama bukan pekerjaan yang bisa selalu diselesaikan dengan cepat.",
        },
        {
          number: "02 / KONSISTENSI",
          title: "Standar yang sama, tidak selalu mudah dijaga.",
          body: "Perbedaan cara menjawab, tingkat kesulitan, dan banyaknya pekerjaan dapat membuat penerapan kriteria penilaian menjadi semakin menantang.",
        },
        {
          number: "03 / PERTIMBANGAN",
          title: "Nilai akhir tidak selalu menceritakan semuanya.",
          body: "Ada jawaban yang belum sepenuhnya tepat, tetapi menunjukkan pemahaman. Menentukan bagian yang layak mendapat kredit membutuhkan pertimbangan yang jelas.",
        },
      ],
      closingLabel: "Inti persoalannya",
      closingStatement:
        "Tantangannya bukan hanya menyelesaikan koreksi, tetapi menjaga agar setiap penilaian tetap punya dasar.",
      closingMark: "THE NEED FOR BETTER EVALUATION",
    },
  },
  en: {
    locale: "en",
    nav: {
      brand: "Evaliene",
      links: {
        product: "Product",
        solutions: "Solutions",
        resources: "Research",
        pricing: "Pricing",
      },
      studentPortal: "Student Portal",
      startCta: "Get started",
    },
    hero: {
      indexLabel: "01 / EVALIENE WORKSPACE",
      eyebrow: "Rubric-grounded academic grading workspace",
      headlineLine1: "Grade Smarter.",
      headlineLine2: "Stay Strictly Fair.",
      subtext:
        "Evaliene evaluates essays and coding submissions against your answer key using 3-point partial rubrics and transparent reasoning logs.",
      primaryCta: "Open Lecturer Studio",
      secondaryCta: "Student Portal",
      trustLabel: "One grading workspace. A fairer way to assess.",
      pillars: ["RUBRICS", "REASONING", "PARTIAL CREDIT", "AUDIT TRAIL"],
      artCaption: "EVALIENE WORKSPACE / OVERVIEW",
    },
    dashboard: {
      workspaceName: "CS Department",
      workspacePlan: "Pro Workspace",
      navWorkspace: "WORKSPACE",
      navOverview: "Overview",
      navAssignments: "Assignments",
      navSchedule: "Schedule",
      navReviewQueue: "Review Queue",
      navManage: "MANAGE",
      navReports: "Grade Reports",
      navSettings: "Settings",
      lecturerName: "Dr. Rina Kusuma",
      lecturerRole: "Course Lead",
      breadcrumbRoot: "Workspace",
      breadcrumbCurrent: "Overview",
      dateLabel: "Dec 3, 2026",
      kickerDate: "THURSDAY, DECEMBER 3",
      greeting: "Good morning, Rina",
      greetingSub: "Here is the latest across your grading queue.",
      inviteBtn: "+ Invite TA",
      overviewHeading: "Evaluation overview",
      overviewPeriod: "Last 30 days",
      metrics: [
        { label: "Graded Scripts", value: "342", delta: "↑ 18.4%", foot: "vs. last month" },
        { label: "Review Time", value: "1.4", unit: "m", delta: "↓ 74%", foot: "saved per class" },
        { label: "Rubric Alignment", value: "94", unit: "%", delta: "↑ 4.2%", foot: "instructor match" },
      ],
      coursesHeading: "Active courses",
      viewAll: "View all →",
      courses: [
        { code: "D", title: "Database Systems (IF204)", meta: "SQL Query · 48 scripts", pct: 92 },
        { code: "A", title: "Algorithms & Data Struct", meta: "Essay · 64 scripts", pct: 78 },
        { code: "N", title: "Computer Networks", meta: "Subnetting · 35 scripts", pct: 100 },
      ],
      upcomingHeading: "Coming up",
      upcomingDay: "04",
      upcomingMonth: "FRI\nDEC",
      upcomingItems: [
        { title: "Midterm Grade Sign-off", time: "09:30 – 10:30 AM" },
        { title: "TA Rubric Calibration", time: "1:00 – 2:00 PM" },
      ],
    },
    problem: {
      eyebrow: "Challenges in academic evaluation",
      headlineLine1: "Good grading",
      headlineLine2: "requires more than",
      headlineLine3Prefix: "just",
      headlineEmphasis: "assigning scores.",
      introCopy:
        "Behind every assignment is an answer that needs to be understood, standards to uphold, and judgment that is rarely simple. As volume grows, that process becomes harder to sustain.",
      issues: [
        {
          number: "01 / TIME",
          title: "Many submissions. Limited time.",
          body: "Assignments keep arriving while every answer deserves careful attention. Reviewing them thoroughly is rarely something that can be rushed.",
        },
        {
          number: "02 / CONSISTENCY",
          title: "The same standard, not always easy to keep.",
          body: "Different ways of answering, varying difficulty, and sheer workload make applying grading criteria uniformly much harder over time.",
        },
        {
          number: "03 / JUDGMENT",
          title: "A final score never tells the whole story.",
          body: "Some answers are not fully right yet still show real understanding. Deciding which parts deserve partial credit requires clear reasoning.",
        },
      ],
      closingLabel: "The core issue",
      closingStatement:
        "The challenge is not just finishing the grading, but ensuring every score remains grounded.",
      closingMark: "THE NEED FOR BETTER EVALUATION",
    },
  },
};
