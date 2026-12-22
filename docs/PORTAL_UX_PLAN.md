# Evaliene Portal UX Overhaul Plan (Apple HIG × Warm-Paper)

**Status:** Approved Plan — Execute 1 Stage at a Time  
**Scope:** Educator Workspace (`/dosen/*`) & Public Student Portal (`/mahasiswa/*`)  
**Design DNA:** Evaliene Warm-Paper (`#F6F4EE` canvas, `#FFFFFF` elevated cards, `#171715` primary ink, `#55594A` olive secondary ink, `#DEDBD2` hairline borders, Editorial Serif + DM Sans + JetBrains Mono)

---

## 1. Design Contract (Anti-Slop Guardrails)

Every screen in this overhaul must pass three Apple HIG checks before shipping:

1. **Deference (Content First, Chrome Quiet)**
   - Navigation stays out of the way: collapsible desktop sidebar (icon rail + keyboard shortcut `⌘B` / `Ctrl+B`), mobile slide-over sheet.
   - Zero decorative cards, fake status dots, marketing sparkles, or redundant workspace badges inside the app shell.
   - Contextual actions (e.g., *Salin Tautan Tugas*, *Ekspor CSV*) live on the object they act on — never in the global sidebar.

2. **Clarity & Glanceability (2-Second Rule)**
   - Each screen answers **one primary question** immediately on load:
     - `/dosen` → *"Tugas mana yang antre divalidasi sekarang?"*
     - `/dosen/validasi/{id}` → *"Skor AI berapa, bukti di teks mana, setuju atau override?"*
     - `/dosen/buat-tugas` → *"Apakah bobot rubrik sudah tepat 100% dan siap dibagikan?"*
     - `/dosen/kuota` → *"Sisa kuota saya berapa, dan paket mana yang paling pas untuk top-up?"*
     - `/mahasiswa` → *"Tugas apa ini dan di mana saya unggah berkasnya?"*
   - Use tabular numerals (`font-variant-numeric: tabular-nums`) for all scores, quotas, weights, and prices.

3. **Depth (Clear Visual Hierarchy)**
   - 3 surface levels only:
     - **Base Canvas (`#F6F4EE`):** Page background & collapsed rail.
     - **Elevated Surface (`#FFFFFF` + `1px solid #E6E3DA`):** Primary active work area / cards.
     - **Recessed Surface (`#F1EFE8`):** Secondary metadata, segmented controls, code/document preview wells.
   - Progressive disclosure for secondary/destructive actions (status toggle, export, override notes) rather than flat walls of competing buttons.

---

## 2. Stage-by-Stage Execution Plan

> **Rule:** Complete 1 stage → verify tests & build → user inspects in browser → proceed to next stage.

### Stage 1 — Workspace Shell & In-App Billing (`/dosen/kuota`)
**Audit Issues Fixed:**
- Remove `Portal Pelajar ↗` from educator sidebar (wrong persona; link sharing belongs per assignment).
- Remove redundant `Studio Evaluasi` card, `Sparkle` dot badge, and global `Ekspor Nilai (CSV)` item from sidebar.
- Replace fixed desktop sidebar with a **collapsible sidebar** (`240px` expanded ↔ `64px` icon rail, persisted in `localStorage`, toggleable via button or `⌘B` / `Ctrl+B`).
- Replace external `/checkout?plan=pro` redirect with an **in-app Billing & Quota page (`/dosen/kuota`)** inside `WorkspaceShell`.

**Deliverables:**
- `resources/js/layouts/WorkspaceShell.tsx` & `workspace-shell.css`:
  - Only 3 global nav items: **Ringkasan** (`/dosen`), **Buat Tugas** (`/dosen/buat-tugas`), **Kuota & Paket** (`/dosen/kuota`).
  - Compact quota meter at sidebar footer (hidden to clean icon tooltip when collapsed) + educator profile & logout.
  - Clean `56px` sticky topbar with sidebar toggle, breadcrumb, and contextual `rightActions`.
- `src/http/handlers/billing.rs` + `GET /dosen/kuota` + `resources/js/pages/workspace/Billing.tsx`:
  - Glanceable quota bar (Monthly quota + PAYG balance + reset/expiry dates).
  - Direct 1-click plan cards (**Pro Rp79.000/bln**, **PAYG +250 kredit Rp29.000**) pre-filled with authenticated educator's name/email/institution calling `/api/doku/checkout` directly.
  - Recent payment order history table (`PaymentOrder` for current user).

---

### Stage 2 — Educator Overview (`/dosen`)
**Audit Issues Fixed:**
- Reduce KPI noise and visual repetition; prioritize actionable validation queue.
- Move **Salin Tautan Pelajar** (1-click copy with subtle inline confirmation) and **Ekspor CSV** directly onto each assignment row/card.

**Deliverables:**
- `resources/js/pages/workspace/DosenIndex.tsx`:
  - Compact 3-metric glanceable strip (Menunggu Validasi, Tervalidasi, Sisa Kuota) — no verbose sub-captions.
  - Primary section: **Tugas Aktif** with inline progress bar (`divalidasi / total`), 1-click copy link (`/mahasiswa?tugas={id}`), status toggle, and contextual CSV export.
  - Secondary section: **Antrean Validasi Terbaru** sorted by unvalidated first, clicking any row jumps straight to `/dosen/validasi/{submission}`.

---

### Stage 3 — Validation & Override Studio (`/dosen/validasi/{submission}`)
**Audit Issues Fixed:**
- Maximize reading and grading focus for the core product workflow.
- Auto-collapse sidebar by default on entry so split-pane gets maximum horizontal room.

**Deliverables:**
- `resources/js/pages/workspace/ValidateSubmission.tsx`:
  - Clean 50/50 (desktop) split-pane:
    - **Left Pane:** Student metadata header + clean paper reading view of extracted submission text/code.
    - **Right Pane:** Overall score badge (`tabular-nums`), per-criterion 3-point segmented override (`0 / 50 / 100`), collapsible AI Chain-of-Thought reasoning, optional override note, and single sticky primary CTA (**Validasi & Simpan**).
  - Optional quick navigation to next unvalidated submission in the same assignment.

---

### Stage 4 — Assignment & Rubric Builder (`/dosen/buat-tugas`)
**Audit Issues Fixed:**
- Replace long vertical form stack with a calm, structured 2-column builder.

**Deliverables:**
- `resources/js/pages/workspace/CreateAssignment.tsx`:
  - **Left Column:** Assignment details (Title, Subject/Course, Instructions/Reference Answer, Deadline).
  - **Right Column (Sticky):** Live **Rubric Weight Ring/Meter** (`100%` target), clean criterion list with inline weight steppers, quick-add preset rubrics (Esai Analitis, Praktikum Kode, Hitungan/Studi Kasus), and submit button enabled only when weight === `100%`.

---

### Stage 5 — Public Student Portal (`/mahasiswa` & `/mahasiswa/hasil/{submission}`)
**Audit Issues Fixed:**
- Strip remaining chrome so students complete submission in `< 30 seconds` on mobile or desktop.

**Deliverables:**
- `resources/js/pages/workspace/StudentPortal.tsx`:
  - Focused centered sheet: Assignment title + educator/course metadata, 2 crisp identity fields (Nama Lengkap, NIM/NIS), tactile file dropzone (`.pdf`, `.docx`, `.txt`/kode) or paste-text toggle, single submit button.
- `resources/js/pages/workspace/StudentResult.tsx`:
  - Clean academic receipt view: submission status (`Sedang Dinilai` / `Selesai` / `Tervalidasi`), final score card, per-criterion breakdown, and clear feedback without educator-only jargon.

---

## 3. Verification Checklist (Per Stage)
- [ ] `cargo clippy --all-targets` passes with 0 warnings
- [ ] `cargo test` passes all feature & model tests
- [ ] `npm run types:check && npm run build` succeeds
- [ ] Responsive check (desktop expanded, desktop collapsed, mobile viewport)
- [ ] Zero slop audit: no decorative sparkles, no redundant headers, no broken links
