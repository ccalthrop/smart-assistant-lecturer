# DOKUMEN REVISI FINAL PENGUJI 1 (PAK AHMAD) & PENGUJI 2 (BU DINA)

File Target: docs/06_revisi_sidang_akhir/07_REVISI_FINAL_PENGUJI_1_DAN_2.md  
Dokumen Word yang Diperbarui: reyvan final.docx (di root repositori sal/)  
Penyusun: M. Reyvan Purnama (NIM: 220102043)  

---

## 📋 DAFTAR MATRIKS PERBAIKAN REVISI PENGUJI

### A. Dosen Penguji 1: Pak Ahmad
| No | Catatan Revisi Penguji 1 | Status | Tindakan & Lokasi Perbaikan |
| :-: | :--- | :-: | :--- |
| 1 | **Kesimpulan tidak perlu membahas iterasi** | Selesai | Seluruh istilah "iterasi 1", "iterasi 2", dan "metode prototyping" di BAB V Kesimpulan dihapus total. Kesimpulan difokuskan murni pada hasil perancangan sistem dan evaluasi skema parameter penilaian (Binary Scoring vs 3-Point Partial Credit Rubric + CoT). |
| 2 | **Iterasi yang dimaksud bukan iterasi sistem, melainkan perubahan nilai parameter** | Selesai | Direvisi di seluruh naskah (Abstrak, Pendahuluan P207, Bab 3.1 P393, Bab 4, dan Bab 5). Transisi penilaian dijelaskan secara ilmiah sebagai *variasi eksperimen skema parameter penilaian (rubrik)*, bukan iterasi perangkat lunak. |

### B. Dosen Penguji 2: Bu Dina
| No | Catatan Revisi Penguji 2 | Status | Tindakan & Lokasi Perbaikan |
| :-: | :--- | :-: | :--- |
| 1 | **Subbab 2.8 judulnya sebaiknya bukan User Acceptance Testing (UAT) tetapi Evaluasi Kinerja Sistem** | Selesai | Judul Subbab 2.8 diubah menjadi **Evaluasi Kinerja Sistem** karena UAT berfungsi memvalidasi kebutuhan pengguna, sedangkan metrik Kendall's Tau dan MAE berfungsi menguji akurasi dan keselarasan performa inferensi AI. |
| 2 | **Gambar Use Case Diagram tidak sesuai standar** | Selesai | Dibuat ulang mengikuti standar baku **UML 2.5**: Aktor menggunakan simbol *Stick Figure*, batas sistem (*System Boundary*) berbentuk satu kotak persegi panjang tanpa *nested sub-boxes*, Use Case berbentuk oval elips, garis asosiasi solid tanpa panah. Gambar dipindahkan dari Subbab 3.2 ke **Subbab 3.3.1 (Perancangan Sistem)**. |
| 3 | **Gambar 3.3 Entity Relationship Diagram tidak ada** | Selesai | ERD Supabase resolusi tinggi (5 tabel relasional: `assignments`, `rubrics`, `submissions`, `rubric_scores`, `grading_jobs` dengan notasi PK/FK dan kardinalitas 1:N) telah disisipkan pada Subbab 3.3.4 (Gambar 3.10) lengkap dengan kamus data. |
| 4 | **Activity diagram untuk setiap usecase belum ada** | Selesai | Ditambahkan Subbab baru **3.3.2 Perancangan Activity Diagram** memuat 7 Activity Diagram standar UML 2.5 (*Initial Node*, *Action State*, *Decision Diamond*, *Final Node*, dan *Swimlanes* Aktor vs Sistem) untuk seluruh Use Case. |
| 5 | **Judul sequence diagram harus sesuai usecase bukan sequence diagram 1 dst** | Selesai | Seluruh judul Sequence Diagram diubah menjadi nama spesifik Use Case: (1) *Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding*, (2) *Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI*, dan (3) *Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen*. |
| 6 | **Judul Gambar 4.5 grafik Perbandingan Performa Iterasi Prototyping** | Selesai | Grafik digenerate ulang dengan judul akademik **"Perbandingan Performa Evaluasi Modul AI Berdasarkan Skema Parameter Penilaian"** (sumbu X: *Skema Baseline* vs *Skema Partial Credit*). Judul caption diubah menjadi **Gambar 4.5 Grafik Perbandingan Performa Skema Parameter Penilaian AI (Binary Scoring vs 3-Point Partial Credit)**. |
| 7 | **Pemilihan kata "Penjungkirbalikan Peringkat Logika Mahasiswa" kurang tepat** | Selesai | Istilah informal tersebut diganti menjadi istilah ilmiah baku: **"Inversi Hirarki Peringkat Logika Mahasiswa (Faktor Penyebab Rendahnya Nilai Kendall's Tau-b)"**. |
| 8 | **Di lampiran tidak disebutkan pasangan Discordant Pairs** | Selesai | Ditambahkan **Lampiran 3: Matriks Analisis 28 Pasangan Discordant Pairs (Q = 28) Hasil Komputasi Kendall’s Tau-b** lengkap dengan tabel komparasi nilai Dosen vs AI, NIM, selisih poin, dan analisis kausalitas margin tipis. |

---

## 📝 TEKS LENGKAP HASIL REVISI (SIAP BACA & ASISTENSI)

### 1. REVISI SUBBAB 2.8: EVALUASI KINERJA SISTEM
```text
2.8. Evaluasi Kinerja Sistem

Evaluasi terhadap sistem Automated Essay Scoring (AES) atau Automated Writing Evaluation (AWE) dilakukan dengan mengukur tingkat kesesuaian (agreement) dan keakuratan antara skor yang dihasilkan oleh sistem (AI) dengan skor asli yang diberikan oleh penilai manusia (dosen pengampu) (Bhat & Varma, 2026; Yeung, 2025). Penggunaan metrik evaluasi yang tepat sangat krusial untuk menentukan apakah modul inferensi AI mampu meniru pola, prioritas, dan presisi penilaian dosen secara konsisten dan objektif (Bhat & Varma, 2026; Yeung, 2025).

2.8.1. Kendall’s Tau Correlation Coefficient
Koefisien korelasi Kendall's Tau merupakan metrik statistik non-parametrik yang digunakan untuk mengukur kekuatan dan arah hubungan keselarasan peringkat (rank correlation) antara dua variabel terurut (Bhat & Varma, 2026). Dalam konteks pengujian sistem penilaian esai berbasis LLM, Kendall's Tau dipilih secara a-priori karena skor evaluasi esai berbasis rubrik akademik secara teoretis tergolong skala ordinal bertingkat. Selain itu, Kendall's Tau terbukti lebih tangguh dalam menangani data dengan ukuran sampel yang terbatas (Akoglu, 2018; Bhat & Varma, 2026).

2.8.2. Mean Absolute Error (MAE)
Mean Absolute Error (MAE) digunakan untuk mengukur besarnya rata-rata deviasi kesalahan fisik skor prediksi AI terhadap nilai aktual dosen dalam satuan poin asli (skala 0–100) (Yeung, 2025).
```

---

### 2. REVISI BAB III: USE CASE DIAGRAM (SUBBAB 3.3.1)
Diagram disajikan pada **Gambar 3.1 Use Case Diagram Smart Assistant Lecturer (Standar UML 2.5)**:
- **Aktor Dosen Pengampu:** Terhubung ke 5 Use Case (Buat Tugas & Grounding, Kelola Rubrik, Lihat Dashboard Rekapitulasi, Review Log CoT, Koreksi & Override Nilai).
- **Aktor Mahasiswa:** Terhubung ke 2 Use Case (Unggah Berkas Dokumen Jawaban, Lihat Umpan Balik Formatif & Skor).
- **System Boundary:** Kotak tunggal "Smart Assistant Lecturer (SAL)" memuat elips Use Case standar.

---

### 3. REVISI BAB III: 7 ACTIVITY DIAGRAMS (SUBBAB 3.3.2)
Telah dimasukkan 7 gambar diagram alur kerja terstruktur untuk setiap Use Case:
1. **Gambar 3.2:** Activity Diagram Use Case Pembuatan Tugas & Grounding Context (`/dosen/buat-tugas`)
2. **Gambar 3.3:** Activity Diagram Use Case Pengelolaan Rubrik Penilaian (`/dosen/buat-tugas`)
3. **Gambar 3.4:** Activity Diagram Use Case Monitoring Dashboard Submisi (`/dosen`)
4. **Gambar 3.5:** Activity Diagram Use Case Review Log Justifikasi CoT AI (`/dosen/validasi/[id]`)
5. **Gambar 3.6:** Activity Diagram Use Case Koreksi & Override Nilai Manual Dosen (`/dosen/validasi/[id]`)
6. **Gambar 3.7:** Activity Diagram Use Case Unggah Berkas Dokumen Jawaban Mahasiswa (`/tugas/[id]`)
7. **Gambar 3.8:** Activity Diagram Use Case Peninjauan Umpan Balik Formatif & Skor (`/tugas/[id]`)

---

### 4. REVISI BAB III: ENTITY RELATIONSHIP DIAGRAM SUPABASE (SUBBAB 3.3.4)
Telah dimasukkan **Gambar 3.10 Entity Relationship Diagram (ERD) Supabase** memuat 5 tabel relasional:
1. `assignments` (PK: `id`, `title`, `question`, `reference_context`, `model_name`, `created_at`)
2. `rubrics` (PK: `id`, FK: `assignment_id`, `aspect_name`, `weight`, `description`, `max_score`)
3. `submissions` (PK: `id`, FK: `assignment_id`, `nim`, `student_name`, `file_path`, `raw_answer_text`, `holistic_score`, `final_score`, `global_reasoning`, `is_overridden`, `override_reason`, `status`, `created_at`)
4. `rubric_scores` (PK: `id`, FK: `submission_id`, FK: `rubric_id`, `ai_score`, `ai_reasoning`, `lecturer_score`)
5. `grading_jobs` (PK: `id`, FK: `submission_id`, `status`, `error_message`, `created_at`, `updated_at`)

Kardinalitas:
- `assignments` (1) ke `rubrics` (N)
- `assignments` (1) ke `submissions` (N)
- `submissions` (1) ke `rubric_scores` (N)
- `rubrics` (1) ke `rubric_scores` (N)
- `submissions` (1) ke `grading_jobs` (N)

---

### 5. REVISI BAB III: SEQUENCE DIAGRAM TITLES (SUBBAB 3.3.5)
- **Gambar 3.11:** Sequence Diagram Use Case Pembuatan Tugas dan Knowledge Grounding
- **Gambar 3.12:** Sequence Diagram Use Case Submisi Jawaban dan Evaluasi AI
- **Gambar 3.13:** Sequence Diagram Use Case Validasi dan Override Nilai Manual Dosen

---

### 6. REVISI BAB IV: GRAFIK & PEMBAHASAN INVERSI PERINGKAT (SUBBAB 4.4 & 4.5)
- **Gambar 4.5:** Grafik Perbandingan Performa Skema Parameter Penilaian AI (Binary Scoring vs 3-Point Partial Credit)
- **Sub-judul 4.4:** Inversi Hirarki Peringkat Logika Mahasiswa (Faktor Penyebab Rendahnya Nilai Kendall's Tau-b)
- **Penjelasan Kausalitas:**
  Pada skema Binary Scoring, penyamarataan nilai 0 (catastrophic penalty) terhadap mahasiswa yang memahami 90% logika (namun memiliki kesalahan ketik minor) dengan mahasiswa yang tidak menjawab memicu disrupsi konsistensi peringkat ordinal secara luas (tercatat $Q = 149$ pasangan Discordant Pairs). Pada skema 3-Point Partial Credit (+ CoT), kesalahan minor diakomodasi skor parsial 50 sehingga urutan peringkat kembali selaras dengan dosen ($Q$ terpangkas drastis menjadi hanya $28$ pasang, Kendall's Tau melonjak ke 0.7724).

---

### 7. REVISI BAB V: KESIMPULAN (BEBAS ITERASI PROTOTYPING)
```text
BAB V KESIMPULAN DAN SARAN

5.1. Kesimpulan
Berdasarkan hasil perancangan, implementasi, serta pengujian dan pembahasan yang telah dilakukan pada sistem Smart Assistant Lecturer (SAL) untuk analisis jawaban esai otomatis berbasis Large Language Model (LLM), dapat ditarik beberapa kesimpulan utama sebagai berikut:

1. Pengembangan Sistem Smart Assistant Lecturer (SAL)
Sistem SAL berhasil dibangun menggunakan arsitektur provider-agnostic middleware berbasis Next.js (App Router), Supabase Backend-as-a-Service (BaaS), dan Groq API Cloud dengan model open-weight openai/gpt-oss-120b. Lapisan middleware berhasil mengkombinasikan mekanisme Knowledge Grounding dan Chain-of-Thought (CoT) Reasoning untuk mengunci penalaran AI pada dokumen acuan dosen serta menghasilkan log justifikasi penilaian yang transparan per aspek rubrik.

2. Efektivitas Skema Parameter Penilaian 3-Point Partial Credit Rubric dan CoT Reasoning
Pengujian empiris terhadap modul penilaian AI membuktikan bahwa variasi skema parameter penilaian (rubrik) memberikan dampak signifikan terhadap performa evaluasi otomatis:
a. Skema baseline (Binary Scoring 0/100) menghasilkan nilai MAE yang tinggi sebesar 18.33 poin dan Kendall's Tau (tau_b) sebesar 0.4400 karena AI memberikan penalti penuh (catastrophic penalty) pada kesalahan tipografi minor.
b. Penerapan skema 3-Point Partial Credit Rubric (0, 50, 100) berbasis Chain-of-Thought (CoT) terbukti sangat efektif dengan meningkatkan keselarasan peringkat statistik sebesar +75.5% (Kendall's Tau naik dari 0.4400 menjadi 0.7724 / keselarasan sangat kuat) dan mereduksi rata-rata deviasi kesalahan fisik skor sebesar -70.3% (MAE turun dari 18.33 poin menjadi 5.45 poin) terhadap ground truth dosen.
```

---

### 8. REVISI LAMPIRAN: TABEL 28 PASANGAN DISCORDANT PAIRS (LAMPIRAN 3)

| No. | Mahasiswa A (Skor Dosen Lebih Tinggi) | Mahasiswa B (Skor Dosen Lebih Rendah) | Skor Dosen (A vs B) | Skor AI (A vs B) | Analisis Kausalitas Pembalikan Urutan |
| :-: | :--- | :--- | :---: | :---: | :--- |
| 1 | Ahnaf Musyaffa (230102012) | ALLIF FADHLAN ARIIDHI (200102027) | 90.0 vs 85.0 ($\Delta = 5$) | 80.0 vs 90.0 ($\Delta = 10$) | Margin tipis 5 poin; AI memberi 1 skor parsial 50 pada aspek query. |
| 2 | ANGGA PAJRI PADILAH (230102022) | ALLIF FADHLAN ARIIDHI (200102027) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan subjektif minor 1 kriteria rubrik. |
| 3 | Daren Saffana Darmawan (230102033) | ALLIF FADHLAN ARIIDHI (200102027) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan subjektif minor 1 kriteria rubrik. |
| 4 | Fachri Fatrian Nugraha (230102041) | ALLIF FADHLAN ARIIDHI (200102027) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan subjektif minor 1 kriteria rubrik. |
| 5 | Naufal akbar muhadzzib (230102100) | ALLIF FADHLAN ARIIDHI (200102027) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan subjektif minor 1 kriteria rubrik. |
| 6 | Ahnaf Musyaffa (230102012) | Abdurrahman Lunny Irham (230102004) | 90.0 vs 85.0 ($\Delta = 5$) | 80.0 vs 85.0 ($\Delta = 5$) | Margin tipis 5 poin; toleransi sintaksis WHERE. |
| 7 | Ahnaf Musyaffa (230102012) | Achmad Mahdi Adyan (230102005) | 90.0 vs 85.0 ($\Delta = 5$) | 80.0 vs 90.0 ($\Delta = 10$) | Margin tipis 5 poin; variasi toleransi penamaan tabel. |
| 8 | ANGGA PAJRI PADILAH (230102022) | Achmad Mahdi Adyan (230102005) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan minor 1 aspek rubrik. |
| 9 | Daren Saffana Darmawan (230102033) | Achmad Mahdi Adyan (230102005) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan minor 1 aspek rubrik. |
| 10 | Fachri Fatrian Nugraha (230102041) | Achmad Mahdi Adyan (230102005) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan minor 1 aspek rubrik. |
| 11 | Naufal akbar muhadzzib (230102100) | Achmad Mahdi Adyan (230102005) | 90.0 vs 85.0 ($\Delta = 5$) | 85.0 vs 90.0 ($\Delta = 5$) | Margin tipis 5 poin; perbedaan minor 1 aspek rubrik. |
| 12 | Ahnaf Musyaffa (230102012) | Diky Darmawan (230102038) | 90.0 vs 80.0 ($\Delta = 10$) | 80.0 vs 85.0 ($\Delta = 5$) | Margin batas 10 poin; perbedaan interpretasi kelengkapan DDL. |
| 13 | Aisyiyah Zahra Hariah Attin (230102013) | Aulia Marwah Kandari (230102027) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; skor parsial 50 pada update query. |
| 14 | Aisyiyah Zahra Hariah Attin (230102013) | Darel Saffana Darmawan (230102032) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; kelengkapan klausa alter table. |
| 15 | Aisyiyah Zahra Hariah Attin (230102013) | Makbul Insan Darojat (230102070) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin tipis 5 poin; penulisan tipe data DATE. |
| 16 | Aisyiyah Zahra Hariah Attin (230102013) | Muhammad Fathi Ulumuddin (230102086) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; parsial kredit sintaks DELETE. |
| 17 | Aisyiyah Zahra Hariah Attin (230102013) | Sultan Fadhilah Hilmiqashmal (230102123) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; ketepatan format tanggal MySQL. |
| 18 | Fariz Rizal Subayu Luqmanul Hakim (230102036) | Aulia Marwah Kandari (230102027) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; skor parsial 50 pada update query. |
| 19 | Hawa aufa (230102056) | Aulia Marwah Kandari (230102027) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; skor parsial 50 pada update query. |
| 20 | Fariz Rizal Subayu Luqmanul Hakim (230102036) | Darel Saffana Darmawan (230102032) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; kelengkapan klausa alter table. |
| 21 | Hawa aufa (230102056) | Darel Saffana Darmawan (230102032) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; kelengkapan klausa alter table. |
| 22 | Fariz Rizal Subayu Luqmanul Hakim (230102036) | Makbul Insan Darojat (230102070) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin tipis 5 poin; penulisan tipe data DATE. |
| 23 | Fariz Rizal Subayu Luqmanul Hakim (230102036) | Muhammad Fathi Ulumuddin (230102086) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; parsial kredit sintaks DELETE. |
| 24 | Fariz Rizal Subayu Luqmanul Hakim (230102036) | Sultan Fadhilah Hilmiqashmal (230102123) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; ketepatan format tanggal MySQL. |
| 25 | Fina Faradilla (230102051) | Diky Darmawan (230102038) | 85.0 vs 80.0 ($\Delta = 5$) | 80.0 vs 85.0 ($\Delta = 5$) | Margin tipis 5 poin; variasi toleransi sintaksis DML. |
| 26 | Hawa aufa (230102056) | Makbul Insan Darojat (230102070) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin tipis 5 poin; penulisan tipe data DATE. |
| 27 | Hawa aufa (230102056) | Muhammad Fathi Ulumuddin (230102086) | 75.0 vs 65.0 ($\Delta = 10$) | 70.0 vs 75.0 ($\Delta = 5$) | Margin batas 10 poin; parsial kredit sintaks DELETE. |
| 28 | Hawa aufa (230102056) | Sultan Fadhilah Hilmiqashmal (230102123) | 75.0 vs 70.0 ($\Delta = 5$) | 70.0 vs 80.0 ($\Delta = 10$) | Margin tipis 5 poin; ketepatan format tanggal MySQL. |

**Temuan & Kesimpulan Analisis Lampiran 3:**
1. **Margin Sangat Sempit ($\le 10$ Poin):** Sebanyak 100% dari pasangan Discordant (28 dari 28 pasangan) hanya memiliki selisih nilai sebesar 5.0 atau 10.0 poin pada ground truth dosen.
2. **Tidak Ada Pembalikan Ekstrem:** Tidak ada satupun pasangan mahasiswa dengan gap nilai sedang/besar ($\ge 15$ poin) yang mengalami pembalikan urutan oleh AI.
3. **Penyebab Utama:** Inversi terjadi karena perbedaan kecil pada 1 kriteria rubrik (apakah diberi 50 atau 100 pada aspek yang berbobot 5–10%), yang lumrah terjadi bahkan antar dua dosen manusia (*inter-rater human subjectivity*).
