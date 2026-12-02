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
      indexLabel: "",
      eyebrow: "Untuk dosen & pengajar",
      headlineLine1: "Koreksi Cerdas.",
      headlineLine2: "Nilai Tetap Adil.",
      subtext:
        "Nilai ratusan esai dan kodingan mahasiswa sesuai rubrik Anda—lengkap dengan alasan di balik setiap angka.",
      primaryCta: "Coba Workspace Dosen",
      secondaryCta: "Lihat Cara Kerja",
      trustLabel: "Satu ruang evaluasi. Standar penilaian tetap di tangan Anda.",
      pillars: ["RUBRIK ANDA", "KREDIT PARSIAL", "ALASAN JELAS", "SIAP DITINJAU"],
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
      eyebrow: "",
      headlineLine1: "Koreksi yang baik",
      headlineLine2: "bukan sekadar",
      headlineLine3Prefix: "memberi",
      headlineEmphasis: "angka.",
      introCopy:
        "Anda tidak hanya membaca kata—Anda menjaga keadilan di tengah tumpukan tugas yang terus berdatangan.",
      issues: [
        {
          number: "01",
          title: "120 jawaban. Minggu malam.",
          body: "Setiap jawaban butuh perhatian penuh, sementara waktu istirahat Anda terus tergerus.",
        },
        {
          number: "02",
          title: "Mahasiswa ke-1 vs ke-120.",
          body: "Menjaga standar tetap sama saat mata mulai lelah hampir mustahil dilakukan manual.",
        },
        {
          number: "03",
          title: "Salah satu kutip, masa nol?",
          body: "Logika mereka sudah benar, tapi kesalahan kecil sering memaksa nilai jatuh.",
        },
      ],
      closingLabel: "",
      closingStatement:
        "Anda tidak butuh alat yang menebak nilai. Anda butuh asisten yang mengikuti standar Anda.",
      closingMark: "",
    },
    solution: {
      eyebrow: "",
      headlineLine1: "Standar Anda.",
      headlineLine2: "Bukan tebakan",
      headlineEmphasis: "mesin.",
      introCopy: "",
      steps: [
        {
          label: "01",
          num: "01",
          title: "Kunci jawaban dari Anda.",
          body: "AI tidak pernah mengarang rubrik sendiri.",
          miniLabel: "",
          rows: [],
        },
        {
          label: "02",
          num: "02",
          title: "Kredit parsial yang manusiawi.",
          body: "Pemahaman yang tepat tetap dihargai meski ada salah ketik.",
          miniLabel: "",
          rows: [],
        },
        {
          label: "03",
          num: "03",
          title: "Keputusan akhir tetap Anda.",
          body: "Tinjau, setujui, atau ubah nilai sebelum mahasiswa melihatnya.",
          miniLabel: "",
          rows: [],
        },
      ],
      principleLabel: "",
      principleStatement:
        "Teknologi mempercepat kerjanya. Otoritas akademik tetap milik Anda.",
      principleNote: "",
    },
    howItWorks: {
      eyebrow: "",
      headlineLine1: "Dari tugas",
      headlineLine2: "menuju nilai",
      headlineLine3Prefix: "yang",
      headlineEmphasis: "tenang.",
      introCopy: "",
      stages: [
        {
          index: "01",
          num: "01",
          title: "Pasang rubrik sekali.",
          body: "Tentukan kunci jawaban dan bobot penilaian kelas Anda.",
          mockTitle: "",
          rows: [],
        },
        {
          index: "02",
          num: "02",
          title: "Biarkan Evaliene memeriksa.",
          body: "Ratusan esai dan kode dinilai konsisten dalam hitungan menit.",
          mockTitle: "",
          rows: [],
        },
        {
          index: "03",
          num: "03",
          title: "Cek alasan, lalu rilis.",
          body: "Lihat catatan per aspek dan pastikan semuanya sesuai hati nurani Anda.",
          mockTitle: "",
          scoreLabel: "",
          scoreNote: "",
        },
      ],
      bottomLabel: "",
      bottomStatement:
        "Koreksi selesai sebelum makan malam, tanpa rasa ragu.",
      bottomNote: "",
    },
    intelligence: {
      eyebrow: "",
      headlineLine1: "Bukan sekadar",
      headlineLine2: "benar atau",
      headlineEmphasis: "salah.",
      introCopy: "",
      rubricCard: {
        index: "01",
        title: "Rubric-Based",
        body: "Mengikuti bobot kriteria yang Anda tentukan.",
        specimenLabel: "",
        criteria: [],
      },
      partialCard: {
        index: "02",
        title: "Partial Credit",
        body: "Salah sintaks minor tidak langsung menjatuhkan nilai ke nol.",
        togglePartial: "",
        toggleBinary: "",
        answerLabel: "",
        answerCode: "",
        partialScore: "",
        partialNote: "",
        binaryScore: "",
        binaryNote: "",
      },
      dualCard: {
        index: "03",
        title: "Essay & Code",
        body: "Menilai makna argumen esai maupun logika query & kode.",
        specimenLabel: "",
        modes: [],
      },
      logCard: {
        index: "04",
        title: "Reasoning Log",
        body: "Setiap nilai hadir bersama alasan yang siap Anda audit.",
        specimenLabel: "",
        entries: [],
        footerStatus: "",
      },
      closingLabel: "",
      closingStatement:
        "Ketika mahasiswa bertanya mengapa nilainya sekian, Anda selalu punya jawabannya.",
      closingMark: "",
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
      indexLabel: "",
      eyebrow: "For lecturers & educators",
      headlineLine1: "Grade Smarter.",
      headlineLine2: "Stay Strictly Fair.",
      subtext:
        "Evaluate essays and code against your own rubric—complete with clear reasoning behind every score.",
      primaryCta: "Open Lecturer Studio",
      secondaryCta: "See how it works",
      trustLabel: "One grading workspace. Standards stay in your hands.",
      pillars: ["YOUR RUBRIC", "PARTIAL CREDIT", "CLEAR REASONING", "INSTRUCTOR REVIEW"],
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
      eyebrow: "",
      headlineLine1: "Fair grading",
      headlineLine2: "takes more than",
      headlineLine3Prefix: "giving",
      headlineEmphasis: "a number.",
      introCopy:
        "You are not just matching words—you are protecting fairness across stacks of submissions.",
      issues: [
        {
          number: "01",
          title: "120 scripts. Sunday night.",
          body: "Every answer deserves attention while your weekend keeps shrinking.",
        },
        {
          number: "02",
          title: "Script #1 vs script #120.",
          body: "Keeping the exact same standard when fatigue sets in is nearly impossible by hand.",
        },
        {
          number: "03",
          title: "One missing quote, zero points?",
          body: "The student understood the logic, yet minor slips often force an unfair zero.",
        },
      ],
      closingLabel: "",
      closingStatement:
        "You don't need an AI guessing grades. You need an assistant that follows your standard.",
      closingMark: "",
    },
    solution: {
      eyebrow: "",
      headlineLine1: "Your standard.",
      headlineLine2: "Never the AI's",
      headlineEmphasis: "guess.",
      introCopy: "",
      steps: [
        {
          label: "01",
          num: "01",
          title: "Grounded in your key.",
          body: "AI never invents its own grading criteria.",
          miniLabel: "",
          rows: [],
        },
        {
          label: "02",
          num: "02",
          title: "Humane partial credit.",
          body: "Sound understanding earns credit even with minor typos.",
          miniLabel: "",
          rows: [],
        },
        {
          label: "03",
          num: "03",
          title: "Final word is yours.",
          body: "Review, approve, or override any score before students see it.",
          miniLabel: "",
          rows: [],
        },
      ],
      principleLabel: "",
      principleStatement:
        "Technology speeds up the work. Academic authority stays with you.",
      principleNote: "",
    },
    howItWorks: {
      eyebrow: "",
      headlineLine1: "From inbox",
      headlineLine2: "to grounded",
      headlineLine3Prefix: "calm",
      headlineEmphasis: "grades.",
      introCopy: "",
      stages: [
        {
          index: "01",
          num: "01",
          title: "Set your rubric once.",
          body: "Define your answer key and criterion weights for the class.",
          mockTitle: "",
          rows: [],
        },
        {
          index: "02",
          num: "02",
          title: "Let Evaliene assess.",
          body: "Hundreds of essays and scripts graded consistently in minutes.",
          mockTitle: "",
          rows: [],
        },
        {
          index: "03",
          num: "03",
          title: "Check the log, release.",
          body: "Inspect per-criterion reasoning and publish with confidence.",
          mockTitle: "",
          scoreLabel: "",
          scoreNote: "",
        },
      ],
      bottomLabel: "",
      bottomStatement:
        "Grading done before dinner, without second-guessing.",
      bottomNote: "",
    },
    intelligence: {
      eyebrow: "",
      headlineLine1: "More than just",
      headlineLine2: "right or",
      headlineEmphasis: "wrong.",
      introCopy: "",
      rubricCard: {
        index: "01",
        title: "Rubric-Based",
        body: "Follows the exact criterion weights you set.",
        specimenLabel: "",
        criteria: [],
      },
      partialCard: {
        index: "02",
        title: "Partial Credit",
        body: "Minor syntax slips never wipe out a valid answer.",
        togglePartial: "",
        toggleBinary: "",
        answerLabel: "",
        answerCode: "",
        partialScore: "",
        partialNote: "",
        binaryScore: "",
        binaryNote: "",
      },
      dualCard: {
        index: "03",
        title: "Essay & Code",
        body: "Evaluates written arguments as well as SQL and code logic.",
        specimenLabel: "",
        modes: [],
      },
      logCard: {
        index: "04",
        title: "Reasoning Log",
        body: "Every score ships with written reasoning ready to audit.",
        specimenLabel: "",
        entries: [],
        footerStatus: "",
      },
      closingLabel: "",
      closingStatement:
        "Whenever a student asks why they earned a grade, you always have the answer.",
      closingMark: "",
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
