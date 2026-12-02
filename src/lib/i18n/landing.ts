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
  solution: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    steps: [
      {
        label: string;
        num: string;
        title: string;
        body: string;
        miniLabel: string;
        rows: { label: string; value: string; isPill?: boolean }[];
      },
      {
        label: string;
        num: string;
        title: string;
        body: string;
        miniLabel: string;
        rows: { label: string; value: string; isPill?: boolean }[];
      },
      {
        label: string;
        num: string;
        title: string;
        body: string;
        miniLabel: string;
        rows: { label: string; value: string; isPill?: boolean }[];
      },
    ];
    principleLabel: string;
    principleStatement: string;
    principleNote: string;
  };
  howItWorks: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineLine3Prefix: string;
    headlineEmphasis: string;
    introCopy: string;
    stages: [
      {
        index: string;
        num: string;
        title: string;
        body: string;
        mockTitle: string;
        rows: { label: string; value: string; isTag?: boolean }[];
      },
      {
        index: string;
        num: string;
        title: string;
        body: string;
        mockTitle: string;
        rows: { label: string; value: string; isTag?: boolean }[];
        hasProgress?: boolean;
      },
      {
        index: string;
        num: string;
        title: string;
        body: string;
        mockTitle: string;
        scoreLabel: string;
        scoreNote: string;
      },
    ];
    bottomLabel: string;
    bottomStatement: string;
    bottomNote: string;
  };
  intelligence: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    rubricCard: {
      index: string;
      title: string;
      body: string;
      specimenLabel: string;
      criteria: { name: string; weight: string; status: string }[];
    };
    partialCard: {
      index: string;
      title: string;
      body: string;
      togglePartial: string;
      toggleBinary: string;
      answerLabel: string;
      answerCode: string;
      partialScore: string;
      partialNote: string;
      binaryScore: string;
      binaryNote: string;
    };
    dualCard: {
      index: string;
      title: string;
      body: string;
      specimenLabel: string;
      modes: { tag: string; title: string; detail: string }[];
    };
    logCard: {
      index: string;
      title: string;
      body: string;
      specimenLabel: string;
      entries: { step: string; text: string }[];
      footerStatus: string;
    };
    closingLabel: string;
    closingStatement: string;
    closingMark: string;
  };
  workspace: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    tabs: [
      { id: "overview"; label: string; kicker: string; title: string; summary: string },
      { id: "courses"; label: string; kicker: string; title: string; summary: string },
      { id: "queue"; label: string; kicker: string; title: string; summary: string },
      { id: "ledger"; label: string; kicker: string; title: string; summary: string },
      { id: "activity"; label: string; kicker: string; title: string; summary: string },
    ];
    overviewMetrics: { label: string; value: string; delta: string }[];
    coursesList: { code: string; name: string; rubric: string; progress: string }[];
    reviewQueue: { student: string; task: string; aiScore: string; flag: string }[];
    gradeLedger: { nim: string; name: string; score: string; status: string }[];
    activityLog: { time: string; actor: string; action: string }[];
    closingLabel: string;
    closingStatement: string;
    closingMark: string;
  };
  transparency: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    pillars: [
      { index: string; title: string; body: string },
      { index: string; title: string; body: string },
      { index: string; title: string; body: string },
    ];
    ledger: {
      headerTag: string;
      studentMeta: string;
      finalScore: string;
      statusBadge: string;
      aspects: {
        name: string;
        score: string;
        reason: string;
        isPartial?: boolean;
      }[];
      auditTrail: { time: string; event: string }[];
    };
    closingLabel: string;
    closingStatement: string;
    closingMark: string;
  };
  students: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    portalCard: {
      urlLabel: string;
      courseTitle: string;
      submittedAt: string;
      scoreLabel: string;
      scoreValue: string;
      feedbackItems: {
        aspect: string;
        badge: string;
        note: string;
        isImprove?: boolean;
      }[];
      portalCta: string;
    };
    highlights: [
      { index: string; title: string; body: string },
      { index: string; title: string; body: string },
      { index: string; title: string; body: string },
    ];
    closingLabel: string;
    closingStatement: string;
    closingMark: string;
  };
  faq: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    introCopy: string;
    items: {
      num: string;
      question: string;
      answer: string;
    }[];
  };
  finalCta: {
    eyebrow: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineEmphasis: string;
    subtext: string;
    primaryCta: string;
    secondaryCta: string;
    indexLabel: string;
  };
  footer: {
    tagline: string;
    productLabel: string;
    portalLabel: string;
    links: {
      problem: string;
      solution: string;
      workflow: string;
      intelligence: string;
      workspace: string;
      lecturer: string;
      student: string;
    };
    copyright: string;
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
      secondaryCta: "Lihat Cara Kerja",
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
    solution: {
      eyebrow: "Pendekatan Evaliene",
      headlineLine1: "Standar penilaian",
      headlineLine2: "tetap di tangan",
      headlineEmphasis: "pengajar.",
      introCopy:
        "Evaliene membantu dosen menjalankan proses evaluasi berdasarkan kunci jawaban dan rubrik yang telah ditetapkan. Prosesnya lebih terstruktur, sementara kendali akademik tetap berada pada dosen.",
      steps: [
        {
          label: "LANGKAH 01",
          num: "01",
          title: "Tetapkan standar penilaian.",
          body: "Siapkan kunci jawaban dan rubrik sebagai acuan. Dosen menentukan dasar yang digunakan untuk mengevaluasi setiap jawaban.",
          miniLabel: "Acuan evaluasi",
          rows: [
            { label: "Kunci jawaban", value: "Disiapkan" },
            { label: "Rubrik penilaian", value: "Ditentukan dosen" },
          ],
        },
        {
          label: "LANGKAH 02",
          num: "02",
          title: "Evaluasi setiap jawaban.",
          body: "Evaliene membantu menilai jawaban esai dan kode dengan mengacu pada standar yang telah disiapkan, termasuk penilaian parsial.",
          miniLabel: "Proses evaluasi",
          rows: [
            { label: "Jawaban esai", value: "Mengacu rubrik", isPill: true },
            { label: "Jawaban kode", value: "Mengacu rubrik", isPill: true },
          ],
        },
        {
          label: "LANGKAH 03",
          num: "03",
          title: "Tinjau hasil penilaian.",
          body: "Periksa hasil evaluasi dan log penalaran yang menyertainya. Dosen tetap dapat meninjau hasil sebelum menggunakannya.",
          miniLabel: "Hasil evaluasi",
          rows: [
            { label: "Hasil penilaian", value: "Tersedia" },
            { label: "Log penalaran", value: "Dapat ditinjau", isPill: true },
          ],
        },
      ],
      principleLabel: "Prinsip Evaliene",
      principleStatement:
        "Teknologi membantu prosesnya. Pengajar tetap memegang kendali atas penilaiannya.",
      principleNote:
        "Evaluasi yang lebih terstruktur tidak berarti menghilangkan pertimbangan akademik dari pengajar.",
    },
    howItWorks: {
      eyebrow: "Cara kerja Evaliene",
      headlineLine1: "Dari tugas yang",
      headlineLine2: "terkumpul hingga",
      headlineLine3Prefix: "hasil yang",
      headlineEmphasis: "terukur.",
      introCopy:
        "Proses evaluasi dimulai dari acuan yang disiapkan dosen. Evaliene membantu mengolah jawaban berdasarkan acuan tersebut, lalu menyajikan hasil yang dapat ditinjau kembali.",
      stages: [
        {
          index: "01 / PERSIAPAN",
          num: "01",
          title: "Siapkan tugas dan rubrik.",
          body: "Buat tugas, lalu tentukan kunci jawaban dan kriteria penilaian yang menjadi acuan evaluasi.",
          mockTitle: "Pengaturan tugas",
          rows: [
            { label: "Tugas", value: "Esai / Koding" },
            { label: "Acuan penilaian", value: "Rubrik dosen", isTag: true },
          ],
        },
        {
          index: "02 / EVALUASI",
          num: "02",
          title: "Jawaban dievaluasi.",
          body: "Jawaban mahasiswa diperiksa dengan mengacu pada kunci jawaban dan rubrik yang telah ditentukan.",
          mockTitle: "Evaluasi jawaban",
          rows: [
            { label: "Jawaban masuk", value: "Dalam proses" },
            { label: "Kriteria penilaian", value: "Mengacu rubrik", isTag: true },
          ],
          hasProgress: true,
        },
        {
          index: "03 / PENINJAUAN",
          num: "03",
          title: "Hasil siap ditinjau.",
          body: "Dosen melihat hasil evaluasi beserta informasi pendukungnya sebelum menggunakan hasil penilaian.",
          mockTitle: "Ringkasan hasil",
          scoreLabel: "hasil evaluasi",
          scoreNote: "Hasil dan log penalaran tersedia untuk ditinjau.",
        },
      ],
      bottomLabel: "Alur evaluasi",
      bottomStatement:
        "Satu proses yang terstruktur, dengan acuan yang ditetapkan oleh pengajar.",
      bottomNote:
        "Detail proses dapat disesuaikan dengan jenis tugas dan konfigurasi evaluasi yang digunakan.",
    },
    intelligence: {
      eyebrow: "Intelegensi evaluasi",
      headlineLine1: "Bukan sekadar",
      headlineLine2: "benar atau",
      headlineEmphasis: "salah.",
      introCopy:
        "Alat koreksi biasa berhenti pada pencocokan kata atau hasil akhir. Evaliene membaca struktur argumen dan logika jawaban berdasarkan rubrik yang Anda tetapkan.",
      rubricCard: {
        index: "01 / RUBRIC-BASED",
        title: "Evaluasi berbasis rubrik dosen.",
        body: "Setiap jawaban dipecah ke aspek penilaian yang Anda tentukan sendiri bobotnya, sehingga penilaian tetap konsisten dari mahasiswa pertama hingga terakhir.",
        specimenLabel: "Skema bobot rubrik",
        criteria: [
          { name: "Ketepatan konsep inti", weight: "40%", status: "Terpenuhi" },
          { name: "Struktur & logika argumen", weight: "35%", status: "Parsial" },
          { name: "Kelengkapan sintaks / detail", weight: "25%", status: "Terpenuhi" },
        ],
      },
      partialCard: {
        index: "02 / PARTIAL CREDIT",
        title: "Kredit parsial 3-poin yang adil.",
        body: "Kesalahan kecil seperti tanda kutip atau salah ketik tidak langsung menjatuhkan nilai menjadi nol jika pemahaman intinya sudah tepat.",
        togglePartial: "Evaliene (Parsial)",
        toggleBinary: "Biner Kaku",
        answerLabel: "Submisi Query SQL",
        answerCode: "INSERT INTO mahasiswa (nim, nama) VALUES (230102004, 'Budi');",
        partialScore: "50 / 100",
        partialNote: "Struktur INSERT & urutan kolom tepat. Penalti parsial hanya pada literal string NIM tanpa tanda kutip.",
        binaryScore: "0 / 100",
        binaryNote: "Error sintaks terdeteksi. Skema biner menjatuhkan nilai nol penuh tanpa melihat pemahaman logika.",
      },
      dualCard: {
        index: "03 / ESSAY & CODE",
        title: "Satu mesin untuk esai & koding.",
        body: "Mendukung penilaian jawaban naratif berbahasa alami maupun potongan kode dan query teknis dalam satu alur kerja kelas yang sama.",
        specimenLabel: "Mode evaluasi terpadu",
        modes: [
          {
            tag: "ESAI",
            title: "Analisis semantik & pemahaman konsep",
            detail: "Menilai makna jawaban meski redaksi mahasiswa berbeda dari kunci.",
          },
          {
            tag: "KODING / SQL",
            title: "Verifikasi logika, klausa & struktur",
            detail: "Mendeteksi langkah yang benar meski ada minor syntax slip.",
          },
        ],
      },
      logCard: {
        index: "04 / EVALUATION LOG",
        title: "Log penalaran transparan.",
        body: "Setiap skor disertai alasan tertulis per aspek sehingga dosen dapat meninjau dasar penilaian dalam hitungan detik.",
        specimenLabel: "Jejak penalaran AI",
        entries: [
          { step: "ASPEK 1", text: "Konsep utama sesuai dengan referensi kunci dosen (100/100)." },
          { step: "ASPEK 2", text: "Penalti parsial (-50) diterapkan pada kutipan string NIM." },
        ],
        footerStatus: "Siap ditinjau & di-override dosen",
      },
      closingLabel: "Perbedaan mendasar",
      closingStatement:
        "Penilaian yang baik tidak hanya cepat, tetapi mampu menjelaskan mengapa sebuah jawaban layak mendapat nilai tersebut.",
      closingMark: "RUBRIC-GROUNDED INTELLIGENCE",
    },
    workspace: {
      eyebrow: "Ruang kerja pengajar",
      headlineLine1: "Semua proses",
      headlineLine2: "evaluasi dalam",
      headlineEmphasis: "satu ruang kerja.",
      introCopy:
        "Dirancang untuk alur kerja dosen dan asisten kuliah—dari menyiapkan tugas, memantau antrean review, hingga merekap nilai akhir tanpa berpindah alat.",
      tabs: [
        {
          id: "overview",
          label: "Ringkasan Evaluasi",
          kicker: "01 / IKHTISAR",
          title: "Pantau progres koreksi lintas kelas.",
          summary: "Lihat jumlah submisi masuk, rata-rata keselarasan rubrik, dan waktu koreksi yang dihemat.",
        },
        {
          id: "courses",
          label: "Kelas & Tugas",
          kicker: "02 / KURIKULUM",
          title: "Kelola mata kuliah dan bobot rubrik.",
          summary: "Setiap tugas esai maupun praktikum memiliki kunci jawaban dan skema kredit parsial tersendiri.",
        },
        {
          id: "queue",
          label: "Antrean Review",
          kicker: "03 / VALIDASI",
          title: "Fokus pada jawaban yang perlu tinjauan.",
          summary: "Evaliene menandai kasus batas atau jawaban parsial agar dosen bisa memvalidasi dengan cepat.",
        },
        {
          id: "ledger",
          label: "Rekap Nilai",
          kicker: "04 / REKAPITULASI",
          title: "Buku nilai terstruktur siap ekspor.",
          summary: "Setiap nilai terhubung langsung ke rincian aspek dan status persetujuan pengajar.",
        },
        {
          id: "activity",
          label: "Aktivitas Evaluasi",
          kicker: "05 / JEJAK AUDIT",
          title: "Catatan perubahan dan override tercatat.",
          summary: "Ketahui kapan evaluasi dijalankan, siapa yang meninjau, dan penyesuaian nilai yang dilakukan.",
        },
      ],
      overviewMetrics: [
        { label: "Total Submisi", value: "342", delta: "+48 hari ini" },
        { label: "Perlu Review", value: "14", delta: "4.1% antrean" },
        { label: "Keselarasan Dosen", value: "94.2%", delta: "MAE 3.8 poin" },
      ],
      coursesList: [
        { code: "IF204", name: "Basis Data · Praktikum SQL", rubric: "3-Poin Parsial", progress: "48 / 52 dinilai" },
        { code: "IF208", name: "Algoritma & Struktur Data", rubric: "Esai Analisis", progress: "64 / 64 selesai" },
        { code: "IF302", name: "Jaringan Komputer · Subnetting", rubric: "Kalkulasi & Logika", progress: "35 / 40 dinilai" },
      ],
      reviewQueue: [
        { student: "230102004 · Budi Santoso", task: "Query INSERT & JOIN", aiScore: "85.0", flag: "Kredit parsial (-50 kutipan)" },
        { student: "230102019 · Siti Rahma", task: "Normalisasi 3NF", aiScore: "72.5", flag: "Pendekatan alternatif" },
        { student: "230102031 · Dimas Pratama", task: "Subquery Agregasi", aiScore: "60.0", flag: "Perlu verifikasi dosen" },
      ],
      gradeLedger: [
        { nim: "230102004", name: "Budi Santoso", score: "85.0", status: "Disetujui" },
        { nim: "230102011", name: "Nadia Putri", score: "95.0", status: "Disetujui" },
        { nim: "230102019", name: "Siti Rahma", score: "75.0", status: "Override Dosen" },
      ],
      activityLog: [
        { time: "09:42 WIB", actor: "Dr. Rina Kusuma", action: "Menyetujui 48 nilai akhir Basis Data (IF204)" },
        { time: "09:18 WIB", actor: "Dr. Rina Kusuma", action: "Override nilai #230102019 dari 72.5 → 75.0" },
        { time: "08:55 WIB", actor: "Evaliene Engine", action: "Menyelesaikan evaluasi batch 52 submisi SQL" },
      ],
      closingLabel: "Pengalaman pengajar",
      closingStatement:
        "Satu meja kerja yang menyatukan rubrik, antrean review, dan rekap nilai tanpa kerumitan administratif.",
      closingMark: "BUILT FOR EDUCATORS",
    },
    transparency: {
      eyebrow: "Transparansi & kepercayaan",
      headlineLine1: "Setiap nilai",
      headlineLine2: "memiliki dasar yang",
      headlineEmphasis: "dapat ditinjau.",
      introCopy:
        "Kepercayaan lahir ketika hasil penilaian tidak datang dari kotak hitam. Evaliene mencatat alasan di balik setiap angka dan memberi dosen kendali penuh untuk memvalidasinya.",
      pillars: [
        {
          index: "01 / TERJELASKAN",
          title: "Alasan tertulis di setiap aspek.",
          body: "Setiap komponen rubrik disertai ringkasan penalaran yang merujuk langsung pada bagian jawaban mahasiswa.",
        },
        {
          index: "02 / DAPAT DITINJAU",
          title: "Validasi dan override oleh dosen.",
          body: "Pengajar dapat menyetujui hasil AI atau menyesuaikan nilai per aspek kapan saja sebelum nilai dipublikasikan.",
        },
        {
          index: "03 / TERCATAT",
          title: "Jejak audit evaluasi yang rapi.",
          body: "Versi rubrik, waktu evaluasi, serta riwayat koreksi manual tersimpan terstruktur untuk kebutuhan akreditasi maupun banding nilai.",
        },
      ],
      ledger: {
        headerTag: "AUDIT NILAI · BASIS DATA (IF204)",
        studentMeta: "Submisi #230102004 · Budi Santoso",
        finalScore: "85.0",
        statusBadge: "Terverifikasi Dosen",
        aspects: [
          {
            name: "Struktur Query & Klausa JOIN",
            score: "40 / 40",
            reason: "Relasi tabel dan kondisi ON sesuai dengan kunci jawaban dosen.",
          },
          {
            name: "Pengisian Data (INSERT INTO)",
            score: "25 / 35",
            reason: "Urutan kolom benar; penalti parsial pada literal string NIM tanpa kutip.",
            isPartial: true,
          },
          {
            name: "Kelengkapan Output & Alias",
            score: "20 / 25",
            reason: "Kolom proyeksi lengkap sesuai instruksi soal praktikum.",
          },
        ],
        auditTrail: [
          { time: "08:55 WIB", event: "Dinilai oleh Evaliene Engine (Rubrik v1.2)" },
          { time: "09:42 WIB", event: "Disetujui tanpa perubahan oleh Dr. Rina Kusuma" },
        ],
      },
      closingLabel: "Akuntabilitas akademik",
      closingStatement:
        "Ketika mahasiswa bertanya mengapa nilainya sekian, Anda selalu punya jawaban yang objektif.",
      closingMark: "UNDERSTAND EVERY SCORE",
    },
    students: {
      eyebrow: "Untuk mahasiswa",
      headlineLine1: "Bukan hanya",
      headlineLine2: "tahu nilai, tapi",
      headlineEmphasis: "memahami hasilnya.",
      introCopy:
        "Evaluasi yang baik seharusnya membantu mahasiswa belajar, bukan membuat mereka menebak-nebak letak kesalahannya. Portal Mahasiswa menyajikan umpan balik yang jelas dan terstruktur.",
      portalCard: {
        urlLabel: "evaliene.id / mahasiswa / hasil",
        courseTitle: "Praktikum Basis Data · Pertemuan 4",
        submittedAt: "Dikumpulkan 2 Des 2026 · Terverifikasi",
        scoreLabel: "Nilai Akhir",
        scoreValue: "85.0",
        feedbackItems: [
          {
            aspect: "Struktur JOIN & Proyeksi",
            badge: "Tepat",
            note: "Pemilihan tabel dan relasi kunci asing sudah akurat sesuai kebutuhan query.",
          },
          {
            aspect: "Penulisan Literal String (INSERT)",
            badge: "Perlu Perbaikan",
            note: "Gunakan tanda kutip tunggal untuk tipe VARCHAR pada kolom NIM agar query valid di SQL.",
            isImprove: true,
          },
        ],
        portalCta: "Buka Portal Mahasiswa",
      },
      highlights: [
        {
          index: "01 / UMPAN BALIK JELAS",
          title: "Tahu bagian mana yang sudah tepat.",
          body: "Mahasiswa melihat poin yang sudah benar sekaligus catatan perbaikan spesifik pada aspek yang masih kurang.",
        },
        {
          index: "02 / PENILAIAN ADIL",
          title: "Usaha yang benar tetap dihargai.",
          body: "Berkat skema kredit parsial, satu kesalahan kecil tidak menghapus seluruh pemahaman yang sudah ditunjukkan.",
        },
        {
          index: "03 / SIKLUS BELAJAR",
          title: "Evaluasi menjadi bahan belajar.",
          body: "Penjelasan terstruktur membantu mahasiswa memperbaiki pola pikir sebelum menghadapi ujian berikutnya.",
        },
      ],
      closingLabel: "Pengalaman penerima nilai",
      closingStatement:
        "Ketika proses penilaian terasa adil dan jelas, umpan balik benar-benar mendorong proses belajar.",
      closingMark: "FOR STUDENTS & LEARNERS",
    },
    faq: {
      eyebrow: "Pertanyaan umum",
      headlineLine1: "Hal yang sering",
      headlineLine2: "ditanyakan",
      headlineEmphasis: "pengajar.",
      introCopy:
        "Semua hal mendasar mengenai kendali rubrik, keadilan penilaian parsial, hingga jenis tugas yang didukung Evaliene.",
      items: [
        {
          num: "01",
          question: "Apakah dosen tetap menentukan standar penilaian?",
          answer:
            "Ya, sepenuhnya. Evaliene tidak mengarang standar nilai sendiri. Setiap evaluasi berpedoman langsung pada kunci jawaban dan bobot rubrik yang Anda tetapkan di awal.",
        },
        {
          num: "02",
          question: "Apakah jawaban dengan pendekatan berbeda bisa dinilai?",
          answer:
            "Bisa. Karena Evaliene mengevaluasi makna semantik dan alur logika—bukan sekadar pencocokan teks persis—jawaban mahasiswa yang benar dengan redaksi atau struktur query berbeda tetap mendapat nilai proporsional.",
        },
        {
          num: "03",
          question: "Bagaimana penilaian parsial bekerja?",
          answer:
            "Setiap aspek rubrik menggunakan skala kredit parsial 3-poin (Penuh, Parsial, atau Kurang). Jika logika inti jawaban sudah tepat namun ada kesalahan minor seperti tanda kutip atau detail kecil, mahasiswa tetap memperoleh poin parsial yang adil.",
        },
        {
          num: "04",
          question: "Apakah hasil evaluasi bisa ditinjau ulang?",
          answer:
            "Selalu bisa. Setiap skor dilengkapi log penalaran tertulis per aspek. Dosen dapat memeriksa, menyetujui, atau melakukan override nilai secara manual sebelum hasil akhir dirilis ke mahasiswa.",
        },
        {
          num: "05",
          question: "Jenis tugas apa yang didukung?",
          answer:
            "Evaliene dirancang untuk tugas esai analitis, jawaban singkat konseptual, serta tugas praktikum teknis seperti query SQL, algoritma, dan potongan kode pemrograman.",
        },
      ],
    },
    finalCta: {
      eyebrow: "Mulai sekarang",
      headlineLine1: "Bawa evaluasi akademik",
      headlineLine2: "ke standar yang",
      headlineEmphasis: "lebih terukur.",
      subtext:
        "Siapkan kunci jawaban dan rubrik Anda dalam hitungan menit. Rasakan koreksi esai dan koding yang lebih cepat, adil, dan selalu dapat dipertanggungjawabkan.",
      primaryCta: "Mulai Gratis",
      secondaryCta: "Portal Mahasiswa",
      indexLabel: "10 / START EVALUATING",
    },
    footer: {
      tagline: "Asisten koreksi akademik berbasis rubrik dan penalaran transparan.",
      productLabel: "Produk",
      portalLabel: "Akses Portal",
      links: {
        problem: "Tantangan",
        solution: "Pendekatan",
        workflow: "Cara Kerja",
        intelligence: "Intelegensi",
        workspace: "Workspace",
        lecturer: "Workspace Dosen",
        student: "Portal Mahasiswa",
      },
      copyright: "© 2026 Evaliene · evaliene.id",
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
      secondaryCta: "See how it works",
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
    solution: {
      eyebrow: "The Evaliene approach",
      headlineLine1: "Grading standards",
      headlineLine2: "stay in the",
      headlineEmphasis: "instructor's hands.",
      introCopy:
        "Evaliene helps instructors run evaluations grounded in their own answer keys and rubrics. The workflow becomes more structured while academic judgment remains yours.",
      steps: [
        {
          label: "STEP 01",
          num: "01",
          title: "Define grading standards.",
          body: "Prepare your answer key and rubric as the reference. Instructors set the exact criteria used to evaluate every submission.",
          miniLabel: "Evaluation reference",
          rows: [
            { label: "Answer key", value: "Prepared" },
            { label: "Grading rubric", value: "Instructor-set" },
          ],
        },
        {
          label: "STEP 02",
          num: "02",
          title: "Evaluate every answer.",
          body: "Evaliene assesses essay and code submissions against your defined standards, including nuanced partial credit.",
          miniLabel: "Evaluation process",
          rows: [
            { label: "Essay answers", value: "Rubric-grounded", isPill: true },
            { label: "Code answers", value: "Rubric-grounded", isPill: true },
          ],
        },
        {
          label: "STEP 03",
          num: "03",
          title: "Review the results.",
          body: "Inspect the evaluated scores alongside their reasoning logs. Instructors always review and sign off before publishing.",
          miniLabel: "Evaluation output",
          rows: [
            { label: "Score breakdown", value: "Available" },
            { label: "Reasoning log", value: "Reviewable", isPill: true },
          ],
        },
      ],
      principleLabel: "Evaliene Principle",
      principleStatement:
        "Technology assists the process. Educators keep full authority over the grade.",
      principleNote:
        "A more structured evaluation never means removing academic judgment from the instructor.",
    },
    howItWorks: {
      eyebrow: "How Evaliene works",
      headlineLine1: "From collected",
      headlineLine2: "submissions to",
      headlineLine3Prefix: "measurable",
      headlineEmphasis: "results.",
      introCopy:
        "Evaluation starts from the reference prepared by the instructor. Evaliene processes answers against that standard and presents reviewable outcomes.",
      stages: [
        {
          index: "01 / PREPARATION",
          num: "01",
          title: "Set up task and rubric.",
          body: "Create an assignment, then define the answer key and grading criteria that anchor the evaluation.",
          mockTitle: "Task setup",
          rows: [
            { label: "Assignment", value: "Essay / Code" },
            { label: "Reference", value: "Instructor rubric", isTag: true },
          ],
        },
        {
          index: "02 / EVALUATION",
          num: "02",
          title: "Answers are evaluated.",
          body: "Student submissions are checked against the answer key and rubric criteria you configured.",
          mockTitle: "Answer evaluation",
          rows: [
            { label: "Submissions", value: "Processing" },
            { label: "Criteria", value: "Rubric-grounded", isTag: true },
          ],
          hasProgress: true,
        },
        {
          index: "03 / REVIEW",
          num: "03",
          title: "Results ready to review.",
          body: "Instructors inspect the evaluation outcome and supporting reasoning before finalizing grades.",
          mockTitle: "Result summary",
          scoreLabel: "evaluation result",
          scoreNote: "Scores and reasoning logs are ready for review.",
        },
      ],
      bottomLabel: "Evaluation flow",
      bottomStatement:
        "One structured workflow, anchored by standards set by the educator.",
      bottomNote:
        "Workflow details can be tailored to each assignment type and evaluation setup.",
    },
    intelligence: {
      eyebrow: "Evaluation intelligence",
      headlineLine1: "More than just",
      headlineLine2: "right or",
      headlineEmphasis: "wrong.",
      introCopy:
        "Conventional graders stop at exact keyword matching or binary outputs. Evaliene reads reasoning structure and logic against the rubric you define.",
      rubricCard: {
        index: "01 / RUBRIC-BASED",
        title: "Rubric-grounded evaluation.",
        body: "Every submission is broken down into criteria with weights you configure, keeping grading consistent from the first script to the last.",
        specimenLabel: "Weighted rubric schema",
        criteria: [
          { name: "Core concept accuracy", weight: "40%", status: "Met" },
          { name: "Reasoning & structure", weight: "35%", status: "Partial" },
          { name: "Syntax & completeness", weight: "25%", status: "Met" },
        ],
      },
      partialCard: {
        index: "02 / PARTIAL CREDIT",
        title: "Fair 3-point partial credit.",
        body: "Minor slips like a missing quote never wipe out a student's entire score when their underlying logic and structure are sound.",
        togglePartial: "Evaliene (Partial)",
        toggleBinary: "Rigid Binary",
        answerLabel: "SQL Query Submission",
        answerCode: "INSERT INTO students (id, name) VALUES (230102004, 'Budi');",
        partialScore: "50 / 100",
        partialNote: "INSERT structure and column order are valid. Partial deduction only for unquoted string ID.",
        binaryScore: "0 / 100",
        binaryNote: "Syntax error detected. Rigid binary grading assigns zero credit across the whole item.",
      },
      dualCard: {
        index: "03 / ESSAY & CODE",
        title: "Built for both essays & code.",
        body: "Evaluate open-ended written explanations as well as technical queries and code snippets inside the same course workflow.",
        specimenLabel: "Unified assessment modes",
        modes: [
          {
            tag: "ESSAY",
            title: "Semantic & conceptual alignment",
            detail: "Recognizes valid understanding even when phrased differently from the key.",
          },
          {
            tag: "CODE / SQL",
            title: "Logic, clause & structure check",
            detail: "Credits correct algorithmic steps even with minor syntax slips.",
          },
        ],
      },
      logCard: {
        index: "04 / EVALUATION LOG",
        title: "Transparent evaluation log.",
        body: "Every score comes with per-criterion written reasoning so instructors can verify the basis of any grade in seconds.",
        specimenLabel: "Chain-of-thought log",
        entries: [
          { step: "CRITERION 1", text: "Core concept aligns with instructor reference key (100/100)." },
          { step: "CRITERION 2", text: "Partial deduction (-50) applied for unquoted ID literal." },
        ],
        footerStatus: "Ready for instructor review & override",
      },
      closingLabel: "The core difference",
      closingStatement:
        "Good evaluation is not only fast—it can always explain why an answer earned its score.",
      closingMark: "RUBRIC-GROUNDED INTELLIGENCE",
    },
    workspace: {
      eyebrow: "Educator workspace",
      headlineLine1: "Every step of",
      headlineLine2: "evaluation in",
      headlineEmphasis: "one workspace.",
      introCopy:
        "Built for instructors and teaching assistants—from configuring rubrics and reviewing edge cases to finalizing class grades in one calm place.",
      tabs: [
        {
          id: "overview",
          label: "Evaluation Overview",
          kicker: "01 / OVERVIEW",
          title: "Track grading progress across courses.",
          summary: "Monitor incoming submissions, rubric alignment, and grading hours saved at a glance.",
        },
        {
          id: "courses",
          label: "Courses & Tasks",
          kicker: "02 / CURRICULUM",
          title: "Organize courses and rubric weights.",
          summary: "Each essay or coding task carries its own answer key and 3-point partial credit rules.",
        },
        {
          id: "queue",
          label: "Review Queue",
          kicker: "03 / VALIDATION",
          title: "Focus on answers that need attention.",
          summary: "Evaliene flags partial-credit edge cases so instructors can inspect and sign off fast.",
        },
        {
          id: "ledger",
          label: "Grade Ledger",
          kicker: "04 / GRADEBOOK",
          title: "Structured gradebook ready to export.",
          summary: "Every score links directly to criterion breakdowns and instructor approval status.",
        },
        {
          id: "activity",
          label: "Evaluation Activity",
          kicker: "05 / AUDIT TRAIL",
          title: "Every run and override is recorded.",
          summary: "See when evaluations ran, who reviewed them, and every manual adjustment made.",
        },
      ],
      overviewMetrics: [
        { label: "Total Scripts", value: "342", delta: "+48 today" },
        { label: "Needs Review", value: "14", delta: "4.1% queue" },
        { label: "Instructor Match", value: "94.2%", delta: "MAE 3.8 pts" },
      ],
      coursesList: [
        { code: "IF204", name: "Database Systems · SQL Lab", rubric: "3-Point Partial", progress: "48 / 52 graded" },
        { code: "IF208", name: "Algorithms & Data Structures", rubric: "Analytical Essay", progress: "64 / 64 complete" },
        { code: "IF302", name: "Computer Networks · Subnetting", rubric: "Logic & Math", progress: "35 / 40 graded" },
      ],
      reviewQueue: [
        { student: "230102004 · Budi Santoso", task: "INSERT & JOIN Query", aiScore: "85.0", flag: "Partial credit (-50 quotes)" },
        { student: "230102019 · Siti Rahma", task: "3NF Normalization", aiScore: "72.5", flag: "Alternative approach" },
        { student: "230102031 · Dimas Pratama", task: "Aggregate Subquery", aiScore: "60.0", flag: "Instructor check" },
      ],
      gradeLedger: [
        { nim: "230102004", name: "Budi Santoso", score: "85.0", status: "Approved" },
        { nim: "230102011", name: "Nadia Putri", score: "95.0", status: "Approved" },
        { nim: "230102019", name: "Siti Rahma", score: "75.0", status: "Instructor Override" },
      ],
      activityLog: [
        { time: "09:42 AM", actor: "Dr. Rina Kusuma", action: "Approved 48 final grades for Database Systems (IF204)" },
        { time: "09:18 AM", actor: "Dr. Rina Kusuma", action: "Overrode #230102019 score from 72.5 → 75.0" },
        { time: "08:55 AM", actor: "Evaliene Engine", action: "Completed batch evaluation for 52 SQL submissions" },
      ],
      closingLabel: "Educator experience",
      closingStatement:
        "One calm desk uniting rubrics, review queues, and grade ledgers without administrative friction.",
      closingMark: "BUILT FOR EDUCATORS",
    },
    transparency: {
      eyebrow: "Transparency & trust",
      headlineLine1: "Every score has",
      headlineLine2: "a basis you can",
      headlineEmphasis: "verify.",
      introCopy:
        "Trust is earned when grading never comes from a black box. Evaliene records the reasoning behind every number and keeps instructors in full control of sign-off.",
      pillars: [
        {
          index: "01 / EXPLAINED",
          title: "Written reasoning per criterion.",
          body: "Every rubric component includes a concise justification anchored directly to the student's submitted answer.",
        },
        {
          index: "02 / VERIFIABLE",
          title: "Instructor review and override.",
          body: "Educators can approve AI scores or adjust any criterion at any time before grades are released to students.",
        },
        {
          index: "03 / RECORDED",
          title: "Permanent evaluation audit trail.",
          body: "Rubric versions, timestamps, and manual adjustments remain logged for academic quality assurance and grade appeals.",
        },
      ],
      ledger: {
        headerTag: "GRADE AUDIT · DATABASE LAB (IF204)",
        studentMeta: "Submission #230102004 · Budi Santoso",
        finalScore: "85.0",
        statusBadge: "Instructor Verified",
        aspects: [
          {
            name: "Query Structure & JOIN Clause",
            score: "40 / 40",
            reason: "Table relations and ON predicates match the instructor answer key.",
          },
          {
            name: "Data Insertion (INSERT INTO)",
            score: "25 / 35",
            reason: "Column order is valid; partial deduction for unquoted string ID.",
            isPartial: true,
          },
          {
            name: "Output Completeness & Aliases",
            score: "20 / 25",
            reason: "All requested projection columns match the lab specification.",
          },
        ],
        auditTrail: [
          { time: "08:55 AM", event: "Evaluated by Evaliene Engine (Rubric v1.2)" },
          { time: "09:42 AM", event: "Approved as-is by Dr. Rina Kusuma" },
        ],
      },
      closingLabel: "Academic accountability",
      closingStatement:
        "Whenever a student asks why they received a grade, you always have an objective answer.",
      closingMark: "UNDERSTAND EVERY SCORE",
    },
    students: {
      eyebrow: "For students",
      headlineLine1: "Not just knowing",
      headlineLine2: "the grade, but",
      headlineEmphasis: "understanding it.",
      introCopy:
        "Meaningful evaluation helps students learn rather than leaving them guessing what went wrong. The Student Portal presents clear, structured feedback on every submission.",
      portalCard: {
        urlLabel: "evaliene.id / mahasiswa / hasil",
        courseTitle: "Database Systems Lab · Module 4",
        submittedAt: "Submitted Dec 2, 2026 · Verified",
        scoreLabel: "Final Score",
        scoreValue: "85.0",
        feedbackItems: [
          {
            aspect: "JOIN Structure & Projection",
            badge: "Accurate",
            note: "Table selection and foreign-key predicates match the expected query design.",
          },
          {
            aspect: "String Literal Syntax (INSERT)",
            badge: "Needs Polish",
            note: "Wrap VARCHAR student IDs in single quotes so the statement executes cleanly in SQL.",
            isImprove: true,
          },
        ],
        portalCta: "Open Student Portal",
      },
      highlights: [
        {
          index: "01 / CLEAR FEEDBACK",
          title: "See what worked and what to fix.",
          body: "Students see both the concepts they nailed and targeted notes on the exact criterion that needs improvement.",
        },
        {
          index: "02 / FAIR CREDIT",
          title: "Sound reasoning is still rewarded.",
          body: "With partial credit rubrics, a minor slip never erases the valid understanding demonstrated in the answer.",
        },
        {
          index: "03 / LEARNING LOOP",
          title: "Grades turn into study guidance.",
          body: "Structured explanations help students refine their approach well before the next exam.",
        },
      ],
      closingLabel: "Learner experience",
      closingStatement:
        "When grading feels fair and transparent, feedback becomes a real catalyst for learning.",
      closingMark: "FOR STUDENTS & LEARNERS",
    },
    faq: {
      eyebrow: "Common questions",
      headlineLine1: "Questions",
      headlineLine2: "educators ask",
      headlineEmphasis: "most.",
      introCopy:
        "Everything you need to know about rubric authority, partial credit fairness, and supported assignment formats.",
      items: [
        {
          num: "01",
          question: "Do instructors still set the grading standards?",
          answer:
            "Yes, completely. Evaliene never invents its own grading criteria. Every evaluation is grounded directly in the answer key and rubric weights you configure.",
        },
        {
          num: "02",
          question: "Can answers with a different valid approach still earn credit?",
          answer:
            "Yes. Because Evaliene evaluates semantic meaning and logical structure rather than rigid string matching, valid answers phrased or structured differently still receive fair credit.",
        },
        {
          num: "03",
          question: "How does partial credit work?",
          answer:
            "Each rubric criterion uses a 3-point partial credit scale (Full, Partial, or Insufficient). When core reasoning is sound despite a minor slip like a missing quote, students keep proportional credit.",
        },
        {
          num: "04",
          question: "Can evaluation results be reviewed and adjusted?",
          answer:
            "Always. Every score includes a written reasoning log per criterion. Instructors can inspect, approve, or manually override any score before releasing grades to students.",
        },
        {
          num: "05",
          question: "What types of assignments are supported?",
          answer:
            "Evaliene supports analytical essays, conceptual short-answer questions, and technical lab assignments including SQL queries, algorithms, and code snippets.",
        },
      ],
    },
    finalCta: {
      eyebrow: "Start evaluating",
      headlineLine1: "Bring academic grading",
      headlineLine2: "to a more",
      headlineEmphasis: "measurable standard.",
      subtext:
        "Configure your answer key and rubric in minutes. Experience essay and code evaluation that is faster, fairer, and always accountable.",
      primaryCta: "Start Free",
      secondaryCta: "Student Portal",
      indexLabel: "10 / START EVALUATING",
    },
    footer: {
      tagline: "Rubric-grounded academic grading with transparent reasoning logs.",
      productLabel: "Product",
      portalLabel: "Portals",
      links: {
        problem: "The Reality",
        solution: "Approach",
        workflow: "How It Works",
        intelligence: "Intelligence",
        workspace: "Workspace",
        lecturer: "Lecturer Studio",
        student: "Student Portal",
      },
      copyright: "© 2026 Evaliene · evaliene.id",
    },
  },
};
