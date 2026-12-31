# Abacus

Homeschool math practice for parents and students. Questions come from seeded generators in `src/engine`. Supabase stores family accounts, assignments, attempts, and parent-authored questions.

## Setup

1. Apply `supabase/migrations/20261231_abacus_core.sql` in the shared Supabase project. It only creates `abacus_*` tables, enables RLS, and grants the minimum authenticated privileges. PIN hashes are not granted to the browser role.
2. Set client env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
3. Set server env: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
4. `npm install && npm run dev`

## Scripts

- `npm test` — generator determinism and independent answer checks
- `npm run build` — typecheck and production build
- `npm run coverage-report` — generator counts by grade

The previous app is preserved on the `legacy` branch and the `legacy-2026-12-31` tag.
