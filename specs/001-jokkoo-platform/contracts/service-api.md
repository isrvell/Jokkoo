# Service API Contracts: Jokkoo Platform

**Date**: 2026-08-17

## Overview

The platform exposes no external HTTP API — all data access goes through Supabase client SDK. These contracts define the interface between React pages and the service modules in `src/lib/`.

## Auth Service (`src/lib/supabase.js` + `src/context/AuthContext.jsx`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `signup` | `{email, password, name, role, type}` | Supabase auth data | Creates user + profile |
| `login` | `{email, password}` | Supabase session | Signs in |
| `logout` | — | void | Signs out, clears state |
| `updateProfile` | `{...fields}` | Updated profile object | Patches profile row |

**Context values exposed**: `user`, `profile`, `loading`, `isAuthenticated`

## Projects Service (`src/lib/projects.js`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `getProjects` | `{category?, limit?, offset?}` | Project[] with creator join | Lists published projects |
| `getProject` | `id: string` | Single project with creator | Detail view |
| `getUserProjects` | `userId: string` | Project[] | User's own projects |
| `createProject` | `{title, description, category, ...}` | Created project | Publish new project |
| `deleteProject` | `id: string` | void | Remove project |
| `likeProject` | `userId, projectId` | void | Add like |
| `unlikeProject` | `userId, projectId` | void | Remove like |

## Profiles Service (`src/lib/profiles.js`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `getProfiles` | `{role?, limit?, offset?}` | Profile[] | Lists all profiles |
| `getProfile` | `id: string` | Single profile | Profile detail |
| `getProfileProjects` | `userId: string` | Project[] | Projects by this user |

## Messages Service (`src/lib/messages.js`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `getConversations` | `userId: string` | Conversation[] with participant profiles | User's threads |
| `getMessages` | `conversationId: string` | Message[] | Thread messages |
| `sendMessage` | `{conversationId, senderId, content}` | Created message | Send a message |
| `createConversation` | `userId1, userId2` | Conversation | Start new thread (or return existing) |
| `markMessagesRead` | `conversationId, userId` | void | Mark as read |
| `subscribeToMessages` | `conversationId, callback` | Subscription channel | Realtime listener |

## Notifications Service (`src/lib/notifications.js`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `getNotifications` | `userId: string` | Notification[] | User's notifications (limit 50) |
| `markNotificationRead` | `id: string` | void | Mark single as read |
| `markAllNotificationsRead` | `userId: string` | void | Mark all as read |
| `getUnreadCount` | `userId: string` | number | Badge count |
| `subscribeToNotifications` | `userId, callback` | Subscription channel | Realtime listener |

## Payments Service (`src/lib/payments.js`)

| Method | Params | Returns | Description |
|--------|--------|---------|-------------|
| `getTransactions` | `userId: string` | Transaction[] | User's transaction history |
