import { Link } from "@inertiajs/react";
import "@/components/checkout/checkout.css";

interface TermsProps {
  locale?: "id" | "en";
}

export default function Terms({ locale = "id" }: TermsProps) {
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
            href={isEn ? "/syarat-ketentuan" : "/en/terms"}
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
            <div className="evaliene-checkout-eyebrow">Legal &amp; Service Policy</div>
            <h1 className="evaliene-checkout-h1">Terms of Service &amp; Refund Policy</h1>
            <p className="evaliene-checkout-sub">
              Applies to all users and subscribers of Evaliene (evaliene.kromiatech.com).
              Updated: December 2026.
            </p>

            <h2>1. General Terms &amp; Service Description</h2>
            <p>
              Evaliene is an educational Software-as-a-Service (SaaS) platform providing
              rubric-grounded automated grading for essays, problem sets, and code with
              transparent Chain-of-Thought reasoning logs. By accessing or ordering services on
              this site, you agree to these Terms of Service.
            </p>

            <h2>2. License Grant &amp; Intellectual Property</h2>
            <p>
              Upon confirmed payment, Evaliene grants a non-exclusive, non-transferable license
              according to the quota of your selected plan. All software, interfaces, trademarks,
              and platform materials remain the intellectual property of Evaliene under
              Indonesian copyright law.
            </p>

            <h2>3. Pricing &amp; Transaction Currency (IDR)</h2>
            <p>
              All subscription and <em>Pay-As-You-Go</em> credit purchases in Indonesia are
              processed in <strong>Indonesian Rupiah (IDR)</strong> directly on Evaliene&apos;s
              official checkout page without redirecting to unauthorized third-party websites.
              Pricing may be updated with prior notice on the pricing page.
            </p>

            <h2>4. Refund &amp; Cancellation Policy</h2>
            <p>
              Because Evaliene delivers digital compute-based grading quotas, refunds are governed
              as follows:
            </p>
            <ul>
              <li>
                <strong>Duplicate Charge or Payment Error:</strong> A full (100%) refund is
                issued for accidental double billing or gateway errors when requested within 7
                calendar days of the transaction.
              </li>
              <li>
                <strong>Unused Plan:</strong> Cancellations and full refunds may be requested
                within 7 calendar days of purchase provided zero submission credits in that
                period have been consumed.
              </li>
              <li>
                <strong>Used Quotas / Pay-As-You-Go Credits:</strong> Consumed grading credits
                are non-refundable; remaining <em>Pay-As-You-Go</em> credits stay valid for 12
                months from purchase.
              </li>
              <li>
                <strong>Recurring Subscriptions:</strong> You may cancel automatic renewal at any
                time before the next billing cycle; access remains active until the end of the
                paid period.
              </li>
            </ul>
            <p>
              Approved refund requests are processed within 5–14 business days after order
              verification via our official contact email below.
            </p>

            <h2>5. Privacy &amp; Data Security</h2>
            <p>
              Order information, educator rubrics, reference materials, and student submissions
              are used strictly for order fulfillment and academic evaluation. Full details on data
              handling and Google Sign-In are available in our{" "}
              <Link href="/en/privacy">Privacy Policy</Link>.
            </p>

            <h2>6. Governing Law</h2>
            <p>
              These Terms of Service are governed by and construed in accordance with the laws of
              the Republic of Indonesia.
            </p>

            <h2>7. Official Business Contacts</h2>
            <p>For product inquiries, billing verification, or refund requests, contact us at:</p>
            <ul>
              <li>
                <strong>Brand / Service:</strong> Evaliene
              </li>
              <li>
                <strong>Official Website:</strong> https://evaliene.kromiatech.com
              </li>
              <li>
                <strong>Support &amp; Billing Email:</strong>{" "}
                <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>
              </li>
              <li>
                <strong>Business WhatsApp / Phone:</strong>{" "}
                <a href="https://wa.me/6281224258870" target="_blank" rel="noopener noreferrer">
                  +62 812-2425-8870
                </a>
              </li>
            </ul>
          </article>
        ) : (
          <article className="evaliene-legal-article">
            <div className="evaliene-checkout-eyebrow">
              Dokumen Legal &amp; Kebijakan Layanan
            </div>
            <h1 className="evaliene-checkout-h1">
              Syarat &amp; Ketentuan serta Kebijakan Pengembalian Dana
            </h1>
            <p className="evaliene-checkout-sub">
              Berlaku untuk seluruh pengguna dan pemesan layanan Evaliene
              (evaliene.kromiatech.com). Diperbarui: Desember 2026.
            </p>

            <h2>1. Ketentuan Umum &amp; Deskripsi Layanan</h2>
            <p>
              Evaliene adalah platform Software-as-a-Service (SaaS) edukasi yang menyediakan alat
              bantu koreksi tugas esai, uraian, hitungan, dan koding berbasis rubrik pengajar
              disertai log penalaran. Dengan mengakses atau memesan layanan di situs ini, Anda
              menyetujui seluruh Syarat dan Ketentuan yang berlaku.
            </p>

            <h2>2. Pemberian Lisensi &amp; Hak Kekayaan Intelektual</h2>
            <p>
              Setelah pembayaran terkonfirmasi, Evaliene memberikan lisensi akses non-eksklusif
              dan tidak dapat dipindahtangankan sesuai kuota paket yang dipilih. Seluruh
              perangkat lunak, antarmuka, merek dagang, dan materi platform merupakan milik
              Evaliene dan dilindungi hukum hak cipta di Indonesia.
            </p>

            <h2>3. Harga &amp; Mata Uang Transaksi (Rupiah / IDR)</h2>
            <p>
              Seluruh transaksi pembelian paket langganan maupun paket kredit{" "}
              <em>Pay-As-You-Go</em> di wilayah Indonesia diproses menggunakan mata uang{" "}
              <strong>Rupiah (IDR)</strong> langsung di halaman pembayaran resmi Evaliene tanpa
              dialihkan ke situs pihak ketiga yang tidak sah. Harga paket dapat disesuaikan
              sewaktu-waktu dengan pemberitahuan pada halaman harga.
            </p>

            <h2>4. Kebijakan Pengembalian Dana (Refund) &amp; Pembatalan</h2>
            <p>
              Karena Evaliene menyediakan produk perangkat lunak digital berbasis kuota
              komputasi, ketentuan pengembalian dana berlaku sebagai berikut:
            </p>
            <ul>
              <li>
                <strong>Kesalahan Transaksi atau Tagihan Ganda:</strong> Pengembalian dana penuh
                (100%) diberikan apabila terjadi pendebitan ganda atau kesalahan sistem
                pembayaran, diajukan maksimal 7 hari kalender setelah tanggal transaksi.
              </li>
              <li>
                <strong>Paket Belum Digunakan:</strong> Pembatalan dan pengembalian dana dapat
                diajukan dalam waktu 7 hari kalender sejak pembelian selama kuota submisi pada
                periode tersebut belum terpakai.
              </li>
              <li>
                <strong>Paket Sudah Digunakan / Kredit Pay-As-You-Go Terpakai:</strong> Kuota
                yang sudah digunakan tidak dapat diuangkan kembali, namun sisa kredit{" "}
                <em>Pay-As-You-Go</em> tetap berlaku hingga 12 bulan sejak pembelian.
              </li>
              <li>
                <strong>Pembatalan Langganan Berkala:</strong> Pengguna dapat membatalkan
                perpanjangan otomatis kapan saja sebelum tanggal siklus berikutnya; akses tetap
                aktif hingga akhir periode berjalan.
              </li>
            </ul>
            <p>
              Permohonan pengembalian dana diproses dalam 5–14 hari kerja setelah verifikasi
              dengan menyertakan nomor pesanan ke email kontak resmi di bawah.
            </p>

            <h2>5. Privasi &amp; Keamanan Data</h2>
            <p>
              Data pemesan, kunci jawaban, serta jawaban pelajar hanya digunakan untuk keperluan
              pemrosesan pesanan dan evaluasi akademik pengguna. Rincian lengkap pengelolaan data
              dan akun Google tersedia di{" "}
              <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>.
            </p>

            <h2>6. Hukum yang Berlaku</h2>
            <p>
              Syarat dan Ketentuan ini tunduk dan ditafsirkan berdasarkan hukum yang berlaku di
              Negara Kesatuan Republik Indonesia.
            </p>

            <h2>7. Kontak Bisnis Resmi</h2>
            <p>
              Untuk pertanyaan produk, verifikasi pembayaran, atau pengajuan pengembalian dana,
              hubungi kami melalui:
            </p>
            <ul>
              <li>
                <strong>Brand / Layanan:</strong> Evaliene
              </li>
              <li>
                <strong>Website Resmi:</strong> https://evaliene.kromiatech.com
              </li>
              <li>
                <strong>Email Layanan &amp; Billing:</strong>{" "}
                <a href="mailto:reyvan.evann@gmail.com">reyvan.evann@gmail.com</a>
              </li>
              <li>
                <strong>WhatsApp / Telepon Bisnis:</strong>{" "}
                <a href="https://wa.me/6281224258870" target="_blank" rel="noopener noreferrer">
                  0812-2425-8870
                </a>
              </li>
            </ul>
          </article>
        )}
      </main>
    </div>
  );
}
