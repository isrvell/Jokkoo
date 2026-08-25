# Quickstart Validation Guide: Jokkoo Platform

**Date**: 2026-08-17

## Prerequisites

- Node.js 20+
- npm 9+
- A Supabase project with schema applied (see `supabase/schema.sql`)
- `.env` file with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`
- Google OAuth and GitHub OAuth configured in Supabase dashboard

## Setup

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Validation Scenarios

### 1. Account Creation (FR-001, FR-002, SC-001)

**Steps**:
1. Navigate to `/signup`
2. Fill in name, email, password (8+ chars) → click Continue
3. Select account type (freelancer/client/both) → click Create Account
4. Check email for confirmation link
5. Click confirmation link → should redirect to login

**Expected**: Account created in under 3 minutes. Profile row visible in Supabase Table Editor → `profiles`.

**OAuth variant**: Click "Continue with Google" → complete OAuth flow → land on `/dashboard` with pre-populated profile.

### 2. Profile Editing (FR-004)

**Steps**:
1. Login → navigate to `/dashboard/settings`
2. Edit name, role, bio, skills (add 3), hourly rate
3. Click "Save Changes"
4. Refresh page

**Expected**: All fields persist after refresh. Profile visible at `/people` listing.

### 3. Project Creation (FR-005, SC-005)

**Steps**:
1. Login → navigate to `/dashboard/create`
2. Add title, description, select category, add image, set budget/timeline
3. Add 2 skill tags
4. Click "Publish Project"

**Expected**: Project appears in `/projects` listing. Navigating to `/projects/{id}` shows full detail with creator info.

### 4. Browse & Search (FR-006, FR-007, FR-011, SC-002)

**Steps**:
1. Navigate to `/projects` → filter by category
2. Navigate to `/people` → browse profiles
3. Use navbar search → type a keyword → submit

**Expected**: Results appear within 30 seconds of interaction. Filters narrow results. Search returns relevant matches.

### 5. Real-time Messaging (FR-008, SC-003)

**Steps** (requires 2 browser tabs/users):
1. User A and User B both logged in
2. User A opens `/messages` → selects/starts conversation with User B
3. User A types and sends a message
4. Check User B's message view

**Expected**: Message appears on User B's screen within 2 seconds without page refresh.

### 6. Notifications (FR-009)

**Steps**:
1. Trigger a notifiable event (e.g., like a project, follow a user)
2. Check recipient's `/notifications` page

**Expected**: Notification appears with correct type, title, and link. "Mark all read" clears indicators.

### 7. Payments Dashboard (FR-010)

**Steps**:
1. Login → navigate to `/payments`
2. View balance, earnings, spending totals
3. Filter transactions by type (received/sent)

**Expected**: Totals calculate correctly. Filter narrows the transaction list. Falls back to mock data if no real transactions exist.

### 8. Protected Routes (FR-014, SC-007)

**Steps**:
1. Log out
2. Navigate directly to `/dashboard`, `/messages`, `/payments`

**Expected**: Redirected to `/login` within 1 second. After login, return to intended page.

### 9. Cookie Consent (FR-016)

**Steps**:
1. Clear localStorage → refresh page
2. Observe cookie banner at bottom

**Expected**: Banner appears with "Accept all" and "Necessary only" options. Choice persists — banner doesn't reappear on next visit.

## Build Validation

```bash
npm run build
```

**Expected**: Build completes without errors. Output in `dist/` directory.
