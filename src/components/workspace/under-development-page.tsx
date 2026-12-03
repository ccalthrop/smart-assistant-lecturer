import Link from "next/link";
import "./under-development-page.css";

interface UnderDevelopmentPageProps {
  role: "dosen" | "mahasiswa";
}

const CONTENT = {
  dosen: {
    eyebrow: "Workspace Dosen · Dalam Pengembangan",
    headlineStart: "Ruang kerja dosen",
    headlineEmphasis: "sedang disiapkan.",
    description:
      "Kami sedang merampungkan skema database rubrik, autentikasi institusi, serta alur validasi & ekspor agar seluruh penilaian siap diaudit.",
    steps: [
      { idx: "01", title: "Skema Rubrik & Kunci Jawaban", status: "Tahap Aktif", active: true },
      { idx: "02", title: "Antrean Validasi & Override Dosen", status: "Berikutnya", active: false },
      { idx: "03", title: "Ekspor SIAKAD, CSV & Jejak Audit", status: "Segera", active: false },
    ],
    altHref: "/mahasiswa",
    altLabel: "Lihat Portal Mahasiswa",
    previewUrl: "evaliene.id/dosen",
    previewTitle: "Basis Data · IF-2104",
    previewSub: "Pratinjau struktur workspace penilaian dosen",
    previewBadge: "Schema Rollout",
    previewRows: [
      { title: "Rubrik 3-Poin & Kredit Parsial", sub: "Bobot dan toleransi sintaks per aspek", tag: "Terjadwal" },
      { title: "Antrean Review Kasus Batas", sub: "Validasi skor dengan alasan tercatat", tag: "Terjadwal" },
      { title: "Rekap Nilai Siap Rilis", sub: "Format CSV, SIAKAD, dan PDF", tag: "Terjadwal" },
    ],
    previewFootLeft: "STATUS: PEMBANGUNAN SKEMA",
    previewFootRight: "v1.0-alpha",
  },
  mahasiswa: {
    eyebrow: "Portal Mahasiswa · Dalam Pengembangan",
    headlineStart: "Portal umpan balik",
    headlineEmphasis: "sedang dirakit.",
    description:
      "Mahasiswa akan segera dapat mengumpulkan jawaban tugas dan melihat rincian skor per aspek rubrik beserta saran perbaikan langsung di sini.",
    steps: [
      { idx: "01", title: "Pengumpulan Jawaban & Kode", status: "Tahap Aktif", active: true },
      { idx: "02", title: "Rincian Skor per Aspek Rubrik", status: "Berikutnya", active: false },
      { idx: "03", title: "Saran Perbaikan Terstruktur", status: "Segera", active: false },
    ],
    altHref: "/dosen",
    altLabel: "Lihat Workspace Dosen",
    previewUrl: "evaliene.id/mahasiswa",
    previewTitle: "Hasil Evaluasi Tugas",
    previewSub: "Pratinjau struktur portal umpan balik mahasiswa",
    previewBadge: "Schema Rollout",
    previewRows: [
      { title: "Struktur & Logika Jawaban", sub: "Penilaian adil sesuai rubrik dosen", tag: "Terjadwal" },
      { title: "Catatan Kekurangan Spesifik", sub: "Bagian yang perlu diperbaiki ditandai jelas", tag: "Terjadwal" },
      { title: "Status Persetujuan Dosen", sub: "Nilai dirilis setelah ditinjau pengajar", tag: "Terjadwal" },
    ],
    previewFootLeft: "STATUS: PEMBANGUNAN SKEMA",
    previewFootRight: "v1.0-alpha",
  },
} as const;

export function UnderDevelopmentPage({ role }: UnderDevelopmentPageProps) {
  const data = CONTENT[role];

  return (
    <div className="evaliene-dev-shell">
      <header className="evaliene-dev-header">
        <Link href="/" className="evaliene-dev-brand" aria-label="Evaliene home">
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="7" fill="#f6f4ee" />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
              stroke="#141412"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>Evaliene</span>
        </Link>

        <div className="evaliene-dev-pill-status">
          <span className="evaliene-dev-pill-dot" aria-hidden="true" />
          <span>Dalam Pengembangan</span>
        </div>
      </header>

      <main className="evaliene-dev-main">
        <div>
          <div className="evaliene-dev-eyebrow">{data.eyebrow}</div>
          <h1 className="evaliene-dev-h1">
            {data.headlineStart}
            <br />
            <em>{data.headlineEmphasis}</em>
          </h1>
          <p className="evaliene-dev-copy">{data.description}</p>

          <div className="evaliene-dev-roadmap">
            {data.steps.map((step) => (
              <div key={step.idx} className="evaliene-dev-step">
                <div className="evaliene-dev-step-left">
                  <span className="evaliene-dev-step-idx">{step.idx}</span>
                  <span className="evaliene-dev-step-title">{step.title}</span>
                </div>
                <span
                  className={`evaliene-dev-step-badge ${step.active ? "active" : ""}`}
                >
                  {step.status}
                </span>
              </div>
            ))}
          </div>

          <div className="evaliene-dev-actions">
            <Link href="/" className="evaliene-dev-btn-primary">
              <span aria-hidden="true">←</span> Kembali ke Beranda
            </Link>
            <Link href={data.altHref} className="evaliene-dev-btn-secondary">
              {data.altLabel} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <aside className="evaliene-dev-preview" aria-label={data.previewTitle}>
          <div className="evaliene-dev-preview-bar">
            <span className="evaliene-dev-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>{data.previewUrl}</span>
          </div>

          <div className="evaliene-dev-preview-head">
            <div>
              <div className="evaliene-dev-preview-title">{data.previewTitle}</div>
              <div className="evaliene-dev-preview-sub">{data.previewSub}</div>
            </div>
            <span className="evaliene-dev-preview-chip">{data.previewBadge}</span>
          </div>

          <div className="evaliene-dev-skeleton-list">
            {data.previewRows.map((row) => (
              <div key={row.title} className="evaliene-dev-skeleton-row">
                <div>
                  <b>{row.title}</b>
                  <small>{row.sub}</small>
                </div>
                <span className="evaliene-dev-skeleton-tag">{row.tag}</span>
              </div>
            ))}
          </div>

          <div className="evaliene-dev-preview-foot">
            <span>{data.previewFootLeft}</span>
            <span>{data.previewFootRight}</span>
          </div>
        </aside>
      </main>
    </div>
  );
}
