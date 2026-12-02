# MASTER PANDUAN & REKAPITULASI REVISI SIDANG AKHIR (SAL SKRIPSI)

Folder Utama: docs/06_revisi_sidang_akhir/  
File Word Utama: reyvan final.docx  
Penyusun: M. Reyvan Purnama (NIM: 220102043)  
Metodologi Resmi: Waterfall Model (SDLC Aplikasi) & Experimental Evaluation Scheme (Pengujian AI)  

---

## 📌 DAFTAR LENGKAP BERKAS REVISI TERSTRUKTUR

| No | Nama Berkas | Bab Target | Deskripsi Dokumen |
| :---: | :--- | :---: | :--- |
| 1 | **07_REVISI_FINAL_PENGUJI_1_DAN_2.md** | **Bab II, III, IV, V, Lampiran** | **BERKAS MASTER REVISI PENGUJI 1 & 2:** Rangkuman lengkap eksekusi 8 revisi Bu Dina & 2 revisi Pak Ahmad yang telah di-apply langsung ke `reyvan final.docx`. |
| 2 | `01_REVISED_METODOLOGI_WATERFALL_DAN_EKSPERIMEN_BAB3.md` | Bab III.1 & III.4 | Landasan sitasi resmi (Pressman & Maxim 2019, Yeung 2025) dan Alur Penelitian Waterfall SDLC + Eksperimen Komparasi AI. |
| 3 | `02_ERD_DATABASE_SUPABASE_BAB3.md` | Bab III.3.4 | Naskah Perancangan ERD Supabase (5 Tabel Relasional: `assignments`, `rubrics`, `submissions`, `rubric_scores`, `grading_jobs`). |
| 4 | `03_UML_USECASE_DAN_3_SEQUENCE_DIAGRAMS_BAB3.md` | Bab III.3.1 & III.3.5 | Naskah Use Case Diagram Halaman (UML Oval Standar) dan 3 Sequence Diagrams dengan Judul Sesuai Use Case. |
| 5 | `04_ANALISIS_MENDALAM_MAE_DAN_KENDALLS_TAU_BAB4.md` | Bab IV.3, IV.4, IV.5 | Naskah Perhitungan Step-by-Step Tau-b & MAE serta Pembahasan Kasus Empiris Riil 33 Mahasiswa Supabase. |
| 6 | `05_REVISI_DETAIL_DIAGRAM_PROMPT_DAN_CLEANSING_BAB3_BAB4.md` | Bab III & Bab IV | Penjelasan Detail: (1) Asal-usul P=379, (2) Data Cleansing, (3) Context vs Soal_Esai, (4) Class Diagram vs ERD. |
| 7 | `06_REVISI_TABEL_IKHTISAR_PENELITIAN_BAB2.md` | Bab II.2 | Tabel 2.1 Ikhtisar Penelitian Terdahulu versi 4-Kolom Ringkas (Format Portrait A4, Bebas Landscape). |

---

## 💡 PANDUAN JAWABAN SAAT ASISTENSI DENGAN DOSEN PENGUJI

### 1. Pertanyaan Pak Ahmad: "Kenapa kesimpulan dan naskah masih bahas iterasi prototyping?"
**Jawaban Reyvan:**
> *"Terima kasih banyak atas koreksinya, Pak Ahmad. Seluruh istilah iterasi dan prototyping telah saya hilangkan sepenuhnya dari naskah dan Kesimpulan (Bab V). Pengembangan sistem aplikasi Smart Assistant Lecturer (SAL) kini secara resmi menggunakan Waterfall Model (Pressman & Maxim, 2019). Sementara itu, evaluasi modul penilaian AI dijelaskan sebagai eksperimen variasi skema parameter penilaian (rubrik), yaitu komparasi antara baseline Binary Scoring (0/100) melawan 3-Point Partial Credit Rubric (0, 50, 100) berbasis Chain-of-Thought (CoT). Di Kesimpulan Bab V, poin tersebut murni membahas efektivitas perubahan skema parameter rubrik yang berhasil menurunkan MAE sebesar 70.3% dan menaikkan Kendall's Tau sebesar 75.5% terhadap nilai ground truth dosen."*

### 2. Pertanyaan Bu Dina: "Kenapa judul Subbab 2.8 diubah dari UAT menjadi Evaluasi Kinerja Sistem?"
**Jawaban Reyvan:**
> *"Terima kasih koreksinya, Bu Dina. Sangat tepat arahan Ibu, UAT berfungsi untuk memvalidasi pemenuhan kebutuhan fungsionalitas pengguna (user requirements), sedangkan pengujian pada penelitian ini menggunakan metrik Kendall's Tau dan Mean Absolute Error (MAE) yang berfungsi menguji akurasi, presisi, dan keselarasan inferensi model AI terhadap standar dosen. Oleh karena itu, judul Subbab 2.8 telah saya ubah menjadi 'Evaluasi Kinerja Sistem'."*

### 3. Pertanyaan Bu Dina: "Di mana letak ERD, Use Case standar, dan Activity Diagram untuk setiap Use Case?"
**Jawaban Reyvan:**
> *"Seluruh diagram perancangan pada Bab III telah disempurnakan sesuai standar baku UML 2.5:
> 1. Use Case Diagram (Gambar 3.1) telah dipindahkan ke Subbab 3.3.1 (Perancangan Sistem) dengan notasi standar UML (aktor stick figure, system boundary tunggal, elips use case, dan relasi solid line).
> 2. Activity Diagram telah ditambahkan secara terstruktur di Subbab 3.3.2 untuk setiap Use Case (Gambar 3.2 hingga Gambar 3.8), memuat swimlanes aktor vs sistem, initial node, decision diamond, dan final node.
> 3. ERD basis data Supabase (Gambar 3.10) telah disisipkan di Subbab 3.3.4 mencakup 5 tabel relasional lengkap dengan atribut PK/FK dan kamus data.
> 4. Seluruh Sequence Diagram (Gambar 3.11 hingga 3.13) telah dinamai spesifik sesuai nama Use Case."*

### 4. Pertanyaan Bu Dina: "Kenapa ada 28 pasangan Discordant Pairs di perhitungan Kendall's Tau?"
**Jawaban Reyvan:**
> *"Rincian lengkap ke-28 pasangan Discordant Pairs tersebut telah saya cantumkan secara transparan pada Lampiran 3 (Tabel L3.1). Dari analisis matematis terhadap ke-28 pasangan tersebut, seluruhnya (100%) hanya memiliki selisih nilai yang sangat tipis pada ground truth dosen, yaitu rentang 5.0 hingga 10.0 poin. Tidak ada satu pun pasangan dengan selisih ekstrem yang mengalami pembalikan urutan. Hal ini membuktikan bahwa pembalikan urutan peringkat hanya terjadi pada margin batas tipis akibat variasi skor parsial (50 vs 100) pada satu aspek rubrik berbobot 5–10%, yang secara pedagogis sangat wajar terjadi bahkan antar dua penilai manusia (inter-rater subjectivity)."*
