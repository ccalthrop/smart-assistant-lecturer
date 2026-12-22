# Evaliene — Laravel Rust + SQLite WAL Migration Roadmap

> **Goal:** Rewrite Evaliene's runtime from Next.js + Supabase into a **single-binary Laravel Rust (`0.4.x`) + Inertia v3 (React/TS/Tailwind v4) + SQLite WAL** application hosted on the Biznet VPS (`202.155.136.144`), while keeping the `main` branch live on Vercel during Midtrans review until cutover.

---

## Target Architecture & VPS Efficiency Rules

- **VPS Specs (`202.155.136.144`):** `1 vCPU`, `2.2 GiB RAM` (~`1.0 GiB` available), `3.2 GiB Swap`, `30 GB` free disk; currently hosts `bermadani.id`, `alexa-broadcast`, `manasuka-ledger`, `bermadani-relay`, and `panel`.
- **Single-Binary Efficiency (`INERTIA_SSR=false`):**
  - Run **one Rust binary** (`./evaliene`) on `127.0.0.1:3100` managed by PM2 (~`15–25 MB RAM`).
  - **No Node daemon on VPS** — SEO `<title>`, `<meta>`, Open Graph, and structured data are still rendered server-side by Rust via `laravel::head` (`{{ inertia_head }}` in `resources/views/app.html`). *(Optional `INERTIA_SSR=true` can be enabled later if ever needed.)*
- **Database (`SQLite WAL`):**
  - `DB_CONNECTION=sqlite`
  - `DATABASE_URL=sqlite://storage/app/database.sqlite?mode=rwc&journal_mode=wal&synchronous=normal&busy_timeout=5000`
  - `0 MB` extra DB daemon RAM, zero contention with Bermadani's MariaDB, concurrent reads alongside background grading writes.
- **Zero Compilation on VPS:**
  - All `cargo build --release` + `npm run build` happen in **GitHub Actions** (`ubuntu-latest`), synced via `rsync` to `/var/www/evaliene`.
- **Local Reference Docs:** `docs/laravel-rust/*.md` & `docs/laravel-rust/skills/*.md`.

---

## Phase Breakdown (Fase 1 – Fase 6)

### Fase 1 — Toolchain Bootstrap & Project Skeleton
- [x] Upgrade local Rust toolchain to **`>= 1.99`** (`rustup update`) as required by `laravel-rust = "0.4"`.
- [x] Install unified Laravel CLI (`curl -fsSL https://laravel.com/install.sh | sh`) and verify `laravel --version`.
- [x] Scaffold Laravel Rust project layout cleanly on branch `rust-rewrite` (preserving `docs/` and existing assets under `public/images/`).
- [x] Configure `Cargo.toml` features: switch `database-postgres` → `["database-sqlite"]` (`laravel::ai` belum tersedia di `0.4.0` crates.io, pakai `laravel::http::client` untuk Groq API), and add crates for HMAC/SHA256 (DOKU) + local PDF/DOCX text extraction (`lopdf`, `zip`, `quick-xml`, `hmac`, `sha2`, `base64`).
- [x] Configure `.env.example`, `src/config/database.rs`, & `src/config/services.rs` for SQLite WAL + Groq (`GROQ_API_KEY`) + DOKU (`DOKU_CLIENT_ID` / `DOKU_SECRET_KEY`).
- [x] Verify `cargo check`, `npm install`, `npm run types:check`, `npm run build`, `cargo test`, SQLite WAL `migrate --force`, and server boot cleanly.

### Fase 2 — SQLite WAL Schema, Migrations & Native Auth
- [x] Enable built-in framework tables via macros (`laravel::session::table!()`, `laravel::queue::tables!()`).
- [x] Write forward-only migrations in `database/migrations/` (matching `src/app.rs` `migrations!`):
  - `users` (`id`, `name`, `email`, `password`, `role` [`educator`/`student`/`admin`], `institution`, `student_id_number`, `remember_token`, timestamps)
  - `credit_wallets` (`user_id`, `plan_id`, `monthly_quota` [default `120`], `monthly_used`, `period_resets_at`, `payg_credits`, `payg_expires_at`)
  - `payment_orders` (`invoice_number`, `user_id` nullable, `buyer_name`, `buyer_email`, `institution`, `plan_id`, `billing_cycle`, `amount_idr`, `provider`, `payment_url`, `status`, `paid_at`, `raw_webhook`)
  - `assignments` (`educator_id`, `course_code`, `title`, `question`, `reference_context`, `llm_model`, `due_date`)
  - `rubrics` (`assignment_id`, `aspect_name`, `weight`, `description`)
  - `submissions` (`assignment_id`, `student_id` nullable, `nim`, `student_name`, `file_path`, `raw_answer_text`, `ai_score`, `final_score`, `status`, `cot_log`)
  - `rubric_scores` (`submission_id`, `aspect_name`, `score`, `feedback_text`)
  - `audit_logs` (`submission_id`, `actor_id`, `actor_name`, `action`, `previous_score`, `new_score`, `reason`)
- [x] Implement models & `#[policy]` guards in `src/models/` (`User` with `Authenticatable` + `#[serde(skip)]` on secrets, `CreditWalletPolicy`, `PaymentOrderPolicy`, `AssignmentPolicy`, `SubmissionPolicy`).
- [x] Build `/masuk` & `/daftar` auth handlers (Register, Login with `auth.attempt(...).throttle(...)`, Logout) + auto-create `credit_wallets` (`120` free quota) + auto-claim any pre-paid `payment_orders` matching user email.
- [x] Run `cargo run -- migrate --force` and verify with model/auth integration tests (`#[laravel::test]`, `tests/auth_and_models.rs`).

### Fase 3 — Porting Landing Page, Legal & DOKU Checkout
- [x] Configure Google Fonts (`Playfair Display`, `DM Sans`, `Plus Jakarta Sans`, `Bodoni Moda`, `JetBrains Mono`) and `{{ inertia_head }}` SEO metadata (`laravel::head`) in `resources/views/app.html` & `src/app.rs` / `src/http/handlers/welcome.rs`.
- [x] Port all warm-paper landing React components (`HeroSection`, `ProblemSection`, `StoryShowcaseSection`, `FlooWorkspaceStage`, `DisciplinesSection`, `TransparencySection`, `PricingSection`, `FaqSection`, `FinalCtaSection`) into `resources/js/components/landing/` and render `/` (ID) + `/en` (EN).
- [x] Port `/syarat-ketentuan` (Terms & Refund Policy + official contacts `reyvan.evann@gmail.com` & `0812-2425-8870`).
- [x] Port `/checkout` + Rust backend handlers (`src/http/handlers/doku.rs`, `src/support/doku.rs`):
  - `POST /api/doku/checkout`: sanitize charset (`&` → `dan`), enforce authoritative IDR pricing, sign `HMACSHA256` request, create `payment_orders` row (`pending`), return Jokul Checkout URL (`loadJokulCheckout` popup modal in `/checkout`).
  - `POST /api/doku/notification`: verify DOKU HMAC signature, mark `payment_orders` as `paid`, credit `credit_wallets` (`pro` 500, `team` 2500, or `payg` +250) idempotently.

### Fase 4 — Core AI Grading Engine, Document Parser & Queues
- [x] Implement Groq OpenAI-compatible HTTP client & config (`src/config/services.rs`, `src/support/grading.rs`, using `laravel::http::client` since `laravel::ai` is not yet released in `0.4.0` crates.io).
- [x] Define structured output (`GradingOutput`, `RubricAspectOutput`) with **3-point partial credit policy (`0 / 50 / 100`)**, tolerant JSON parsing, & weighted score reconciliation (`src/support/grading.rs`).
- [x] Build local document text extractor in `src/support/document_parser.rs` supporting `.txt`, `.md`, `.sql`, `.py`, `.js`, `.ts`, `.rs`, `.pdf` (`lopdf`), and `.docx` (`zip` + `quick-xml`).
- [x] Implement queued job `src/jobs/grade_submission.rs` (`#[derive(Queueable)]` + `#[job]`):
  - Checks educator `credit_wallets` quota (`monthly_used < monthly_quota` or unexpired `payg_credits > 0`) and protects `validated` manual overrides.
  - Calls Groq JSON mode, persists `rubric_scores`, `submissions.ai_score`, `final_score`, `cot_log`, and deducts 1 quota/credit atomically (`src/support/wallet.rs`).
- [x] Add `#[laravel::test]` suite in `tests/grading_engine_and_parser.rs` using `laravel::http::client::fake()` & `app.job(...)` (zero live AI calls in tests).

### Fase 5 — Workspace Pengajar (`/dosen`) & Portal Pelajar (`/mahasiswa`)
- [x] Port `WorkspaceShell` (`resources/js/layouts/WorkspaceShell.tsx`, `workspace-shell.css`) matching the Hero light warm-paper aesthetic, landing brand mark, & real-time quota bar.
- [x] Wire Inertia handlers & React pages (`src/http/handlers/dosen.rs`, `src/http/handlers/mahasiswa.rs`, `resources/js/pages/workspace/`):
  - `GET /dosen`: live KPIs, class/assignment list + 1-click copy link `/mahasiswa?tugas={id}`, archive/reactivate toggle, filterable submission table, UTF-8 CSV export endpoint (`GET /dosen/ekspor`).
  - `GET/POST /dosen/buat-tugas`: multi-subject starter templates (*Ekonomi & Esai*, *Fisika*, *Matematika*, *Informatika & SQL*, *Custom*), `#[laravel::input]` 100% weight validation, and Free-tier `3` active class cap.
  - `GET/POST /dosen/validasi/{id}`: side-by-side answer + AI reasoning log, aspect sliders + `0/50/100` quick buttons, Approve / Manual Override with `audit_logs` entry.
  - `GET/POST /mahasiswa` & `GET /mahasiswa/hasil/{id}`: unauthenticated student portal accepting `?tugas={id}` pre-selection, multipart upload/text submission, queued `GradeSubmission` dispatch, automatic status polling, and detailed per-criterion rubric feedback.

### Fase 6 — Production Deployment (VPS `202.155.136.144` + Neon Free Postgres Singapore)
- [x] Enable dual database drivers (`["database-sqlite", "database-postgres"]`) in `Cargo.toml` so local dev uses SQLite WAL and production uses Neon Postgres (`ap-southeast-1`, 0 MB DB load on VPS).
- [x] Configure `middleware.trust_proxies(["*"])` in `src/app.rs` for HTTPS reverse proxy support.
- [x] Provision VPS `202.155.136.144` (`Ubuntu 24.04`, `GLIBC 2.39`): `/var/www/evaliene/{public,resources/views,storage}`, production `.env` (`127.0.0.1:3100`, Neon Postgres, `QUEUE_CONNECTION=sync`, `CACHE_STORE=memory`), `evaliene.service` (`systemd`, `MemoryMax=256M`), and Nginx vhost `/etc/nginx/sites-available/evaliene` (`client_max_body_size 15M`).
- [x] Verify all 12 migrations apply cleanly on Neon Postgres Singapore (`migrate --force`).
- [x] Add `.github/workflows/deploy.yml` (`ubuntu-24.04` matching VPS glibc: `npm run build` + `cargo build --release` → `rsync` → `migrate --force` → `systemctl restart evaliene` + `/up` health check) plus portable `Dockerfile` / `render.yaml`.
- [ ] Add GitHub repository secrets (`VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`), trigger `Deploy Evaliene to VPS` workflow, then point DNS A record `evaliene.kromiatech.com` → `202.155.136.144` and run `certbot --nginx -d evaliene.kromiatech.com` (after Midtrans review / smoke test).
