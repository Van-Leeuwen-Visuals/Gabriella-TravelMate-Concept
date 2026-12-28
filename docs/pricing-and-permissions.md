# Travel Friends: Pricing & Permission-Based Access Control (PBAC)

## 1. Monetization Philosophy

- **Activities Feed is 100% free:** Posting photos or videos, liking, bookmarking, and commenting are unrestricted on every tier to keep community content vibrant.
- **Local Hosts get Explorer perks for €0:** Locals who welcome travelers are the foundation of the network, so `role=local_host` automatically inherits `explorer` permissions at no cost.
- **Fair anti-spam guardrails on Free Wanderer:** Free travelers can browse everyone, use the map, post in Activities, and send 3 monthly cold intros. Unlimited intros and advanced verified/interest filters unlock with Explorer or Nomad Pro.

## 2. Subscription Tiers & Roles

| Tier / Role | Monthly Price | Effective Tier | Target Audience |
| :--- | :--- | :--- | :--- |
| **Wanderer** (`tier=free, role=traveler`) | €0 | `free` | First-time travelers testing the community |
| **Explorer** (`tier=explorer, role=traveler`) | €7.99 | `explorer` | Active travelers visiting multiple cities |
| **Nomad Pro** (`tier=nomad_pro, role=traveler`) | €16.99 | `nomad_pro` | Frequent travelers and full-time nomads |
| **Local Host** (`tier=free, role=local_host`) | €0 | `explorer` | Locals welcoming visitors in their home city |
| **Admin** (`tier=nomad_pro, role=admin`) | Internal | `nomad_pro` | Trust, safety, verification, and feed moderation |

## 3. Permission Matrix (`src/lib/permissions.ts`)

| Permission Key | Free Wanderer | Explorer (€7.99) | Nomad Pro (€16.99) | Local Host (€0) | Admin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `locals:browse` | Included | Included | Included | Included | Included |
| `activities:full_access` | 100% Free | 100% Free | 100% Free | 100% Free | 100% Free |
| `messages:cold_intro` | 3 / month | Unlimited | Unlimited | Unlimited | Unlimited |
| `locals:advanced_filters` | Locked | Included | Included | Included | Included |
| `messages:direct_chat` | With friends | Unlimited | Unlimited | Unlimited | Unlimited |
| `messages:propose_meetup` | With friends | Unlimited | Unlimited | Unlimited | Unlimited |
| `admin:moderate` | Denied | Denied | Denied | Denied | Full access |

## 4. Testing Permissions Locally

Use the collapsible **Dev Sandbox Bar** in the bottom-left corner of the app to switch instantly between `Free Wanderer`, `Explorer (€7.99)`, `Nomad Pro (€16.99)`, `Local Host (€0)`, and `Admin`, inspect live Cold Intro quota usage, and verify audit log entries inside the `Admin` view.
