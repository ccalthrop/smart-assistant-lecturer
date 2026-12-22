import { Link } from "@inertiajs/react";
import "@/components/checkout/checkout.css";

interface PrivacyProps {
  locale?: "id" | "en";
}

export default function Privacy({ locale = "id" }: PrivacyProps) {
  const isEn = locale === "en";
  const homeHref = isEn ? "/en" : "/";

  return (
    <div className="evaliene-checkout-shell">
      <header className="evaliene-checkout-header">
        <Link href={homeHref} className="evaliene-checkout-brand" aria-label="Evaliene home">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect width="28" height="28" rx="7" fill="#111110" />
            <path
              d="M8.5 9.5H19.5M8.5 14H16M8.5 18.5H19.5"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>Evaliene</span>
        </Link>

        <div className="flex items-center gap-3">
          <Link
            href={isEn ? "/kebijakan-privasi" : "/en/privacy"}
            className="rounded-full border border-[#DEDBD2] bg-[#FBFAF8] px-3 py-1 font-mono text-[11px] font-semibold tracking-[0.06em] text-[#55594A] transition-colors hover:border-[#171715] hover:text-[#171715]"
          >
            {isEn ? "ID" : "EN"}
          </Link>
          <Link href={homeHref} className="evaliene-checkout-back">
            {isEn ? "← Back to Home" : "← Kembali ke Beranda"}
          </Link>
        </div>
      </header>

      <main className="evaliene-legal-main">
        {isEn ? (
          <article className="evaliene-legal-article">
            <div className="evaliene-checkout-eyebrow">Privacy Policy</div>
            <h1 className="evaliene-checkout-h1">Privacy Policy</h1>
            <p className="evaliene-checkout-sub">
              Applies to all educators, students, and visitors using Evaliene
              (evaliene.kromiatech.com). Updated: December 2026.
            </p>

            <h2>1. Information We Collect</h2>
            <ul>
              <li>
                <strong>Educator Account Data:</strong> Full name, email address, optional
                institution name, and—when signing in with Google—your Google account identifier
                (<code>sub</code>) and verified email address via standard OpenID scopes (
                <code>openid</code>, <code>email</code>, <code>profile</code>).
              </li>
              <li>
                <strong>Academic &amp; Grading Content:</strong> Assignment prompts, grading
                rubrics, reference answers, and student submissions (name, student ID/NIM/NIS,
                uploaded PDF/DOCX/code files, extracted text, scores, and educator override logs).
              </li>
              <li>
                <strong>Billing &amp; Transaction Metadata:</strong> Plan selection, invoice
                number, payment status, and buyer contact email processed via our payment partner
                (DOKU). Evaliene does not store credit card numbers or banking credentials.
              </li>
            </ul>

            <h2>2. How We Use Information</h2>
            <p>We use collected information strictly to:</p>
            <ul>
              <li>Authenticate educators and maintain active sessions.</li>
              <li>
                Extract text from submitted files and generate rubric-grounded evaluations and
                reasoning logs for the assigned educator.
              </li>
              <li>Track monthly/Pay-As-You-Go grading quotas and fulfill paid orders.</li>
              <li>Prevent abuse, enforce access isolation between educators, and resolve support requests.</li>
            </ul>

            <h2>3. Third-Party Processors &amp; Google User Data</h2>
            <p>
              Evaliene shares data only with essential infrastructure providers required to operate
              the service:
            </p>
            <ul>
              <li>
                <strong>AI Inference (Groq):</strong> Extracted submission text and rubric criteria
                are transmitted securely over HTTPS solely to compute rubric scores and feedback.
              </li>
              <li>
                <strong>Payment Processing (DOKU):</strong> Buyer name, email, and invoice totals
                are transmitted to process IDR payments.
              </li>
              <li>
                <strong>Google Sign-In:</strong> Google profile data is used exclusively for
                account authentication and linking. Evaliene does not sell Google user data, use it
                for advertising, or request access to Gmail, Drive, or Classroom without explicit
                consent.
              </li>
            </ul>

            <h2>4. Data Security &amp; Retention</h2>
            <p>
              Passwords are stored using strong one-way hashing, sessions use HTTP-only cookies over
              HTTPS, and access to assignments and student submissions is isolated per educator
              account. Account and grading records are retained while your account remains active or
              as required for billing reconciliation.
            </p>

            <h2>5. Your Rights &amp; Data Deletion</h2>
            <p>
              Educators and students may request access to, correction of, or permanent deletion of
              their personal data and submissions by emailing our privacy contact below. Verified
              deletion requests are fulfilled within 14 business days.
            </p>

            <h2>6. Contact &amp; Privacy Inquiries</h2>
            <p>For privacy questions or data deletion requests, contact:</p>
            <ul>
              <li>
                <strong>Data Controller:</strong> Evaliene (evaliene.kromiatech.com)
              </li>
              <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>
              </li>
              <li>
                <strong>WhatsApp / Phone:</strong>{" "}
                <a href="https://wa.me/6281224258870" target="_blank" rel="noopener noreferrer">
                  +62 812-2425-8870
                </a>
              </li>
              <li>
                <strong>Related Document:</strong>{" "}
                <Link href="/en/terms">Terms of Service &amp; Refund Policy</Link>
              </li>
            </ul>
          </article>
        ) : (
          <article className="evaliene-legal-article">
            <div className="evaliene-checkout-eyebrow">Kebijakan Privasi</div>
            <h1 className="evaliene-checkout-h1">Kebijakan Privasi Evaliene</h1>
            <p className="evaliene-checkout-sub">
              Berlaku bagi seluruh pengajar, pelajar, dan pengunjung layanan Evaliene
              (evaliene.kromiatech.com). Diperbarui: Desember 2026.
            </p>

            <h2>1. Data yang Kami Kumpulkan</h2>
            <ul>
              <li>
                <strong>Data Akun Pengajar:</strong> Nama lengkap, alamat email, nama institusi
                (opsional), serta—apabila masuk menggunakan Google—ID akun Google (<code>sub</code>)
                dan email terverifikasi melalui scope standar OpenID (<code>openid</code>,{" "}
                <code>email</code>, <code>profile</code>).
              </li>
              <li>
                <strong>Konten Akademik &amp; Penilaian:</strong> Deskripsi tugas, rubrik penilaian,
                kunci jawaban, serta jawaban pelajar (nama, NIM/NIS, berkas PDF/DOCX/kode yang
                diunggah, teks hasil ekstraksi, skor, dan log perubahan nilai oleh pengajar).
              </li>
              <li>
                <strong>Data Transaksi &amp; Pembayaran:</strong> Pilihan paket, nomor invoice,
                status pembayaran, dan email pemesan melalui mitra pembayaran resmi (DOKU).
                Evaliene tidak menyimpan nomor kartu kredit atau kredensial perbankan Anda.
              </li>
            </ul>

            <h2>2. Tujuan Penggunaan Data</h2>
            <p>Data yang dikumpulkan hanya digunakan untuk:</p>
            <ul>
              <li>Mengautentikasi akun pengajar dan menjaga sesi login tetap aman.</li>
              <li>
                Mengekstrak teks jawaban pelajar dan menghasilkan penilaian berbasis rubrik beserta
                log penalaran bagi pengajar terkait.
              </li>
              <li>Mengelola kuota koreksi bulanan / Pay-As-You-Go dan memproses pesanan berbayar.</li>
              <li>Menjaga isolasi data antar pengajar, mencegah penyalahgunaan, serta layanan dukungan.</li>
            </ul>

            <h2>3. Pemroses Pihak Ketiga &amp; Data Akun Google</h2>
            <p>
              Evaliene tidak pernah menjual data pengguna. Data hanya diproses melalui mitra
              infrastruktur inti yang dibutuhkan layanan:
            </p>
            <ul>
              <li>
                <strong>Inferensi AI (Groq):</strong> Teks jawaban dan kriteria rubrik dikirimkan
                melalui koneksi terenkripsi HTTPS semata-mata untuk menghitung skor dan umpan balik.
              </li>
              <li>
                <strong>Gateway Pembayaran (DOKU):</strong> Nama, email pemesan, dan nominal tagihan
                dikirim untuk memproses pembayaran dalam Rupiah (IDR).
              </li>
              <li>
                <strong>Google Sign-In:</strong> Data profil Google hanya dipakai untuk login dan
                penautan akun Evaliene. Kami tidak menggunakan data Google untuk iklan dan tidak
                meminta akses ke Gmail, Google Drive, atau Classroom.
              </li>
            </ul>

            <h2>4. Keamanan &amp; Penyimpanan Data</h2>
            <p>
              Kata sandi disimpan menggunakan hashing satu arah yang kuat, sesi dilindungi cookie
              HTTP-only di atas HTTPS, dan setiap tugas beserta jawaban pelajar terisolasi ketat
              untuk pengajar pemiliknya. Data disimpan selama akun aktif atau sesuai kebutuhan
              pencatatan transaksi.
            </p>

            <h2>5. Hak Pengguna &amp; Penghapusan Data</h2>
            <p>
              Pengajar maupun pelajar dapat mengajukan permintaan akses, koreksi, atau penghapusan
              permanen data pribadi dan berkas jawaban melalui email kontak di bawah. Permintaan
              yang terverifikasi diproses maksimal 14 hari kerja.
            </p>

            <h2>6. Kontak Privasi</h2>
            <p>Untuk pertanyaan privasi atau permintaan penghapusan data, hubungi kami melalui:</p>
            <ul>
              <li>
                <strong>Pengelola Data:</strong> Evaliene (evaliene.kromiatech.com)
              </li>
              <li>
                <strong>Email:</strong>{" "}
                <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>
              </li>
              <li>
                <strong>WhatsApp / Telepon:</strong>{" "}
                <a href="https://wa.me/6281224258870" target="_blank" rel="noopener noreferrer">
                  0812-2425-8870
                </a>
              </li>
              <li>
                <strong>Dokumen Terkait:</strong>{" "}
                <Link href="/syarat-ketentuan">
                  Syarat &amp; Ketentuan serta Kebijakan Pengembalian Dana
                </Link>
              </li>
            </ul>
          </article>
        )}
      </main>
    </div>
  );
}
