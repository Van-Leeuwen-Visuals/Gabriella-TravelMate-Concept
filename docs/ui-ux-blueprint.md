# UX / UI Structure & Parenting Tree: Travel Friends

This document is the living **UX / UI Map** for **Travel Friends**. It tracks the exact parent-child screen hierarchy, every navigation tab, button, input, and modal, what each element does, and why it exists.

> **Maintenance Rule (`AGENTS.md` §4.3):** Whenever a view, tab, button, filter, or modal is added, renamed, moved, or removed in `frontend/`, update this file in the same change.

---

## 0. Global App Shell (`frontend/index.html` + `frontend/js/app.js`)

Always rendered around the active view.

- **App Shell (`#app`)**
  - **Sticky Top Navigation Bar (`#topbar-root` · `app.js`)**
    - **Brand Mark (`Travel Friends`)** -> Navigates home to **Meet Locals** (`discover`).
    - **Primary Navigation Tabs (Parent Views, plain text labels, no emojis):**
      - `Meet Locals` -> Opens the **Homepage / Locals Directory** (`discoverView.js`).
      - `World Map` -> Opens the **Interactive World Map** (`mapView.js`), synced with active discovery filters.
      - `Activities` -> Opens the **Activities Community Feed** (`activitiesView.js`).
      - `Messages` (with numeric unread/request badge when > 0) -> Opens **Chats, Friends & Requests** (`messagesView.js`).
      - `Pricing` -> Opens **Plans & Local Host Benefits** (`pricingView.js`).
    - **Account Utility Zone (Right Side):**
      - *When signed in:* **User Avatar Menu Button** (PFP + first name) -> Opens compact dropdown:
        - `My Profile` -> Opens own profile preview/edit modal.
        - `Saved Posts` -> Opens **Activities** filtered to `saved_only=true`.
        - `Help & Support` -> Opens **Help & Support** (`helpView.js`).
        - `Admin Panel` *(only shown if `store.can("admin:moderate")`)* -> Opens **Admin Moderation** (`adminView.js`).
        - `Sign Out` -> Calls `POST /api/auth/logout`, clears token, refreshes UI.
      - *When signed out:* `Sign In` button -> Opens **Auth Modal** (`openAuthModal`).
  - **Active View Container (`#view-root`)** -> Renders the active parent view.
  - **Quiet Footer (`#footer-root`)** -> Brand line, `Help & Support`, `Community Guidelines`, `Pricing`, `Privacy`.
  - **Collapsible Dev Sandbox Drawer (`#sandbox-bar-root` · `sandboxBar.js`)** *(localhost dev mode only)*
    - Collapsed by default as a small floating bottom-left button (`Dev: Free · 1/3`).
    - Clicking expands role/tier presets (`Free Wanderer`, `Explorer`, `Nomad Pro`, `Local Host`, `Admin`) and live quota counters (`Cold Intros: X/3`, `Activities: Unlimited`).
  - **Global Modal Layer (`#modal-root` · `modals.js`)** -> Profile, Create Post, Auth, Meetup, Upgrade Prompt.
  - **Toast Layer (`#toast-root`)** -> Auto-dismissing feedback banners (bottom-right).

---

## 1. Homepage: `Meet Locals` (`frontend/js/views/discoverView.js`)

**Purpose:** Browse locals worldwide, filter by destination or language, and connect before traveling.

- **`Meet Locals` (Parent View)**
  - **Compact Hero Section**
    - Single headline + concise 1-sentence value statement.
    - **Single Primary CTA:** `Explore World Map` -> Switches to **World Map** tab.
    - Inline quick-search field (`Where are you traveling next?`) -> Focuses/filters directory immediately.
  - **Unified Filter Bar** *(state shared with World Map)*
    - `Search city, name, or interest` (Text input, Enter triggers search) -> `GET /api/locals?search=...`.
    - `Country` (Dropdown) -> Filters locals immediately on change.
    - `Language` (Input or dropdown) -> Filters by spoken language.
    - `Verified Only` (Toggle, lock icon when on Free tier) -> Filters to verified locals; opens **Upgrade Modal** on Free tier.
    - `Reset` link (visible only when filters are active) -> Clears all filters.
  - **Locals Card Grid (`3-column responsive grid`)**
    - **Local Card (per member):**
      - Clean portrait photo (4:3), City & Country + Verified text label (no badge stack), Name, `@username`, 1-line bio, 3 inline interests separated by `·`, Languages, Host count.
      - `View Profile` button -> Opens **Local Profile & Connect Modal** (`openLocalProfileModal`).

---

## 2. `World Map` (`frontend/js/views/mapView.js`)

**Purpose:** Geographic discovery of locals and travelers via clickable portrait pins.

- **`World Map` (Parent View)**
  - **Synced Map Filter Bar** *(shares filter state with Meet Locals)*
    - `Search city or person`, `Country` dropdown, `Verified Only` toggle, and `List View` link (switches back to **Meet Locals** keeping filters).
  - **Region Quick-Jump Strip**
    - Plain text segmented buttons: `World`, `Europe`, `Asia`, `Americas`, `Africa`, `Oceania` -> Smoothly pans (`map.flyTo`).
  - **Interactive Map Canvas (Leaflet + CartoDB Voyager tiles; SVG fallback if offline)**
    - **Circular Portrait Pins** (per member with coordinates):
      - Clean circular avatar with subtle border; small verified check mark if verified.
      - *Hover:* Subtle scale + tooltip (`Name · City, Country`).
      - *Click:* Opens **Local Profile & Connect Modal**.
  - **Visible People Strip (Bottom Horizontal Dock)**
    - Compact avatar + name chips -> Pans map to their city and opens their profile modal.

---

## 3. `Activities` (`frontend/js/views/activitiesView.js`)

**Purpose:** Free community feed where locals and travelers share photos, videos, and local recommendations.

- **`Activities` (Parent View)**
  - **Header Row**
    - Title + single primary CTA: `Share Activity` -> Opens **Post an Activity Modal** (`openCreateActivityPostModal`).
  - **Compact Filter Toolbar (1 row on desktop)**
    - `Search city or activity` input, `Country` dropdown, `Media` dropdown (`All`, `Photos`, `Videos`), `Saved` toggle button.
  - **Category Filter Strip**
    - Clean segmented buttons (no emojis): `All`, `Culture & Art`, `Food & Drink`, `Outdoors`, `City Walk`, `Nightlife`, `Water & Surf`, `Day Trip`.
  - **Social Feed Stream (Single centered editorial column or 2-column grid)**
    - **Activity Post Card (per post):**
      - **Author Row (Clickable):** Avatar + Name + `Local` / `Local Pick` inline text + `City, Country · Category · Best time`. Clicking opens **Local Profile Modal**.
      - `Delete` icon button *(author or Admin only)* -> `DELETE /api/activities/posts/{id}`.
      - **Media Frame:** Clean `<img>` photo or HTML5 `<video controls>` player without heavy corner badges.
      - **Caption Block:** Bold Activity Title + concise description.
      - **Action Bar:** Heart icon + count (`POST .../like`), Comment icon + count (focuses input), Bookmark icon (`POST .../bookmark`).
      - **Comments Block:** Compact comment list + inline input (`Ask a question or leave a tip`) + `Post` button (`POST .../comments`).

---

## 4. `Messages` (`frontend/js/views/messagesView.js`)

**Purpose:** Direct chat, friend list, `@username` lookup, pending requests, and meetup scheduling.

- **`Messages` (Parent View)**
  - **Header & Sub-Tab Bar**
    - Displays user handle (`@username`).
    - `Chats (N)` -> Active conversations.
    - `Friends (N)` -> All accepted friends.
    - `Requests (M)` -> Incoming/outgoing requests and `@username` search.

  - **Child Sub-View A: `Chats` (Split Inbox + Thread)**
    - **Left Sidebar:** Conversation rows (avatar, name, city, last message preview, time).
    - **Right Panel:**
      - **Thread Header:** Clickable peer info (opens Profile Modal) + `Propose Meetup` button (opens **Propose Meetup Modal**).
      - **Meetup Proposal Card:** Title, date, time, spot, status (`Pending`, `Confirmed`, `Declined`) + `Accept` / `Decline` buttons for recipient.
      - **Message Feed & Composer:** Clean bubbles + text input + `Send`.

  - **Child Sub-View B: `Friends`**
    - Instant client-side filter (`Filter by name or @username`).
    - **Friend Card:** Avatar, Name, `@username`, City, connection context (`Connected`), `Message` (primary), `Profile` (secondary), `Remove` (subtle text action).

  - **Child Sub-View C: `Requests` (2-Column Layout)**
    - **Left Column (`Find by Username`):** Debounced `@username` search (`GET /api/messages/search-users?q=...`) with contextual button (`Add Friend`, `Accept`, `Pending`, `Message`).
    - **Right Column (`Pending Requests`):** Incoming requests (`Accept` / `Decline`) above sent requests (`Cancel`).

---

## 5. `Pricing` (`frontend/js/views/pricingView.js`)

**Purpose:** Clear comparison of Free, Explorer, Nomad Pro, and free Local Host access without technical jargon.

- **`Pricing` (Parent View)**
  - **Header + Billing Toggle (`Monthly` | `Annual`)**
  - **3-Column Plan Cards (`Wanderer €0`, `Explorer €7.99`, `Nomad Pro €16.99`)**
    - Concise audience subtitle, price, 4 to 5 concrete bullet points, 1 action button.
  - **Local Host Callout Banner (`Local Host · €0/month`)**
    - Short explanation that verified locals receive Explorer perks free when they travel + `Apply as Local Host` CTA.
  - **Human-Readable Comparison Table**
    - Concrete limits per row (`3 intros/month` vs `Unlimited`), linking to **Help & Support** for detailed plan rules.

---

## 6. `Help & Support` (`frontend/js/views/helpView.js`)

**Purpose:** Dedicated home for all feature explanations, safety guidance, plan FAQs, and support contact so product screens stay clean and uncluttered.

- **`Help & Support` (Parent View)**
  - **Search Bar:** Instant filter over FAQ items (`How do connections work?`, `How do I get verified?`, `What is included in Free?`).
  - **Topic Tabs:** `Getting Started`, `Safety & Verification`, `Meetups & Activities`, `Plans & Local Hosts`.
  - **Expandable FAQ Accordion:** Short, plain-language answers (2 to 3 sentences each).
  - **Contact Support Form:** Category select, email, message, validation, and confirmation state.

---

## 7. `Admin` (`frontend/js/views/adminView.js`)

**Purpose:** Trust, verification, feed moderation, and audit visibility (`admin:moderate` only).

- **`Admin` (Parent View, accessible via Account Menu)**
  - **Summary Metrics Row:** Members, Activity Posts, Comments, Connections (tabular numerals).
  - **Tabbed Moderation Workspace** (`Users`, `Posts`, `Audit Log`) so the screen stays focused instead of stacking three large tables at once.

---

## 8. Reusable Overlay Modals (`frontend/js/components/modals.js`)

- **Local Profile & Connect Modal (`openLocalProfileModal`)**
  - Portrait, Name, `@username`, City/Country, Verified label, Bio, Languages, Interests, recent Activity Posts, and a clean pre-trip intro form (`POST /api/messages/connect`).
- **Share Activity Modal (`openCreateActivityPostModal`)**
  - Upload dropzone (`image/*,video/*`) with preview, Title, City, Country, Category, Best Time, Description, `Publish`.
- **Propose Meetup Modal (`openProposeMeetupModal`)**
  - Title, Date, Time, Meeting Spot, Notes, `Send Proposal`.
- **Sign In / Create Account Modal (`openAuthModal`)**
  - Email + Password form, toggleable Registration form, and a subtle collapsible `Demo Accounts` section (dev mode only).
- **Upgrade Prompt Modal (`openPermissionModal`)**
  - Triggered by `403` responses. Shows a clear human explanation (no raw HTTP codes or backend keys), primary `View Plans` button, and a dev-only `Switch Tier` shortcut when on localhost.
