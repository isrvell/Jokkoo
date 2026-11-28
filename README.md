# Jokkoo

A commission-free freelance platform connecting talent with opportunity.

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

## Database

Run `supabase/schema.sql` in the Supabase SQL Editor, then each file in
`supabase/migrations/` in filename order. Migrations are safe to re-run.

## Deploy

Hosted on Vercel. Push to `main` triggers auto-deploy.
