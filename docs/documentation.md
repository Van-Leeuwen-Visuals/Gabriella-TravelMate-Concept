# Travel Friends: Technical Documentation

## 1. Product Overview

**Travel Friends** connects travelers with locals living in their destination countries. Users browse locals by directory or interactive world map, share travel moments on a 100% free Activities feed, add friends by `@username` or cold intro, chat directly, and schedule real-world meetups.

## 2. Running Locally

- **Install dependencies:** `npm install`
- **Local testing on port 1111:** `npm run dev:local` -> `http://localhost:1111`
- **Default preview on port 3000:** `npm run dev` -> `http://localhost:3000`
- **Run unit tests:** `npm test`
- **Type-check:** `npm run lint`
- **Production build:** `npm run build`

## 3. Core Data Models (`src/types/travel.ts`)

| Model | Purpose |
| :--- | :--- |
| `MemberProfile` | User identity (`id`, `name`, `username`, `role`, `tier`, `verified`, `available`, `city`, `country`, `latitude`, `longitude`, `languages`, `interests`, `karma`, `avatarUrl`). |
| `ActivityPost` | Social feed post (`title`, `description`, `city`, `country`, `category`, `bestTime`, `mediaType`, `mediaUrl`, `featured`, `likedByIds`, `bookmarkedByIds`, `comments`). |
| `FriendConnection` | Relationship between two members (`status: 'pending' \| 'accepted'`, `messages`, `meetups`). |
| `MeetupProposal` | Structured meetup card inside a chat (`title`, `date`, `time`, `location`, `notes`, `status: 'PROPOSED' \| 'ACCEPTED' \| 'DECLINED'`). |
| `AuditLogEntry` | Security and moderation event (`DENIED`, `QUOTA_EXCEEDED`, `SANDBOX_SWITCH`, `ADMIN_ACTION`). |
| `DiscoverFilters` | Shared filter state (`search`, `country`, `language`, `interest`, `verifiedOnly`) synced between `Meet Locals` and `World Map`. |

## 4. State & Persistence (`src/lib/store.ts`)

All mutations are implemented as pure functions taking `AppState` and returning a new `AppState` (or `ActionResult` with `ok`, `state`, `error`, and optional `permissionFailure`):

- **Session & Sandbox:** `sandboxSwitchUser`, `switchAccount`, `registerMember`
- **Discovery:** `filterMembers`
- **Connections & Chat:** `sendColdIntroOrFriendRequest`, `acceptFriendRequest`, `removeConnection`, `sendDirectMessage`, `proposeMeetupInChat`, `respondToMeetup`
- **Activities Feed:** `createActivityPost`, `toggleLikePost`, `toggleBookmarkPost`, `addPostComment`, `deleteActivityPost`
- **Admin Moderation:** `adminToggleVerifyMember`, `adminToggleFeaturePost`, `appendAuditLog`

State persists automatically in browser `localStorage` under the key `travel_friends_app_v2`, with a one-click `Reset Demo` option in the collapsible Sandbox bar.

## 5. Permission Engine (`src/lib/permissions.ts`)

Every gated action calls `checkPermission(user, permission, coldIntrosUsed)` before executing:

- `getEffectiveTier(user)` elevates `local_host` (on free tier) to `explorer`, and `admin` to `nomad_pro`.
- Blocked checks return a `PermissionCheckResult` with `code` (`DENIED`, `QUOTA_EXCEEDED`, or `AUTH_REQUIRED`) and trigger both an `AuditLogEntry` and the `PermissionModal` UI.
