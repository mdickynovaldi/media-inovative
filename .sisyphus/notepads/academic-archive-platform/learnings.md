# Learnings — academic-archive-platform

## Repository Baseline
- Next.js 16.1.6, React 19.2.3, TypeScript strict, Tailwind v4 (CSS-first, no tailwind.config.js)
- Package manager: Bun (bun.lock present)
- shadcn CLI present as dev dep, only button.tsx installed
- No Supabase SDK, no Zod, no RHF, no test frameworks installed
- Scripts only: dev, build, start, lint
- Path alias: @/* -> ./*

## Architecture Guardrails (from Oracle + Metis)
- Use @supabase/ssr (NOT deprecated auth-helpers); middleware must call getUser() not getSession()
- RLS must use JWT custom claims or SECURITY DEFINER helper, NOT profile table joins (perf risk)
- File uploads: browser-direct to Supabase Storage for >4MB (Vercel payload limit)
- Tailwind v4: all theming via CSS variables in globals.css, not tailwind.config.js
- shadcn components must be added via `bunx shadcn@latest add [component]` for Tw v4 compat
- Virus scanning: explicitly OUT OF SCOPE for MVP
- FTS: use tsvector GENERATED ALWAYS AS + GIN index at schema creation time
- Separate submission_reviews from submissions as distinct tables
- Enable RLS on ALL tables immediately upon creation
- Never store signed URLs in DB; generate on-demand with short expiry
- Do NOT use service_role key in client-side code
- SECURITY DEFINER functions must set search_path = 'public'
