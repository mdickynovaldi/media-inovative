# Plan: academic-archive-platform

## Plan Metadata
- Owner: Prometheus (planning)
- Date: 2026-03-01
- Repository: `/Users/mochdickynovaldi/Dev/media-inovative`
- Implementation mode: production-minded MVP, incremental phases

## Context7 Highlights (applied before implementation)
- Next.js App Router: enforce authorization in server-side boundaries (Server Actions/Route Handlers/Server Components), not UI-only controls.
- Supabase SSR: use `@supabase/ssr` cookie-based clients with middleware refresh; avoid deprecated auth helper patterns.
- Supabase RLS/Storage: policy-first access, signed URLs for private files, strict owner/public split.
- shadcn/ui: standardized accessible form/data components; consistent states and semantic markup.
- Vitest + Playwright: separate unit/integration and E2E layers, with accessibility checks in E2E.

## Bagian 1 - Planning

### 1) Ringkasan Kebutuhan
- Build platform arsip/showcase akademik untuk mahasiswa/peneliti dengan dua role utama (`user`, `admin`).
- Dukung profil akademik, manajemen karya, upload multi-file (PDF/CV/poster/HKI), moderasi admin, dan public share tanpa login.
- Wajib secure-by-default: RLS menyeluruh, server-side authorization, validasi client+server, audit trail.
- Wajib typed end-to-end: TypeScript strict, Zod, Supabase generated DB types, tanpa `any` non-esensial.
- Wajib UX akademik dan aksesibilitas: states lengkap, navigasi keyboard, semantic HTML, responsive design.

### 2) Asumsi yang Dipakai
- MVP single-tenant (satu institusi/platform) dengan self-registration terbuka + role admin ditetapkan admin.
- CV adalah dokumen level profil; PDF/poster/HKI adalah attachment level karya.
- Public share default `off` per karya; hanya karya status `published` yang tampil public.
- Fitur opsional (QR, autosave, bookmark, analytics lanjutan, BibTeX/RIS) masuk backlog pasca MVP inti.
- Deploy target default: Vercel + Supabase cloud (dapat diadaptasi jika target berubah).

### 3) Feature List Final (inti + tambahan)
- Core: Auth/role, profil akademik, karya/submission workflow, admin moderation, public share, storage aman, audit log.
- UX: search/filter/sort, status badges, empty/loading/error states, onboarding hints, pagination.
- Opsional MVP+: notification inbox sederhana, draft autosave ringan, share-link copy, statistik user sederhana.
- Deferred: virus scanning pipeline, ORCID API integration aktif, citation export BibTeX/RIS otomatis, realtime moderation stream.

### 4) User Flow (Admin & User)
- User: register/login -> onboarding profil -> buat karya draft -> upload/link -> submit -> lihat feedback -> revisi -> published.
- Admin: login -> moderation queue -> review detail -> approve/reject/revision (feedback wajib untuk reject/revision) -> audit trail.
- Public: akses halaman karya public via slug -> lihat metadata/preview PDF terbatas -> tidak bisa akses aset private lain.

### 5) Arsitektur Sistem
- Frontend: Next.js App Router, server-first rendering, shadcn/ui + Tailwind.
- Backend app layer: Server Actions + Route Handlers (khusus integrasi/utility) dengan guard authz server-side.
- Data layer: Supabase Postgres + RLS per tabel, generated TS types, migrations via Supabase CLI.
- Files: Supabase Storage dengan bucket terpisah per jenis file dan policy ownership/publicasi.
- Observability minimum: audit logs, error boundary per area kritis, structured logging ringan.

### 6) ERD / Schema Plan
- `profiles` (`id`, `full_name`, `avatar_path`, `bio`, `institution`, `program`, `level`, `research_interests`, `contacts_json`, `cv_file_id`, `profile_visibility`, timestamps)
- `user_roles` (`user_id`, `role`, `is_active`, timestamps) unique per user+role
- `categories` (`id`, `name`, `slug`, `description`, `is_active`, timestamps)
- `works` (`id`, `user_id`, `category_id`, `title`, `description`, `abstract`, `year`, `work_type`, `status`, `visibility`, `public_slug`, `version_no`, `submitted_at`, `published_at`, timestamps)
- `work_links` (`id`, `work_id`, `label`, `url`, `link_type`, timestamps)
- `work_files` (`id`, `work_id`, `owner_user_id`, `file_kind`, `bucket`, `path`, `mime_type`, `size_bytes`, `checksum`, `is_public_asset`, `version_note`, timestamps)
- `tags` (`id`, `name`, `slug`), `work_tags` (`work_id`, `tag_id`)
- `review_feedback` (`id`, `work_id`, `admin_user_id`, `decision`, `feedback_text`, `created_at`)
- `status_histories` (`id`, `work_id`, `from_status`, `to_status`, `changed_by`, `change_reason`, `created_at`)
- `public_shares` (`id`, `work_id`, `is_enabled`, `share_slug`, `enabled_at`, `disabled_at`)
- `notifications` (`id`, `user_id`, `type`, `title`, `payload_json`, `is_read`, `created_at`)
- `audit_logs` (`id`, `actor_user_id`, `actor_role`, `action`, `resource_type`, `resource_id`, `before_json`, `after_json`, `created_at`)

### 7) Storage Strategy
- Buckets private by default: `cv-private`, `works-private`, `poster-private`, `hki-private`.
- Optional public derivative bucket: `works-public` (only assets explicitly published/public-share enabled).
- Path convention: `{user_id}/{work_id}/{file_kind}/{timestamp}-{safe_filename}`.
- Access path: signed URL for private access; controlled public URL only for approved+published+share-enabled items.

### 8) Rencana Security
- RLS active on all app tables (`profiles`, `works`, `work_files`, moderation tables, logs).
- Storage `storage.objects` policies enforce ownership + state checks.
- Role checks in server actions/route handlers; unauthorized -> 401/403 explicit flows.
- Zod validation + sanitization for user-controlled rich text fields.
- Upload hardening: size/mime/ext checks, filename normalization, ownership path validation, retry-safe flows.
- Rate limit sensitive endpoints: auth actions, upload init, moderation submit, public-share hit tracking.
- Secure configs: no service role in client, env separation, generic error messaging, CSP/headers in Next config.

### 9) Rencana Testing
- Unit/Integration: Vitest + Testing Library for schema validation, utility, permissions adapters, server action guards.
- E2E: Playwright for auth, workflow end-to-end, role gating, upload and preview, public share, filter/search.
- Security tests: cross-user data access denial, admin bypass attempts, private file leak attempts, invalid upload rejects.
- Accessibility tests: form labels, keyboard navigation, focus visibility, basic axe checks on critical pages.

### 10) Roadmap Implementasi Bertahap
- F1 setup project/auth role, F2 profile & portfolio, F3 submission/upload, F4 moderation/category, F5 public share/PDF preview, F6 search+UX+a11y, F7 tests+hardening+deploy readiness.

## Bagian 2 - Implementasi (Task Execution Plan)

### Folder Structure Target
- `app/(public)` -> landing + public share pages
- `app/(auth)` -> login/register
- `app/(user)` -> dashboard/profile/works
- `app/(admin)` -> moderation/categories/users/audit
- `components/ui` (shadcn), `components/features/*`, `components/layout/*`
- `lib/supabase/*` (client/server/middleware), `lib/auth/*`, `lib/validation/*`, `lib/security/*`, `lib/utils/*`
- `supabase/migrations/*`, `supabase/seed.sql`, `supabase/policies/*` (SQL docs)
- `tests/unit/*`, `tests/integration/*`, `tests/e2e/*`

## Execution Tasks
### Task 01 - Foundation & Dependency Baseline (Fase 1A)
- Objective: menyiapkan baseline project untuk auth, validation, Supabase, dan testing tanpa implement fitur domain dulu.
- Actions:
  - Pasang dependency: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `react-hook-form`, `@hookform/resolvers`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `playwright`, `@axe-core/playwright`.
  - Definisikan scripts standar: `lint`, `typecheck`, `test`, `test:e2e`, `build`, `supabase:typegen`.
  - Setup struktur folder target dan barrel exports minimum agar import path konsisten.
- QA scenarios:
  - `bun run lint` sukses.
  - `bunx tsc --noEmit` sukses.
  - `bun run test` menjalankan sample test awal sukses.
  - `bun run test:e2e -- --list` mengenali suite Playwright.
- Done criteria: baseline dependency/tooling siap untuk fase berikutnya tanpa error kritis.

### Task 02 - Supabase CLI Local Stack & Workflow (Fase 1B)
- Objective: menyiapkan workflow database reproducible via migration + type generation.
- Actions:
  - Inisialisasi/local link Supabase project menggunakan CLI.
  - Buat alur migration dan seed (`supabase/migrations`, `supabase/seed.sql`).
  - Tambah command type generation ke `lib/types/database.ts` dari schema publik.
  - Definisikan dokumen operasional singkat untuk `start/stop/reset db`.
- QA scenarios:
  - `supabase db reset` berjalan sukses lokal.
  - Type generation menghasilkan file type terbaru tanpa drift.
  - Seed membuat data sample role admin/user dan kategori awal.
- Done criteria: DB local bisa direset kapan pun dengan hasil deterministik.

### Task 03 - Auth SSR + Role Guard Rails (Fase 1C)
- Objective: implement autentikasi SSR aman + role access foundation.
- Actions:
  - Buat Supabase browser/server/middleware clients via `@supabase/ssr`.
  - Implement middleware refresh session dan route partition `(auth)/(user)/(admin)`.
  - Definisikan helper `requireUser()` dan `requireAdmin()` di server boundary.
  - Implement halaman `unauthorized`/`forbidden` dengan UX jelas.
- QA scenarios:
  - User belum login tidak bisa akses route protected user/admin.
  - User role biasa gagal akses admin route (403).
  - Admin role bisa akses admin route.
- Done criteria: proteksi route tidak bergantung pada hide/show UI saja.

### Task 04 - Core Schema & Constraints (Fase 2A)
- Objective: membangun schema relational yang konsisten untuk profil, karya, metadata, dan moderasi.
- Actions:
  - Buat enum status karya (`draft`, `submitted`, `revision`, `approved`, `rejected`, `published`) dan enum role.
  - Implement tabel inti: `profiles`, `user_roles`, `categories`, `works`, `work_links`, `work_files`, `tags`, `work_tags`.
  - Tambah constraints: FK, unique slug, check year, ownership consistency (`user_id` not null where required).
  - Tambah index penting untuk query: status, category, year, user_id, published_at, slug, tag joins.
- QA scenarios:
  - Migration apply/revert sukses.
  - Insert invalid status/year ditolak DB.
  - Query list works by status/category tetap cepat pada data seed.
- Done criteria: schema inti stabil untuk workflow user/admin.

### Task 05 - Moderation, Feedback, Audit Tables (Fase 2B)
- Objective: menutup kebutuhan review workflow dan jejak perubahan.
- Actions:
  - Tambah `review_feedback`, `status_histories`, `public_shares`, `notifications`, `audit_logs`.
  - Definisikan aturan feedback wajib ketika decision `rejected`/`revision`.
  - Tambahkan trigger ringan untuk status history + updated timestamps.
  - Definisikan strategi delete: soft delete (`deleted_at`) untuk entitas user-facing utama.
- QA scenarios:
  - Transisi status menghasilkan log history konsisten.
  - Reject tanpa feedback gagal di layer server/DB constraint policy.
  - Audit log tercatat untuk aksi admin kritis.
- Done criteria: moderation flow punya jejak lengkap dan dapat diaudit.

### Task 06 - RLS Policies for Tables (Fase 2C)
- Objective: menerapkan least privilege access di seluruh tabel sensitif.
- Actions:
  - Enable RLS untuk semua tabel aplikasi.
  - Policy user: akses hanya data milik sendiri + data public yang diizinkan status/visibility.
  - Policy admin: akses moderasi penuh berdasarkan role claim/table role helper aman.
  - Policy khusus log: user hanya baca notifikasinya, audit log hanya admin.
- QA scenarios:
  - User A tidak bisa baca/update row User B.
  - User biasa tidak bisa update status admin-only.
  - Public query hanya melihat karya published + public visibility.
- Done criteria: seluruh data access lolos skenario uji RLS negatif/positif.

### Task 07 - Storage Buckets & Object Policies (Fase 3A)
- Objective: mengamankan pipeline file (CV/PDF/poster/HKI) dengan ownership dan visibility yang benar.
- Actions:
  - Buat bucket strategy sesuai plan (`cv-private`, `works-private`, `poster-private`, `hki-private`, opsional `works-public`).
  - Implement storage object policies berbasis owner path + work state.
  - Terapkan naming normalizer, extension allowlist, and max-size guardrails pada upload flow server.
  - Implement signed URL issuance dengan expiry pendek untuk private assets.
- QA scenarios:
  - User tidak bisa unduh file private milik user lain.
  - File extension/mime tidak valid ditolak.
  - Public work hanya expose file yang memang ditandai public-share/published.
- Done criteria: storage tidak membocorkan file privat di luar policy yang diizinkan.

### Task 08 - User Profile & CV Management (Fase 2)
- Objective: menghadirkan profil akademik lengkap, editable, dan aman.
- Actions:
  - Build halaman/profile forms (biodata, institusi, prodi, jenjang, minat riset, kontak profesional, portfolio links).
  - Integrasikan Zod schemas client+server, reusable typed form actions.
  - Implement upload/replace/remove CV PDF dengan preview metadata file.
  - Tambah setting visibility profile (`private/public`).
- QA scenarios:
  - Form invalid menampilkan error human-friendly.
  - Update profile tersimpan konsisten dan typed.
  - CV replace tidak meninggalkan referensi file yatim.
- Done criteria: user dapat mengelola identitas akademik end-to-end.

### Task 09 - Work Submission CRUD + Draft Workflow (Fase 3B)
- Objective: menyediakan lifecycle karya dari draft sampai submitted/revision.
- Actions:
  - Build create/edit/detail/list karya dengan fields inti (title, desc, abstract, year, type, category, tags, links).
  - Implement status transitions user-allowed (`draft` -> `submitted`, `revision` -> `submitted`) via server action guards.
  - Tambahkan upload attachments (PDF/poster/HKI) plus retry UX dan progress indication.
  - Implement version note sederhana saat file diganti.
- QA scenarios:
  - User tidak bisa langsung set status `approved/published`.
  - Upload gagal tampilkan retry dan pesan jelas.
  - Attachment tampil sesuai jenis file dengan metadata benar.
- Done criteria: workflow submission user stabil dan sesuai aturan status.

### Task 10 - Admin Moderation Workspace (Fase 4)
- Objective: memberi admin kontrol review lengkap dengan feedback wajib dan category CRUD.
- Actions:
  - Build admin dashboard untuk filter queue by status/category/user/date.
  - Implement detail review page: approve/reject/request revision + feedback requirement.
  - Build category management CRUD dan user status management (aktif/nonaktif).
  - Log semua aksi admin penting ke `audit_logs`.
- QA scenarios:
  - Reject/revision tanpa feedback gagal submit.
  - User non-admin tidak bisa akses endpoint/halaman admin.
  - Perubahan status/category tercatat di audit logs.
- Done criteria: moderation lifecycle berjalan penuh dan accountable.

### Task 11 - Public Share + PDF Preview (Fase 5)
- Objective: menyediakan akses publik aman untuk karya yang diizinkan user.
- Actions:
  - Implement toggle public access per karya + slug generation robust.
  - Build public detail page tanpa login dengan metadata terkurasi.
  - Implement PDF preview component aman (sandboxed/controlled source) + fallback states.
  - Pastikan private metadata/attachments tidak ikut terekspos di query public.
- QA scenarios:
  - Karya private/rejected tidak bisa diakses dari link publik.
  - Karya published+public dapat diakses tanpa login.
  - Preview PDF gagal menampilkan error state yang jelas tanpa bocor stack trace.
- Done criteria: public share aman, dapat dipakai, dan tidak melanggar least-privilege.

### Task 12 - Search, Filter, Sort, Pagination, A11y & UX Polish (Fase 6)
- Objective: meningkatkan usability akademik untuk eksplorasi karya skala besar.
- Actions:
  - Implement search/filter/sort server-driven untuk judul, kategori, tag, tahun, author.
  - Tambahkan pagination yang efisien (cursor/offset terkontrol) pada list user/admin/public.
  - Lengkapi UI states: loading, empty, no-results, error, success, unauthorized.
  - Audit aksesibilitas komponen inti (label, tab order, aria, kontras, focus ring, semantic landmarks).
- QA scenarios:
  - Filter kombinasi memberi hasil konsisten.
  - Empty/no-result state informatif dan tidak membingungkan user.
  - Navigasi keyboard bekerja pada form dan tabel utama.
- Done criteria: pengalaman pengguna akademik konsisten dan aksesibel lintas device.

### Task 13 - Testing, Security Hardening & Deployment Readiness (Fase 7)
- Objective: memastikan kualitas produksi melalui test otomatis dan validasi keamanan.
- Actions:
  - Susun unit/integration test suite untuk validation, auth guards, status transitions, data mappers.
  - Susun E2E suite untuk 12 skenario wajib (auth, role, profile, upload, moderation, public share, search).
  - Tambah security checks: RLS bypass attempts, storage unauthorized access, invalid mime upload, XSS payload.
  - Finalize Next.js security headers/CSP, env docs, operational runbook, and pre-deploy checklist.
- QA scenarios:
  - Semua command verifikasi (`lint`, `typecheck`, `build`, `test`, `e2e`) green.
  - Security negative tests menolak seluruh akses/aksi tidak sah.
  - Tidak ada secret/key sensitif terekspos ke client bundle.
- Done criteria: MVP siap deploy dengan quality gate terdokumentasi.

## Final Verification Wave
- Run `bun run lint` and fix all actionable issues.
- Run `bunx tsc --noEmit` for strict type integrity.
- Run `bun run build` and resolve runtime/build blockers.
- Run unit/integration tests and ensure green.
- Run Playwright e2e suite on key flows and capture report.
- Execute security validation checklist (RLS/storage/role/upload/XSS).

## Bagian 3 - Testing & Security Validation Report Template
- Hasil test: command, pass/fail, duration.
- Bug ditemukan: root cause, fix, retest status.
- Security checklist: each requirement status + evidence path.
- Residual risks: prioritized and mitigations.

## Bagian 4 - Dokumentasi
- Local run instructions, env vars, Supabase CLI commands.
- DB migration and type-generation workflow.
- Seed strategy for dev/test.
- Deployment notes and post-deploy checks.
- Maintenance notes and future hardening backlog.

## Decisions Needed (if user overrides defaults)
- Registration model (open/invite/domain-restricted).
- Deployment target (Vercel/self-hosted) for upload transport strategy.
- Optional features inclusion in MVP cutoff (notifications, autosave, bookmark, QR).
