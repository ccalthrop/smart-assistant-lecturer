# Evaliene — Product Requirements Document (MVP)

**Version:** 1.0 (MVP)  
**Target Domain:** `https://evaliene.kromiatech.com`  
**Stack:** Laravel for Rust (`0.4`) · Inertia v3 (React + TypeScript + Tailwind v4) · Neon PostgreSQL (prod) / SQLite WAL (dev) · Groq LLM · DOKU Payment Gateway

---

## 1. Product Goal

Evaliene membantu **pengajar** (dosen, guru SMA/SMK, asisten dosen, tutor bimbel) menilai jawaban esai dan kode secara cepat, konsisten, dan transparan menggunakan *Knowledge Grounding* serta skema *partial credit* 3-titik (`0 / 50 / 100`) — sambil tetap mempertahankan kendali penuh manusia (*human-in-the-loop*) sebelum nilai akhir diekspor ke SIAKAD/Excel.

---

## 2. Target Users & Account Model

| Aktor | Perlu Akun? | Cara Akses |
| :--- | :--- | :--- |
| **Pengajar** (Dosen, Guru, Asdos, Tutor) | **Ya** | Daftar/Masuk via **Google Sign-In** (`@gmail.com`, `belajar.id`, `.ac.id`) atau Email + Password |
| **Pelajar** (Mahasiswa, Siswa) | **Tidak (MVP)** | Langsung buka **link publik tugas** (`/mahasiswa?tugas={id}` atau `/en/student?tugas={id}`), isi identitas (Nama + NIM/NIS), unggah jawaban |

### Keputusan Produk MVP
- **Zero-Friction untuk Pelajar:** Pelajar tidak perlu registrasi/login agar adopsi satu kelas (40–100 orang) tidak terhambat lupa sandi atau verifikasi email.
- **Semua akun baru berstatus `educator`.** Role `student` disimpan di skema database untuk kebutuhan Fase 2 (riwayat nilai lintas semester & verifikasi email kampus), tetapi tidak ditampilkan di formulir pendaftaran MVP.
- **OAuth Tunggal (Google):** Google Sign-In dipilih sebagai satu-satunya penyedia login sosial di MVP karena mencakup mayoritas akun pendidikan Indonesia (`belajar.id`, Google Workspace `.ac.id`, dan `@gmail.com`). Microsoft 365/Entra dijadwalkan untuk Fase 2 (B2B institusi).

---

## 3. Core Business Flow (End-to-End)

1. **Onboarding Pengajar**
   - Pengajar masuk via Google atau mendaftar dengan email.
   - Sistem otomatis membuat dompet kredit (`CreditWallet`) dengan kuota **120 koreksi gratis / bulan** (paket `Free`).
   - Jika email pengajar sudah pernah membayar paket sebelum daftar, order berstatus `PAID` otomatis diklaim ke dompet kreditnya.

2. **Pembuatan Tugas, Kelas Opsional & Duplikasi Lintas Semester**
   - Pengajar membuat tugas secara langsung (*zero-friction*, tanpa wajib membuat kelas terlebih dahulu) dengan minimal 1 kriteria rubrik berjumlah **100%**.
   - Secara opsional (*Apple Notes Optional Container*), tugas dapat dikelompokkan ke dalam **Kelas** (mis. `Basis Data IF-2A · 2026/2027`) langsung dari form pembuatan tugas untuk memunculkan **Rekap Nilai Kelas (CSV 1 semester)** dan arsip per periode.
   - Untuk kelas paralel atau tahun ajaran baru, pengajar dapat menggunakan aksi **Duplikasi** (`/dosen/buat-tugas?salin={id}`) agar soal, kunci jawaban, dan rubrik 100% terisi otomatis sebagai tugas baru dengan tautan baru — sehingga submisi antar kelas/tahun tidak pernah tercampur.

3. **Pengumpulan Jawaban Publik**
   - Pelajar membuka tautan tugas, mengisi Nama + NIM/NIS, lalu mengunggah berkas (`.pdf`, `.docx`, atau teks/kode sumber).
   - Sistem mengekstrak teks dokumen di server dan menyimpannya sebagai `Submission`.

4. **Penilaian AI & Validasi Pengajar**
   - Setiap pengumpulan yang dinilai memotong **1 kredit** dari saldo pengajar (prioritas: kuota bulanan terlebih dahulu, lalu saldo `Pay-As-You-Go`).
   - Mesin AI (Groq) menilai tiap kriteria rubrik pada skala 3-titik (`0`, `50`, `100`) disertai log penalaran (*Chain-of-Thought*).
   - Pengajar meninjau hasil di `/dosen/validasi/{submission}`, dapat mengubah (*override*) skor kriteria jika perlu (tercatat di `AuditLog`), lalu mengunci status menjadi **Tervalidasi**.
   - Pengajar mengekspor rekap nilai kelas dalam format **CSV (UTF-8 BOM, aman dari formula injection)** melalui `/dosen/ekspor`.

5. **Monetisasi (DOKU Checkout)**
   - **Gratis:** 120 koreksi/bulan (reset bulanan).
   - **Pro (Rp79.000 / bulan):** 500 koreksi/bulan.
   - **Pay-As-You-Go (Rp29.000):** +250 kredit tambahan, aktif 6 bulan, tanpa langganan rutin.
   - Pembayaran diproses melalui DOKU Checkout (`/api/doku/checkout`) dan diverifikasi via webhook HMAC-SHA256 (`/api/doku/notification`).

---

## 4. Scope Boundaries

### In Scope (MVP — Live)
- Landing page dwibahasa (`/` & `/en`), Syarat & Ketentuan (`/syarat-ketentuan` & `/en/terms`), Checkout (`/checkout` & `/en/checkout`).
- Autentikasi Pengajar: Email/Password + **Google Sign-In** (`/auth/google/redirect`, `/auth/google/callback`), tanpa opsi daftar sebagai Pelajar.
- Workspace Pengajar: KPI ringkas, manajemen tugas & status, builder rubrik 100%, review/override skor per kriteria, ekspor CSV.
- Portal Pelajar Publik: pengumpulan dokumen/teks tanpa login & halaman rincian hasil (`/mahasiswa/hasil/{submission}`).
- Dompet kredit, pembayaran DOKU, dan auto-deploy CI/CD ke VPS + Neon PostgreSQL.

### Out of Scope (Post-MVP / Fase 2)
- Akun & dashboard riwayat nilai untuk Pelajar.
- Microsoft Entra / Office 365 SSO untuk B2B kampus.
- Pembatasan 1x submit per NIM per tugas & fitur *blind-release* (nilai baru terlihat pelajar setelah divalidasi pengajar).
- Integrasi langsung LMS (Moodle / Google Classroom / Canvas).
- Manajemen tim pengajar / multi-asdos dalam 1 kelas.

---

## 5. Success Metrics (MVP)
- **Activation:** Pengajar berhasil membuat 1 tugas + rubrik 100% dalam `< 3 menit` sejak login pertama.
- **Completion:** Pelajar dapat mengunggah jawaban tanpa login dalam `< 30 detik`.
- **Trust:** Rata-rata deviasi antara skor awal AI dan skor final setelah *override* pengajar `< 10 poin`.
- **Reliability:** Waktu respons halaman `< 300ms` (p95) dengan jejak memori server `< 50 MB` RAM.
