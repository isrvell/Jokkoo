# Implementation Plan: Jokkoo Platform

**Branch**: `001-jokkoo-platform` | **Date**: 2026-08-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-jokkoo-platform/spec.md`

## Summary

Jokkoo is a commission-free freelance marketplace. The platform connects freelancers with clients through project portfolios, real-time messaging, and transaction tracking. Built as a React SPA with Supabase as the backend (auth, database, realtime), styled with a dark luxe terracotta aesthetic, and animated with Framer Motion.

## Technical Context

**Language/Version**: JavaScript (ES2022+), React 19, Node.js 20+

**Primary Dependencies**: React 19, React Router 7, Framer Motion, Tailwind CSS 4, @supabase/supabase-js, @phosphor-icons/react

**Storage**: Supabase (PostgreSQL) with Row Level Security policies. Tables: profiles, projects, conversations, messages, notifications, transactions, follows, project_likes

**Testing**: Manual testing via Vite dev server. No automated test framework currently configured.

**Target Platform**: Web (modern browsers, responsive mobile-first)

**Project Type**: Single-page application (SPA) with BaaS backend

**Performance Goals**: Pages interactive < 3s, real-time messages < 2s delivery, 500 concurrent users

**Constraints**: No server-side rendering. Bundle size should stay under 600kb gzipped. Real-time subscriptions limited to active page context.

**Scale/Scope**: 500 concurrent users, ~20 pages/routes, 7 database tables, 5 service modules

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

The constitution template has not been filled with project-specific principles — it contains only placeholder content. No gates to enforce. Proceeding.

## Project Structure

### Documentation (this feature)

```text
specs/001-jokkoo-platform/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── components/          # Reusable UI components (Navbar, Footer, Cards, etc.)
├── context/             # React Context providers (AuthContext)
├── data/                # Mock data and static datasets
├── lib/                 # Supabase client and service modules
│   ├── supabase.js
│   ├── projects.js
│   ├── profiles.js
│   ├── messages.js
│   ├── notifications.js
│   └── payments.js
├── pages/               # Route-level page components
├── index.css            # Global styles and Tailwind theme
└── main.jsx             # App entry point

public/
├── favicon.svg
├── robots.txt
└── sitemap.xml

supabase/
└── schema.sql           # Database schema and RLS policies
```

**Structure Decision**: Single-project SPA structure. No separate backend directory needed — Supabase handles all server-side logic via client SDK. Service modules in `src/lib/` act as the data access layer.

## Complexity Tracking

No constitution violations to justify.
