# Data Model: Jokkoo Platform

**Date**: 2026-08-17

## Entity Relationship Overview

```
User (auth.users) 1──1 Profile
Profile 1──* Project
Profile 1──* Conversation (as participant_1 or participant_2)
Conversation 1──* Message
Profile 1──* Notification
Profile 1──* Transaction
Profile *──* Profile (via Follows)
Profile *──* Project (via ProjectLikes)
```

## Entities

### Profile

Extends Supabase `auth.users`. Created automatically via database trigger on signup.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK, FK → auth.users | User identity |
| name | text | NOT NULL, default '' | Display name |
| email | text | NOT NULL | Email address |
| role | text | default '' | Professional title (e.g., "Product Designer") |
| type | text | CHECK (freelancer, client, both) | Platform usage type |
| bio | text | default '' | Self-description |
| location | text | default '' | City, Country |
| website | text | default '' | Personal URL |
| hourly_rate | text | default '' | Rate display (e.g., "$75/hr") |
| avatar_url | text | default '' | Profile photo URL |
| skills | text[] | default '{}' | Skill tags array |
| social | jsonb | default {} | Social links (twitter, linkedin, github, dribbble) |
| rating | numeric(2,1) | default 0.0 | Average rating |
| hires | integer | default 0 | Total hire count |
| earnings | text | default '$0' | Earnings display string |
| featured | boolean | default false | Featured badge |
| created_at | timestamptz | default now() | Registration date |
| updated_at | timestamptz | auto-updated | Last modification |

**RLS**: Public read. Own-row update/insert only.

### Project

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Project identity |
| title | text | NOT NULL | Project name |
| description | text | default '' | Full description |
| category | text | default '' | Category tag |
| budget | text | default '' | Budget range display |
| timeline | text | default '' | Timeline estimate |
| skills | text[] | default '{}' | Required skill tags |
| images | text[] | default '{}' | Image URLs |
| creator_id | UUID | FK → profiles, NOT NULL | Owner |
| likes | integer | default 0 | Like count |
| views | integer | default 0 | View count |
| status | text | CHECK (draft, published, archived) | Visibility state |
| created_at | timestamptz | default now() | Publication date |
| updated_at | timestamptz | auto-updated | Last edit |

**RLS**: Public read. Creator-only create/update/delete.

### Conversation

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Conversation identity |
| participant_1 | UUID | FK → profiles, NOT NULL | First participant |
| participant_2 | UUID | FK → profiles, NOT NULL | Second participant |
| last_message_at | timestamptz | default now() | Sort key |
| created_at | timestamptz | default now() | Thread start |

**RLS**: Participants only (read/create).

### Message

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Message identity |
| conversation_id | bigint | FK → conversations, NOT NULL | Parent thread |
| sender_id | UUID | FK → profiles, NOT NULL | Author |
| content | text | NOT NULL | Message body |
| read | boolean | default false | Read receipt |
| created_at | timestamptz | default now() | Send time |

**RLS**: Participants of parent conversation only (read/create).

### Notification

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Notification identity |
| user_id | UUID | FK → profiles, NOT NULL | Recipient |
| type | text | CHECK (hire, like, message, follow, payment) | Event category |
| title | text | NOT NULL | Short headline |
| message | text | NOT NULL | Detail text |
| link | text | default '' | Navigation target |
| avatar | text | default '' | Actor avatar URL |
| read | boolean | default false | Seen status |
| created_at | timestamptz | default now() | Event time |

**RLS**: Own-user only (read/update).

### Transaction

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Transaction identity |
| user_id | UUID | FK → profiles, NOT NULL | Account owner |
| type | text | CHECK (received, sent) | Direction |
| description | text | NOT NULL | What the payment was for |
| amount | numeric(10,2) | NOT NULL | Dollar amount |
| counterpart | text | default '' | Other party name |
| project_id | bigint | FK → projects, nullable | Related project |
| created_at | timestamptz | default now() | Transaction date |

**RLS**: Own-user only (read).

### Follow

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Relation identity |
| follower_id | UUID | FK → profiles, NOT NULL | Who follows |
| following_id | UUID | FK → profiles, NOT NULL | Who is followed |
| created_at | timestamptz | default now() | Follow date |

**Unique constraint**: (follower_id, following_id)
**RLS**: Public read. Own-follower create/delete.

### ProjectLike

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | bigint | PK, auto-increment | Like identity |
| user_id | UUID | FK → profiles, NOT NULL | Who liked |
| project_id | bigint | FK → projects, NOT NULL | What was liked |
| created_at | timestamptz | default now() | Like date |

**Unique constraint**: (user_id, project_id)
**RLS**: Public read. Own-user create/delete.

## Database Functions & Triggers

- **handle_new_user()**: Trigger on `auth.users` INSERT. Auto-creates profile row with metadata from signup.
- **update_updated_at()**: Trigger on profiles/projects UPDATE. Sets `updated_at = now()`.

## Realtime Subscriptions

Enabled on:
- `messages` table (INSERT events) — for live chat
- `notifications` table (INSERT events) — for live alerts
