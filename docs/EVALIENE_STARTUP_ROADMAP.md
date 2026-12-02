# Evaliene (`evaliene.id` / `evaliene.com`) — Startup Product Roadmap

Transformasi dari riset *Smart Assistant Lecturer (SAL)* menjadi platform SaaS penilaian esai & praktikum koding berbasis AI dengan **Knowledge Grounding**, **3-Point Partial Credit**, dan **Chain-of-Thought Transparency**.

## Urutan Eksekusi Resmi

### Fase 1: Brand Positioning, i18n (`id` + `/en`), & Landing Page SaaS
- Rebranding UI dari demo tugas akhir menjadi **Evaliene**.
- Dukungan dwi-bahasa: `/` (Bahasa Indonesia) dan `/en` (English) melalui shared dictionary + modular landing components.
- Halaman landing page high-conversion:
  1. Hero + Value Proposition ("Koreksi 50 Esai & Tugas Praktikum dalam Hitungan Detik") + Dual CTA (Pengajar & Mahasiswa).
  2. Interactive Grading Showcase (bukti konkret *Binary Scoring* vs *Evaliene Partial Credit + CoT Reasoning*).
  3. Academic & Empirical Proof (MAE turun -70,3%, Kendall's Tau 0,7724).
  4. Use Cases (SQL/DBMS, Algoritma & Pseudocode, Pemrograman Web, Esai Konseptual).
  5. Pricing Tiers (Starter Gratis, Pro Pengajar, Institusi/Prodi) + FAQ.

### Fase 2: Multi-Tenant Auth, Roles & Workspace Isolasi (Supabase Auth + RLS)
- Halaman `/login`, `/register`, serta aktifkan `src/middleware.ts`.
- Role-based access: `lecturer` vs `student`.
- Tabel baru: `profiles`, `courses` (dengan `join_code` unik 6 karakter), `course_enrollments`.
- Row Level Security (RLS) ketat di Supabase agar data antar-dosen & antar-mahasiswa terisolasi penuh.

### Fase 3: End-to-End Business Flow Overhaul
- **Pengajar:** Buat Kelas -> Bagikan Kode/Link ke WA -> Buat Tugas (Draft/Published, `due_date` aktif, opsi tahan nilai sebelum ACC) -> Split-pane Validation Queue (Next/Prev student) -> Export siap SIAKAD.
- **Mahasiswa:** Gabung Kelas pakai kode -> Dashboard tugas & status deadline -> Submit jawaban -> Hasil & Feedback Formatif (isolasi kunci jawaban dosen).

### Fase 4: Production Safeguards & Monetization
- Kuota koreksi AI per paket (`monthly_quota_used`), rate limiting `/api/submit` & `/api/grade`, integrasi antrean asynchronous (`worker.ts`), dan payment gateway saat validasi user berbayar dimulai.
