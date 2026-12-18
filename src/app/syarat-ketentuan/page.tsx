import type { Metadata } from "next";
import Link from "next/link";
import "@/components/checkout/checkout.css";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan serta Kebijakan Pengembalian Dana | Evaliene",
  description:
    "Syarat penggunaan layanan SaaS Evaliene, kebijakan pengembalian dana (refund), privasi data, dan kontak resmi.",
};

export default function TermsPage() {
  return (
    <div className="evaliene-checkout-shell">
      <header className="evaliene-checkout-header">
        <Link href="/" className="evaliene-checkout-brand" aria-label="Evaliene home">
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

        <Link href="/" className="evaliene-checkout-back">
          ← Kembali ke Beranda
        </Link>
      </header>

      <main className="evaliene-legal-main">
        <article className="evaliene-legal-article">
          <div className="evaliene-checkout-eyebrow">
            Dokumen Legal &amp; Kebijakan Layanan
          </div>
          <h1 className="evaliene-checkout-h1">
            Syarat &amp; Ketentuan serta Kebijakan Pengembalian Dana
          </h1>
          <p className="evaliene-checkout-sub">
            Berlaku untuk seluruh pengguna dan pemesan layanan Evaliene (
            evaliene.kromiatech.com). Diperbarui: Desember 2026.
          </p>

          <h2>1. Ketentuan Umum &amp; Deskripsi Layanan</h2>
          <p>
            Evaliene adalah platform Software-as-a-Service (SaaS) edukasi yang
            menyediakan alat bantu koreksi tugas esai, uraian, hitungan, dan koding
            berbasis rubrik pengajar disertai log penalaran. Dengan mengakses atau
            memesan layanan di situs ini, Anda menyetujui seluruh Syarat dan
            Ketentuan yang berlaku.
          </p>

          <h2>2. Pemberian Lisensi &amp; Hak Kekayaan Intelektual</h2>
          <p>
            Setelah pembayaran terkonfirmasi, Evaliene memberikan lisensi akses
            non-eksklusif dan tidak dapat dipindahtangankan sesuai kuota paket yang
            dipilih. Seluruh perangkat lunak, antarmuka, merek dagang, dan materi
            platform merupakan milik Evaliene dan dilindungi hukum hak cipta di
            Indonesia.
          </p>

          <h2>3. Harga &amp; Mata Uang Transaksi (Rupiah / IDR)</h2>
          <p>
            Seluruh transaksi pembelian paket langganan maupun paket kredit{" "}
            <em>Pay-As-You-Go</em> di wilayah Indonesia diproses menggunakan mata uang{" "}
            <strong>Rupiah (IDR)</strong> langsung di halaman pembayaran resmi
            Evaliene tanpa dialihkan ke situs pihak ketiga yang tidak sah. Harga
            paket dapat disesuaikan sewaktu-waktu dengan pemberitahuan pada halaman
            harga.
          </p>

          <h2>4. Kebijakan Pengembalian Dana (Refund) &amp; Pembatalan</h2>
          <p>
            Karena Evaliene menyediakan produk perangkat lunak digital berbasis kuota
            komputasi, ketentuan pengembalian dana berlaku sebagai berikut:
          </p>
          <ul>
            <li>
              <strong>Kesalahan Transaksi atau Tagihan Ganda:</strong> Pengembalian
              dana penuh (100%) diberikan apabila terjadi pendebitan ganda atau
              kesalahan sistem pembayaran, diajukan maksimal 7 hari kalender setelah
              tanggal transaksi.
            </li>
            <li>
              <strong>Paket Belum Digunakan:</strong> Pembatalan dan pengembalian
              dana dapat diajukan dalam waktu 7 hari kalender sejak pembelian selama
              kuota submisi pada periode tersebut belum terpakai.
            </li>
            <li>
              <strong>Paket Sudah Digunakan / Kredit Pay-As-You-Go Terpakai:</strong>{" "}
              Kuota yang sudah digunakan tidak dapat diuangkan kembali, namun sisa
              kredit <em>Pay-As-You-Go</em> tetap berlaku hingga 12 bulan sejak
              pembelian.
            </li>
            <li>
              <strong>Pembatalan Langganan Berkala:</strong> Pengguna dapat
              membatalkan perpanjangan otomatis kapan saja sebelum tanggal siklus
              berikutnya; akses tetap aktif hingga akhir periode berjalan.
            </li>
          </ul>
          <p>
            Permohonan pengembalian dana diproses dalam 5–14 hari kerja setelah
            verifikasi dengan menyertakan nomor pesanan ke email kontak resmi di
            bawah.
          </p>

          <h2>5. Privasi &amp; Keamanan Data</h2>
          <p>
            Data pemesan, kunci jawaban, serta jawaban pelajar hanya digunakan untuk
            keperluan pemrosesan pesanan dan evaluasi akademik pengguna. Evaliene
            tidak menjual atau menyebarluaskan data pengguna kepada pihak ketiga di
            luar pemrosesan pembayaran dan infrastruktur resmi.
          </p>

          <h2>6. Hukum yang Berlaku</h2>
          <p>
            Syarat dan Ketentuan ini tunduk dan ditafsirkan berdasarkan hukum yang
            berlaku di Negara Kesatuan Republik Indonesia.
          </p>

          <h2>7. Kontak Bisnis Resmi</h2>
          <p>
            Untuk pertanyaan produk, verifikasi pembayaran, atau pengajuan
            pengembalian dana, hubungi kami melalui:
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
              <a
                href="https://wa.me/6281224258870"
                target="_blank"
                rel="noopener noreferrer"
              >
                0812-2425-8870
              </a>
            </li>
          </ul>
        </article>
      </main>
    </div>
  );
}
