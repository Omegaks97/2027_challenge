# Nyttårsmål

A shared, live-updating New Year goals tracker built with Next.js and Supabase. Each person can have their own goals and target counts.

Completing a goal triggers a fireworks celebration and plays the supplied level-up sound effect.

## Set up Supabase

1. In the Supabase SQL Editor, run [`supabase/migrations/20261222000000_personal_challenges.sql`](supabase/migrations/20261222000000_personal_challenges.sql).
2. The migration creates the `challenges` table, enables Realtime, and copies the existing `progress` rows into individual goals (100 per legacy goal). If you are starting with a new Supabase project, remove the legacy `insert ... select from public.progress` block before running the migration.
3. Add the project URL and anon key to `.env.local`:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

The shared dashboard intentionally has no sign-in: anyone with access to the site can view, add, update, and remove goals. The anon key is designed to be public; do not put a Supabase service-role key in the site. Add Supabase Auth and restrict the table policies before using this for private or sensitive data.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Import the repository into Vercel, add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as project environment variables, then deploy. Apply the Supabase migration before opening the deployed site.
