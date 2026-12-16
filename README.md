# SmartRecruit

Responsive landing page and authentication for a two-way recruitment platform. The first release is intentionally focused on the public landing page, seeker/employer registration, login, password reset, and the Supabase data foundation.

## Stack

- React, TypeScript, Vite
- Supabase Auth, Postgres, Row Level Security, and private Storage
- Supabase migration files under `supabase/migrations`

## Local setup

1. Install Node.js 20+ and the [Supabase CLI](https://supabase.com/docs/guides/cli).
2. Install frontend dependencies:

   ```powershell
   npm install
   ```

3. Configure the public Supabase URL and anon/publishable key in `.env`:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```

   The Vite config accepts those `VITE_` values. It can also use an existing unprefixed `SUPABASE_URL` with `SUPABASE_KEY` only when that key uses Supabase's `sb_publishable_` format. Unprefixed legacy JWT keys are not exposed automatically. Never put a service-role key, database password, or other secret in a `VITE_` variable; Vite exposes `VITE_` values to browser code.

4. Start the frontend:

   ```powershell
   npm run dev
   ```

## Supabase database

The initial schema and RLS policies are in `supabase/migrations/20261216000000_initial_schema.sql`. To apply it to a linked Supabase project:

```powershell
npx supabase login
npx supabase link --project-ref your-project-ref
npm run db:push
```

For a local Supabase stack, start it with `npx supabase start`, then apply migrations using `npm run db:reset`. `db:reset` recreates the local database and should not be used against a production project.

New auth users are assigned only `job_seeker` or `employer` by a database trigger. An admin role must be granted manually by a trusted project administrator; sign-up metadata cannot grant admin access. Company verification and account suspension are protected from self-service updates by database triggers and RLS.

Resume objects use the private `resumes` bucket, are limited to PDF/DOCX and 5 MB, and are stored under a user-id folder. RLS is enabled on application tables; employers only get access to candidate data according to the profile visibility and application policies.

## Validation

```powershell
npm run build
```

Apply migrations to a development Supabase project and verify email confirmation, sign-in, password reset, role routing, and row-level access before production deployment. Edge Functions for CV extraction, notifications, and matching are not part of this initial landing/auth slice.
