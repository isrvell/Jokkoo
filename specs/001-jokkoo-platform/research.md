# Research: Jokkoo Platform

**Date**: 2026-08-17

## Authentication Strategy

**Decision**: Supabase Auth with email/password + OAuth (Google, GitHub) + email confirmation + password reset

**Rationale**: Supabase Auth provides all required flows out of the box with minimal configuration. JWT-based sessions persist across refreshes. OAuth redirect flow handles provider tokens securely server-side.

**Alternatives considered**:
- Firebase Auth: Comparable features but would require Firebase project alongside Supabase DB
- Auth0: More powerful but overkill for current scale, adds cost
- Custom JWT: Maximum control but significant implementation burden

## Real-time Architecture

**Decision**: Supabase Realtime (Postgres Changes) for messages and notifications

**Rationale**: Native integration with the database — subscribing to INSERT events on the `messages` table triggers instant delivery to connected clients. No additional infrastructure needed.

**Alternatives considered**:
- WebSocket server (Socket.io): Requires separate server deployment and management
- Server-Sent Events: Simpler but one-directional, doesn't handle the bidirectional nature well
- Polling: Simplest but doesn't meet the <2s delivery requirement

## State Management

**Decision**: React Context (AuthContext) for global auth state, local useState/useEffect for page-level data

**Rationale**: The app has limited global state (just the authenticated user/profile). All other data is page-scoped and fetched on mount. No need for Redux/Zustand complexity.

**Alternatives considered**:
- Zustand: Lightweight but adds a dependency for minimal benefit
- React Query/TanStack Query: Would improve caching and refetching patterns but adds complexity for current scale
- Redux Toolkit: Overkill for this application size

## Design System

**Decision**: Dark luxe theme with Tailwind CSS 4 custom theme tokens, Framer Motion for scroll/entry animations, Phosphor Icons (light weight)

**Rationale**: Tailwind 4 @theme directive provides clean token management. Framer Motion's `whileInView` handles scroll reveals without manual IntersectionObserver. Phosphor offers 1.5px stroke weight icons that suit the premium aesthetic.

**Alternatives considered**:
- CSS-only animations: Simpler but can't achieve spring physics or stagger patterns
- GSAP: More powerful but heavier and less React-native
- Lucide Icons: Strokes are too thick for the luxury aesthetic

## Data Access Pattern

**Decision**: Thin service modules (`src/lib/*.js`) wrapping Supabase client queries, with mock data fallback

**Rationale**: Keeps components clean (they call `getProjects()` not raw Supabase queries). Mock fallback ensures the UI remains populated during development before real data exists.

**Alternatives considered**:
- Direct Supabase calls in components: Simpler but creates coupling and duplication
- Full ORM layer: Unnecessary abstraction for a client-side app
- GraphQL (via PostGraphile): Adds complexity; Supabase's auto-generated REST is sufficient

## Image Handling

**Decision**: Placeholder URLs (picsum.photos, ui-avatars.com) for v1. Real file uploads deferred.

**Rationale**: Actual file upload requires Supabase Storage bucket configuration, signed URLs, and client-side resize logic. Deferring keeps the initial scope manageable while the UI renders correctly with placeholder images.

**Alternatives considered**:
- Supabase Storage now: Fully capable but scope creep for v1
- Cloudinary: Better image transforms but external dependency
- Base64 inline: Poor performance, not viable for portfolios
