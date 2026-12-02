# Evaliene Landing Page — Design DNA & Anti-Slop Guide

Dokumen ini menjadi acuan tunggal untuk seluruh section landing page **Evaliene** (`/` dan `/en`) agar konsisten secara visual, tipografi, ritme layout, dan tetap memiliki karakter editorial yang kuat dari Hero Section (`manasuka-hero.html`) hingga Final CTA (Section 10).

---

## 1. Visual & Color DNA (Warm Editorial Paper)

Evaliene menolak palet SaaS AI generik (dark mode ungu/biru neon, glassmorphism berlebihan, gradient glow). Seluruh landing page memakai palet **Warm Editorial Paper** yang tenang, berwibawa, dan nyaman dibaca pengajar:

| Token | Nilai Hex / CSS | Fungsi |
| :--- | :--- | :--- |
| `--paper-hero` | `linear-gradient(115deg, #f7f4ef 0%, #f1eee9 100%)` | Latar belakang Hero Section + radial highlight `rgba(255,255,255,.8)` |
| `--paper` | `#f6f4ee` | Latar belakang section editorial (Section 02–10) |
| `--soft` | `#eeece5` / `rgba(238, 236, 229, .78)` | Permukaan mini-UI specimen & modul interaktif |
| `--card-paper` | `#fbfaf8` / `#ffffff` | Permukaan elevated dashboard / specimen frame |
| `--ink` | `#111110` (Hero) / `#171715` (Sections) | Teks utama, headline, dan CTA pill primer |
| `--muted` | `#68645f` / `#77766f` | Paragraf pengantar, deskripsi, dan italic emphasis `<em>` |
| `--line` | `#dedbd2` / `rgba(25, 23, 20, .13)` | Garis pemisah struktural 1px (grid & divider) |
| `--accent-olive` | `#777b62` / `#858a70` | Titik eyebrow, progress bar, delta positif, tag status |
| `--accent-clay` | `#c18b6b` / `#b68e6c` | Aksen sekunder hangat (spark / dot / indikator review) |
| `--accent-slate` | `#a59ab8` | Aksen netral untuk jadwal / kategori |
| `--stone-dark` | `linear-gradient(145deg, #595650, #191918 62%, #080808)` | Ornamen geometris kontras gelap (Hero & anchor visual) |

---

## 2. Typography System

- **Hero Display Serif:** `Bodoni Moda` (`--font-bodoni-moda`), weight `400`, `line-height: 0.93`, `letter-spacing: -0.055em`.
- **Section Display Serif:** `Playfair Display` (`--font-playfair-display`), weight `400`, `line-height: 0.99`, `letter-spacing: -0.055em` untuk `h2`, dan `-0.035em` untuk `h3`.
  - Kata penekanan menggunakan `<em>` berwarna `#77776f` (*italic*).
- **UI & Body Sans:** `DM Sans` (`--font-dm-sans`), weight `400 / 500 / 600 / 700`.
  - Angka metrik dan skor wajib memakai `font-variant-numeric: tabular-nums`.
- **Editorial Index / Eyebrow:** `10px–11px`, `font-weight: 600`, `letter-spacing: 0.13em–0.16em`, `text-transform: uppercase`.

---

## 3. Ornaments & Layout Rhythm (Hero DNA)

Agar landing page tidak terasa datar atau anonim:
1. **Editorial Ornaments:**
   - Lingkaran orbit tipis `1px solid rgba(119, 123, 98, 0.17)` di tepi section.
   - Simbol asterisk editorial `✳` (*spark*) sebagai penanda aksen halus.
   - Nomor indeks `01 / LABEL` dan lingkaran nomor `01`, `02`, `03`.
   - Garis vertikal/horizontal `1px solid #dedbd2` sebagai pembentuk struktur grid (tanpa kotak card berat yang seragam).
2. **Product-Grounded Mini UI:**
   - Alih-alih ikon generik dari library, setiap fitur divisualisasikan dengan **mini-UI specimen** nyata dari domain Evaliene (rubrik berbobot, perbandingan kredit parsial `0 / 50 / 100`, log Chain-of-Thought, rekap kelas, dan breakdown nilai mahasiswa).
3. **Spacing & Framing:**
   - Container maksimal `1160px` (section konten) dan `1450px–1480px` (Hero/Nav).
   - Padding vertikal section `104px–112px` di desktop, `72px–76px` di mobile.
   - Satu ide visual utama per section; ritme bergantian antara grid 3 kolom, grid asimetris 2x2, showcase workspace, dan split feature.

---

## 4. Section Architecture (01 – 10)

| No | Section | Status | Fokus Utama |
| :--- | :--- | :--- | :--- |
| 01 | Hero — Evaliene Workspace | Done | Positioning + tilted interactive workspace illustration |
| 02 | Problem — The Reality | Done | 3 tantangan koreksi akademik (Waktu, Konsistensi, Pertimbangan) |
| 03 | Solution — Pendekatan Evaliene | Done | 3 langkah kendali dosen (Standar, Evaluasi, Tinjau) |
| 04 | How It Works — Alur Kerja | Done | Alur persiapan -> evaluasi -> peninjauan |
| 05 | Evaluation Intelligence | Next | 4 pilar pembeda: Rubric-based, Partial Credit, Essay & Code, Evaluation Log |
| 06 | Workspace — Built for Educators | Planned | Showcase ruang kerja dosen (ringkasan, kelas, antrean review, rekap) |
| 07 | Transparency & Trust | Planned | Bukti log penalaran, sitasi rubrik, dan audit/override dosen |
| 08 | For Students | Planned | Portal mahasiswa: skor + umpan balik per aspek |
| 09 | FAQ — Common Questions | Planned | Accordion pertanyaan kunci pengajar sebelum mencoba |
| 10 | Final CTA & Footer | Planned | Ajakan mulai gratis + footer bersih |

---

## 5. Anti-Slop Checklist

- [ ] Tidak ada gradient ungu/biru/cyan generik.
- [ ] Tidak ada 3-card SaaS generic dengan ikon emoji/Lucide besar di dalam lingkaran warna-warni.
- [ ] Setiap klaim teknis didampingi specimen/mini-UI yang relevan dengan arsitektur nyata Evaliene.
- [ ] Mendukung bilingual penuh (`/` Indonesia dan `/en` Inggris) lewat `src/lib/i18n/landing.ts`.
- [ ] CSS setiap section di-scope dengan prefix `.evaliene-<section>-*` agar tidak bocor ke `/dosen` atau `/mahasiswa`.
