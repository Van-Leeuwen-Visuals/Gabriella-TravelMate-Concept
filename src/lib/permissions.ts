import type {
  MemberProfile,
  PermissionCheckResult,
  PermissionKey,
  SubscriptionTier,
  UserRole,
} from '../types/travel';

export const FREE_COLD_INTRO_LIMIT = 3;

export function getEffectiveTier(user: Pick<MemberProfile, 'role' | 'tier'>): SubscriptionTier {
  if (user.role === 'admin') return 'nomad_pro';
  if (user.role === 'local_host' && user.tier === 'free') return 'explorer';
  return user.tier;
}

export function getTierDisplayName(tier: SubscriptionTier, role?: UserRole): string {
  if (role === 'admin') return 'Admin';
  if (role === 'local_host' && tier === 'free') return 'Local Host';
  switch (tier) {
    case 'free':
      return 'Free Wanderer';
    case 'explorer':
      return 'Explorer';
    case 'nomad_pro':
      return 'Nomad Pro';
  }
}

export function checkPermission(
  user: MemberProfile | null,
  permission: PermissionKey,
  coldIntrosUsed = 0,
): PermissionCheckResult {
  if (permission === 'locals:browse' || permission === 'activities:full_access') {
    return { allowed: true, permission, remaining: null, limit: null };
  }

  if (!user) {
    return {
      allowed: false,
      permission,
      code: 'AUTH_REQUIRED',
      reason: 'Sign in or pick a demo account to continue.',
    };
  }

  const effectiveTier = getEffectiveTier(user);

  switch (permission) {
    case 'admin:moderate': {
      if (user.role !== 'admin') {
        return {
          allowed: false,
          permission,
          code: 'DENIED',
          reason: 'This area is restricted to platform moderators.',
        };
      }
      return { allowed: true, permission };
    }

    case 'locals:advanced_filters': {
      if (effectiveTier === 'free') {
        return {
          allowed: false,
          permission,
          code: 'DENIED',
          requiredTier: 'explorer',
          reason:
            'Verified-only and interest filters are included in Explorer, Nomad Pro, or verified Local Host accounts.',
        };
      }
      return { allowed: true, permission };
    }

    case 'messages:cold_intro': {
      if (effectiveTier === 'free') {
        const remaining = Math.max(0, FREE_COLD_INTRO_LIMIT - coldIntrosUsed);
        if (coldIntrosUsed >= FREE_COLD_INTRO_LIMIT) {
          return {
            allowed: false,
            permission,
            code: 'QUOTA_EXCEEDED',
            requiredTier: 'explorer',
            remaining: 0,
            limit: FREE_COLD_INTRO_LIMIT,
            reason: `You have used all ${FREE_COLD_INTRO_LIMIT} monthly cold intros on Free Wanderer. Upgrade to Explorer for unlimited intros.`,
          };
        }
        return {
          allowed: true,
          permission,
          remaining,
          limit: FREE_COLD_INTRO_LIMIT,
        };
      }
      return { allowed: true, permission, remaining: null, limit: null };
    }

    case 'messages:direct_chat':
    case 'messages:propose_meetup': {
      return { allowed: true, permission, remaining: null, limit: null };
    }
  }
}

export interface PermissionMatrixRow {
  label: string;
  key: PermissionKey;
  free: string;
  explorer: string;
  nomadPro: string;
  localHost: string;
  admin: string;
}

export const PERMISSION_MATRIX: PermissionMatrixRow[] = [
  {
    label: 'Browse Locals & World Map',
    key: 'locals:browse',
    free: 'Included',
    explorer: 'Included',
    nomadPro: 'Included',
    localHost: 'Included',
    admin: 'Included',
  },
  {
    label: 'Activities Feed (Post, Like, Save, Comment)',
    key: 'activities:full_access',
    free: '100% Free',
    explorer: '100% Free',
    nomadPro: '100% Free',
    localHost: '100% Free',
    admin: '100% Free',
  },
  {
    label: 'Monthly Cold Intros',
    key: 'messages:cold_intro',
    free: '3 / month',
    explorer: 'Unlimited',
    nomadPro: 'Unlimited',
    localHost: 'Unlimited',
    admin: 'Unlimited',
  },
  {
    label: 'Verified-Only & Interest Filters',
    key: 'locals:advanced_filters',
    free: 'Locked',
    explorer: 'Included',
    nomadPro: 'Included',
    localHost: 'Included',
    admin: 'Included',
  },
  {
    label: 'Direct Chat & Meetup Proposals',
    key: 'messages:propose_meetup',
    free: 'With friends',
    explorer: 'Unlimited',
    nomadPro: 'Unlimited',
    localHost: 'Unlimited',
    admin: 'Unlimited',
  },
  {
    label: 'Moderation, Verification & Audit Log',
    key: 'admin:moderate',
    free: 'No',
    explorer: 'No',
    nomadPro: 'No',
    localHost: 'No',
    admin: 'Full access',
  },
];
