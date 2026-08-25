# Tasks: Jokkoo Platform

**Input**: Design documents from `specs/001-jokkoo-platform/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Not explicitly requested. Test tasks omitted.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, Supabase connection, base configuration

- [ ] T001 Initialize Supabase client configuration in src/lib/supabase.js with environment variables
- [ ] T002 [P] Apply database schema (supabase/schema.sql) to Supabase project via SQL Editor
- [ ] T003 [P] Configure OAuth providers (Google, GitHub) in Supabase Authentication dashboard
- [ ] T004 [P] Set up Tailwind CSS 4 theme tokens (colors, fonts, shadows) in src/index.css
- [ ] T005 [P] Configure Google Fonts (Plus Jakarta Sans, Sora) in index.html
- [ ] T006 [P] Install and verify dependencies: framer-motion, @phosphor-icons/react, @supabase/supabase-js

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Auth context, protected routes, and layout shell that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete

- [ ] T007 Implement AuthContext provider with Supabase session management in src/context/AuthContext.jsx
- [ ] T008 Implement ProtectedRoute component with loading state in src/components/ProtectedRoute.jsx
- [ ] T009 [P] Implement Navbar with auth-aware state (logged in/out), floating pill design, mobile overlay in src/components/Navbar.jsx
- [ ] T010 [P] Implement Footer with brand, navigation links, and contact email in src/components/Footer.jsx
- [ ] T011 Configure React Router with all route definitions in src/App.jsx
- [ ] T012 [P] Add noise overlay and cookie consent banner in src/components/CookieConsent.jsx
- [ ] T013 [P] Create Breadcrumbs component in src/components/Breadcrumbs.jsx

**Checkpoint**: Foundation ready — auth flow works, layout shell renders, routes resolve

---

## Phase 3: User Story 1 - Freelancer Registration & Profile Setup (Priority: P1) MVP

**Goal**: Users can sign up (email or OAuth), confirm email, and set up their full profile

**Independent Test**: Complete signup → email confirmation → profile edit → verify profile visible in People listing

### Implementation for User Story 1

- [ ] T014 [US1] Implement Signup page with 2-step form (credentials + account type) in src/pages/Signup.jsx
- [ ] T015 [P] [US1] Implement Login page with email/password form in src/pages/Login.jsx
- [ ] T016 [P] [US1] Implement SocialAuth component (Google + GitHub OAuth buttons) in src/components/SocialAuth.jsx
- [ ] T017 [P] [US1] Implement VerifyEmail page (post-signup confirmation prompt) in src/pages/VerifyEmail.jsx
- [ ] T018 [P] [US1] Implement ForgotPassword page with reset email flow in src/pages/ForgotPassword.jsx
- [ ] T019 [P] [US1] Implement ResetPassword page (new password form) in src/pages/ResetPassword.jsx
- [ ] T020 [US1] Implement ProfileSettings page with full form (name, role, bio, skills, hourly rate, social links) in src/pages/ProfileSettings.jsx
- [ ] T021 [US1] Create profiles service (getProfiles, getProfile, getProfileProjects) in src/lib/profiles.js

**Checkpoint**: Users can register, confirm email, login (email or OAuth), reset password, and edit their profile

---

## Phase 4: User Story 2 - Client Discovers & Hires Talent (Priority: P1)

**Goal**: Clients browse/filter freelancers, view profiles with portfolio, and initiate contact

**Independent Test**: Browse People → filter by role → view profile → click Hire → see hire modal

### Implementation for User Story 2

- [ ] T022 [US2] Implement People listing page with role filter and profile cards in src/pages/People.jsx
- [ ] T023 [P] [US2] Implement FreelancerCard component (avatar, skills, rating, earnings) in src/components/FreelancerCard.jsx
- [ ] T024 [US2] Implement FreelancerProfile detail page with breadcrumbs, projects section in src/pages/FreelancerProfile.jsx
- [ ] T025 [P] [US2] Implement HireModal component (contact form triggered from profile) in src/components/HireModal.jsx

**Checkpoint**: Visitors can browse freelancers, filter by role, view full profiles, and trigger hire action

---

## Phase 5: User Story 3 - Freelancer Creates & Publishes Projects (Priority: P2)

**Goal**: Freelancers create project portfolios visible in public listing with detail pages

**Independent Test**: Create project → verify in Projects listing → view detail page with creator info

### Implementation for User Story 3

- [ ] T026 [US3] Create projects service (createProject, getProjects, getProject, getUserProjects, delete, like/unlike) in src/lib/projects.js
- [ ] T027 [US3] Implement CreateProject page with multi-section form in src/pages/CreateProject.jsx
- [ ] T028 [P] [US3] Implement Projects listing page with category filter in src/pages/Projects.jsx
- [ ] T029 [P] [US3] Implement ProjectCard component (image, overlay stats, creator info) in src/components/ProjectCard.jsx
- [ ] T030 [US3] Implement ProjectDetail page with breadcrumbs, creator sidebar, hire button in src/pages/ProjectDetail.jsx

**Checkpoint**: Freelancers can publish projects; anyone can browse and view project details

---

## Phase 6: User Story 4 - Real-time Messaging (Priority: P2)

**Goal**: Users exchange messages in real-time without page refresh, with unread indicators

**Independent Test**: Send message from User A → appears on User B's screen within 2 seconds

### Implementation for User Story 4

- [ ] T031 [US4] Create messages service (getConversations, getMessages, sendMessage, createConversation, markRead, subscribe) in src/lib/messages.js
- [ ] T032 [US4] Implement Messages page with split-panel layout (conversation list + chat area) in src/pages/Messages.jsx
- [ ] T033 [US4] Wire realtime subscription (subscribeToMessages) with useEffect cleanup in Messages page
- [ ] T034 [US4] Add unread message indicator in Navbar notification dot

**Checkpoint**: Two users can chat in real-time with delivery under 2 seconds

---

## Phase 7: User Story 5 - Notifications & Payment Tracking (Priority: P3)

**Goal**: Users receive event notifications and freelancers track transaction history

**Independent Test**: Trigger event → notification appears; view Payments → see balance and history

### Implementation for User Story 5

- [ ] T035 [P] [US5] Create notifications service (getNotifications, markRead, markAllRead, getUnreadCount, subscribe) in src/lib/notifications.js
- [ ] T036 [P] [US5] Create payments service (getTransactions) in src/lib/payments.js
- [ ] T037 [US5] Implement Notifications page with filter tabs, mark-all-read, linked items in src/pages/Notifications.jsx
- [ ] T038 [US5] Implement Payments page with balance stats, transaction list, type filter in src/pages/Payments.jsx
- [ ] T039 [US5] Wire realtime notification subscription with useEffect cleanup

**Checkpoint**: Users see notifications for events; freelancers view earnings and transaction history

---

## Phase 8: User Story 6 - Public Discovery & Search (Priority: P3)

**Goal**: Visitors search by keyword and explore trending community topics

**Independent Test**: Type keyword in search → see relevant results; browse community topics

### Implementation for User Story 6

- [ ] T040 [US6] Implement SearchResults page with project/people results in src/pages/SearchResults.jsx
- [ ] T041 [P] [US6] Implement Community page with trending topics in src/pages/Community.jsx
- [ ] T042 [P] [US6] Implement TopicDetail page in src/pages/TopicDetail.jsx
- [ ] T043 [P] [US6] Implement TopicCard component in src/components/TopicCard.jsx

**Checkpoint**: Search returns relevant results; community topics are browsable

---

## Phase 9: User Story 7 - Dashboard (Priority: P2)

**Goal**: Authenticated users see a personalized dashboard with stats, quick actions, and activity

**Independent Test**: Login → land on Dashboard → see real project count, profile card, quick actions

### Implementation for User Story 7

- [ ] T044 [US7] Implement Dashboard page with stats grid, quick actions, recent projects, profile card in src/pages/Dashboard.jsx
- [ ] T045 [US7] Connect Dashboard to real data (getUserProjects, profile stats) with mock fallback

**Checkpoint**: Dashboard shows real user data with functional quick action links

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Static pages, SEO, design refinements, performance

- [ ] T046 [P] Implement Home page with hero, featured projects/people, value props, CTA in src/pages/Home.jsx
- [ ] T047 [P] Implement Pricing page with plan comparison and 5 FAQ accordion in src/pages/Pricing.jsx
- [ ] T048 [P] Implement HowItWorks page in src/pages/HowItWorks.jsx
- [ ] T049 [P] Implement About, Careers, Blog, HelpCenter pages in src/pages/
- [ ] T050 [P] Implement Privacy and Terms pages in src/pages/
- [ ] T051 [P] Implement NotFound (404) page in src/pages/NotFound.jsx
- [ ] T052 [P] Create robots.txt and sitemap.xml in public/
- [ ] T053 Run quickstart.md validation scenarios end-to-end
- [ ] T054 Verify build passes with `npm run build` — no errors, bundle < 600kb gzipped

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Setup — BLOCKS all user stories
- **User Stories (Phases 3-9)**: All depend on Foundational completion
  - US1 (Registration) and US2 (Discovery) can run in parallel
  - US3 (Projects) can start after US1 (needs auth for creation)
  - US4 (Messaging) can start after US1 (needs two authenticated users)
  - US5 (Notifications/Payments) can start after US1
  - US6 (Search) can start after US3 (needs projects to search)
  - US7 (Dashboard) can start after US1 + US3 (shows user projects)
- **Polish (Phase 10)**: Can start anytime (static pages have no data dependencies)

### User Story Dependencies

- **US1 (Registration)**: Independent — first to implement
- **US2 (Discovery)**: Depends on US1 (profiles must exist to browse)
- **US3 (Projects)**: Depends on US1 (auth required to create)
- **US4 (Messaging)**: Depends on US1 (auth required for both parties)
- **US5 (Notifications)**: Depends on US1 (need authenticated user)
- **US6 (Search)**: Depends on US3 (need projects to search)
- **US7 (Dashboard)**: Depends on US1 + US3 (shows user's projects)

### Parallel Opportunities

- Within Phase 1: T002, T003, T004, T005, T006 all parallel
- Within Phase 2: T009, T010, T012, T013 parallel after T007
- US1: T015-T019 all parallel (independent auth pages)
- US3: T028, T029 parallel
- US5: T035, T036 parallel (different services)
- Phase 10: All tasks parallel (independent static pages)

---

## Parallel Example: User Story 1

```bash
# After T007 (AuthContext) is complete, launch in parallel:
Task: "Implement Login page in src/pages/Login.jsx"
Task: "Implement SocialAuth component in src/components/SocialAuth.jsx"
Task: "Implement VerifyEmail page in src/pages/VerifyEmail.jsx"
Task: "Implement ForgotPassword page in src/pages/ForgotPassword.jsx"
Task: "Implement ResetPassword page in src/pages/ResetPassword.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (auth + layout)
3. Complete Phase 3: User Story 1 (registration + profile)
4. **STOP and VALIDATE**: Test full auth flow end-to-end
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Shell with auth
2. Add US1 (Registration) → Users can sign up and manage profiles (MVP)
3. Add US2 (Discovery) → Clients can browse talent
4. Add US3 (Projects) → Freelancers showcase work
5. Add US4 (Messaging) → Users communicate
6. Add US5 (Notifications/Payments) → Engagement and tracking
7. Add US6 (Search) → Discoverability
8. Add US7 (Dashboard) → Personalized home
9. Polish → SEO, static pages, performance

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story
- Each user story is independently completable and testable
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Mock data fallback ensures UI stays populated during development
