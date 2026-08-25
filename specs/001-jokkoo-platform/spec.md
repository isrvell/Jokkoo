# Feature Specification: Jokkoo Platform

**Feature Branch**: `001-jokkoo-platform`

**Created**: 2026-08-17

**Status**: Draft

**Input**: User description: "Jokkoo - a commission-free freelance platform. Dark luxe design with creme + terracotta palette, Framer Motion animations, Supabase backend. Features: auth, profiles, projects, messaging, notifications, payments, search, community, pricing."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Freelancer Registration & Profile Setup (Priority: P1)

A freelancer discovers Jokkoo and creates an account to showcase their work. They sign up using email/password or social login (Google/GitHub), confirm their email, then set up their profile with skills, bio, hourly rate, and portfolio links.

**Why this priority**: Account creation is the gateway to all platform functionality. Without users, nothing else works.

**Independent Test**: Can be fully tested by completing signup, email verification, and profile editing flows. Delivers a populated user profile visible to others.

**Acceptance Scenarios**:

1. **Given** a new visitor, **When** they complete the signup form with valid email and password (8+ chars), **Then** they receive a confirmation email and are shown a verification prompt page.
2. **Given** a visitor on the signup page, **When** they click "Continue with Google" or "Continue with GitHub", **Then** they are redirected through OAuth and land on the dashboard with a pre-populated profile.
3. **Given** a confirmed user on the profile settings page, **When** they fill in name, role, bio, skills, and hourly rate and click save, **Then** all fields persist and appear on their public profile.

---

### User Story 2 - Client Discovers & Hires Talent (Priority: P1)

A client visits Jokkoo to find a freelancer for their project. They browse the People listing, filter by skills or role, view a freelancer's profile and portfolio, then initiate contact.

**Why this priority**: The core marketplace loop — connecting clients to freelancers — is the platform's primary value proposition.

**Independent Test**: Can be tested by browsing People, viewing a profile, and sending a hire request or message.

**Acceptance Scenarios**:

1. **Given** a visitor on the People page, **When** they browse or filter profiles, **Then** they see relevant freelancers with name, role, rating, skills, and earnings displayed.
2. **Given** a visitor on a freelancer's profile, **When** they click "Hire", **Then** they are presented with a contact/hire modal (or prompted to sign up if unauthenticated).
3. **Given** a logged-in client viewing a freelancer profile, **When** they send a message, **Then** the message appears in both users' conversation threads.

---

### User Story 3 - Freelancer Creates & Publishes a Project (Priority: P2)

A freelancer wants to showcase their work. They navigate to the project creation form, add images, title, description, category, and skills tags, then publish. The project appears in the public Projects listing.

**Why this priority**: Projects are the portfolio layer that attracts clients to the platform.

**Independent Test**: Can be tested by creating a project, verifying it appears in the listing, and viewing its detail page.

**Acceptance Scenarios**:

1. **Given** a logged-in freelancer on the Create Project page, **When** they fill in title, description, category, and add at least one image, **Then** the project is saved and visible in the Projects listing.
2. **Given** a published project, **When** any visitor navigates to its detail page, **Then** they see the full project info, images, creator profile link, and engagement counts.

---

### User Story 4 - Real-time Messaging Between Users (Priority: P2)

Two users (freelancer and client) communicate about a potential collaboration. Messages appear in real-time without page refresh. Unread indicators show in the navigation.

**Why this priority**: Messaging enables the transaction flow between discovery and payment.

**Independent Test**: Can be tested by sending a message between two accounts and verifying real-time delivery.

**Acceptance Scenarios**:

1. **Given** two users with an existing conversation, **When** User A sends a message, **Then** User B sees the message appear without refreshing the page.
2. **Given** a user with unread messages, **When** they view the navbar, **Then** a notification indicator is visible on the messages icon.
3. **Given** a user opens a conversation, **When** they view messages, **Then** all messages are marked as read.

---

### User Story 5 - Notifications & Payment Tracking (Priority: P3)

Users receive notifications for key events (new messages, project likes, hire requests, payments). Freelancers track earnings and transaction history in the Payments dashboard.

**Why this priority**: Notifications drive engagement; payments confirm the platform delivers financial value.

**Independent Test**: Can be tested by triggering a notifiable event and verifying it appears in the notifications center, and by viewing transaction history.

**Acceptance Scenarios**:

1. **Given** a freelancer whose project was liked, **When** they open Notifications, **Then** they see the like notification with timestamp and link to the project.
2. **Given** a user with multiple unread notifications, **When** they click "Mark all read", **Then** all notifications lose their unread indicator.
3. **Given** a freelancer with completed projects, **When** they view the Payments page, **Then** they see balance, total earned, total spent, and a filterable transaction list.

---

### User Story 6 - Public Discovery & Search (Priority: P3)

Visitors can search for projects or freelancers by keyword. They can explore trending community topics and browse by category.

**Why this priority**: Discovery drives organic traffic and helps users find what they need quickly.

**Independent Test**: Can be tested by searching a keyword and verifying relevant results appear.

**Acceptance Scenarios**:

1. **Given** a visitor on any page with the search bar, **When** they type a query and submit, **Then** they see relevant projects and/or people matching their search.
2. **Given** a visitor on the Community page, **When** they view trending topics, **Then** they see topics with post counts and contributor numbers.

---

### Edge Cases

- What happens when a user signs up with an already-registered email? System shows a clear error message.
- What happens when a user loses internet during message sending? Message is queued or an error is shown; no duplicate sends.
- What happens when a freelancer has zero published projects? Their profile shows an empty state prompting them to create a project.
- What happens when search returns zero results? A friendly empty state is shown with suggestions.
- What happens when OAuth provider is unavailable? The user sees an error and can fall back to email/password.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create accounts via email/password with email confirmation
- **FR-002**: System MUST support social login via Google OAuth and GitHub OAuth
- **FR-003**: System MUST allow users to reset their password via email link
- **FR-004**: System MUST allow authenticated users to edit their profile (name, role, bio, skills, hourly rate, location, website, social links)
- **FR-005**: System MUST allow authenticated users to create, edit, and delete projects with title, description, category, images, budget, timeline, and skills
- **FR-006**: System MUST display a public listing of projects filterable by category
- **FR-007**: System MUST display a public listing of freelancer profiles filterable by role
- **FR-008**: System MUST provide real-time messaging between authenticated users
- **FR-009**: System MUST deliver notifications for key events (messages, likes, follows, hire requests, payments)
- **FR-010**: System MUST track financial transactions (received/sent) per user with balance calculation
- **FR-011**: System MUST provide keyword search across projects and people
- **FR-012**: System MUST display community topics with post counts and contributor numbers
- **FR-013**: System MUST show a pricing page with plan comparison and FAQ section
- **FR-014**: System MUST protect authenticated routes — unauthenticated users are redirected to login
- **FR-015**: System MUST persist user sessions across page refreshes and browser restarts
- **FR-016**: System MUST provide a cookie consent mechanism for GDPR compliance

### Key Entities

- **User/Profile**: Represents a platform member. Key attributes: name, email, role, type (freelancer/client/both), bio, skills, rating, hourly rate, avatar, social links.
- **Project**: A published piece of work or gig. Key attributes: title, description, category, images, budget, timeline, skills, creator, engagement counts (likes, views).
- **Conversation**: A thread between two users. Key attributes: participants, last activity timestamp.
- **Message**: A single communication within a conversation. Key attributes: sender, content, timestamp, read status.
- **Notification**: An event alert for a user. Key attributes: type, title, message, link, read status, timestamp.
- **Transaction**: A financial record. Key attributes: type (received/sent), amount, description, counterpart, timestamp.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can complete account creation (signup through email confirmation) in under 3 minutes
- **SC-002**: Users can find a relevant freelancer via search or browse within 30 seconds
- **SC-003**: Messages between users are delivered in under 2 seconds (real-time)
- **SC-004**: Platform pages load and become interactive within 3 seconds on a standard connection
- **SC-005**: 95% of users successfully complete their first project creation on first attempt
- **SC-006**: The platform supports 500 concurrent authenticated users without degradation
- **SC-007**: All authenticated-only pages redirect unauthenticated users within 1 second

## Assumptions

- Users have modern browsers (Chrome, Firefox, Safari, Edge — latest 2 versions)
- Users have stable internet connectivity (real-time features degrade gracefully on poor connections)
- The platform launches with English-only interface (internationalization is out of scope for v1)
- Payment processing (actual money transfer) is out of scope — only transaction tracking/display is included
- File/image uploads use placeholder URLs for v1 (actual file storage integration is a future enhancement)
- Mobile-responsive design is included, but native mobile apps are out of scope
- The platform starts with invite-less open registration (no waitlist or approval flow)
