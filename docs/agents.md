# Travel Friends: Engineering & Agent Guidelines

This file defines the architecture rules, folder conventions, and maintenance checklist for any engineer or agent working on **Travel Friends**.

## 1. Tech Stack & Runtime

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@import "tailwindcss";`)
- **Icons:** `lucide-react` (clean stroke icons, minimal/zero emojis in UI controls)
- **Persistence:** Client-side `localStorage` (`travel_friends_app_v2`) managed through pure state reducers in `src/lib/store.ts`
- **Testing:** Built-in Node test runner (`npx tsx --test src/lib/permissions.test.ts src/lib/store.test.ts`)
- **Local Ports:**
  - `npm run dev` serves on `http://localhost:3000` (AI Studio preview)
  - `npm run dev:local` serves on `http://localhost:1111` (local testing)

## 2. File Structure

```text
/docs/
  agents.md                    # Agent rules and workflow guidelines
  documentation.md             # Stack, data models, and architecture reference
  pricing-and-permissions.md   # Subscription tiers, quotas, and PBAC matrix
  ui-ux-blueprint.md           # Full screen hierarchy and UX/UI parenting tree
/src/
  App.tsx                      # Root shell, shared DiscoverFilters, hash routing, modals
  index.css                    # Tailwind CSS import and font variables
  assets/images/               # Local editorial photography and member portraits
  types/travel.ts              # Shared TypeScript interfaces and permission keys
  data/seedData.ts             # Initial members (with lat/lng), activity posts, chats, logs
  lib/
    permissions.ts             # Pure PBAC engine (checkPermission, getEffectiveTier, PERMISSION_MATRIX)
    permissions.test.ts        # Unit tests for role/tier enforcement and quotas
    store.ts                   # Pure state actions, filters, audit logging, localStorage persistence
    store.test.ts              # Unit tests for filtering, cold intros, posts, and moderation
  components/
    Navbar.tsx                 # Sticky 3-zone top bar + user menu dropdown + mobile tab strip
    SandboxBar.tsx             # Collapsible bottom-left role/tier switcher and quota readout
    Avatar.tsx                 # Circular member avatar with verified checkmark badge
    DiscoverView.tsx           # Meet Locals directory with synced filter bar
    WorldMapView.tsx           # Interactive SVG World Map with clickable PFP pins and Quick Jump dock
    ActivitiesView.tsx         # 100% free social media feed (photo/video posts, likes, saves, comments)
    MessagesView.tsx           # Friends & Chat (Chats, Friends, Requests + @username search + Meetups)
    PricingView.tsx            # Plans (Wanderer, Explorer, Nomad Pro, Local Host) + live matrix
    HelpView.tsx               # Dedicated Help & Support page with FAQ search and contact form
    AdminView.tsx              # Admin KPIs, User Verification, Post Moderation, and Audit Log
    Modals.tsx                 # LocalProfileModal, CreateActivityPostModal, ProposeMeetupModal, AuthModal
    PermissionModal.tsx        # Human-friendly upgrade / sandbox switch prompt on gated actions
```

## 3. UI & Copy Principles

1. **Straight to the point:** Open directly into the live `Meet Locals` directory. Avoid marketing hero banners, fake testimonials, or repetitive feature explanations on functional views. Put how-to guidance in `Help & Support`.
2. **Synced directory and map state:** `DiscoverFilters` lives in `src/App.tsx` so switching between `Meet Locals` and `World Map` preserves country, search, language, interest, and verified filters.
3. **Minimal emoticons & clean typography:** Use `lucide-react` stroke icons in controls. Keep copy crisp and direct.
4. **Documentation sync:** Whenever a view, tab, modal, or permission key changes in `src/`, update `docs/ui-ux-blueprint.md` and `docs/pricing-and-permissions.md` in the same change.
5. **Test before shipping:** Run `npm test`, `npm run lint`, and `npm run build` after any change to `src/lib/` or `src/components/`.
