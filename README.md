# Jokkoo

A free platform for Benin that connects clients with producers and
influencers. People find each other, see prices in FCFA, and agree on the
details in Messages. Payments are switched off for now (see
`src/lib/features.js`).

## Tech Stack

- React 19 + Vite 8 + Tailwind CSS 4
- Supabase (Auth + Postgres + Realtime)
- Framer Motion
- Phosphor Icons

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
`supabase/migrations/` in filename order. Migrations are safe to re-run.

## Deploy

Hosted on Vercel. Push to `main` triggers auto-deploy.
