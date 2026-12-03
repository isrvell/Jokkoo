# Jokkoo

A free platform for Benin that connects clients with producers and
influencers. People find each other, see prices in FCFA, and agree on the
details in Messages. Payments are switched off for now (see
`src/lib/features.js`).

## Tech Stack

- React 19 + Vite 8 + Tailwind CSS 4
- Supabase (Auth + Postgres + Realtime)
- Dooicons (SVG icons)

## Setup

```bash
npm install
cp .env.example .env   # add your Supabase keys
npm run dev
```

## Languages

French is the default, English is optional (FR | EN switch in the header and
footer). English text is the key and `src/i18n/fr.js` holds the French. After
adding text, run `npm run i18n:check` to list strings without a translation.

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor, then each file in
`supabase/migrations/` in filename order. Migrations are safe to re-run, but
always run them all in order: running an older file on its own can bring back
an older version of a function (this is how users briefly could verify
themselves, fixed in `20261203100000_prelaunch_fixes.sql`).

Browsers cannot read `profiles.email`. When you add a column to `profiles`,
also run `grant select (new_column) on public.profiles to anon, authenticated;`.

## Admin and moderation

Admins get a Moderation page at `/admin` (shield icon in the header) to verify
talents, feature profiles, hide or delete profiles, projects and jobs, and work
through user reports. Admin rights are checked in the database, not in the app.
Make someone an admin in the Supabase SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com'
on conflict do nothing;
```

## Deploy

Hosted on Vercel. Push to `main` triggers auto-deploy.
