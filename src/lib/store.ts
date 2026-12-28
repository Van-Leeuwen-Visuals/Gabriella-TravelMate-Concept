import {
  SEED_AUDIT_LOGS,
  SEED_CONNECTIONS,
  SEED_MEMBERS,
  SEED_POSTS,
} from '../data/seedData';
import type {
  ActivityCategory,
  ActivityPost,
  AppState,
  AuditLogEntry,
  DiscoverFilters,
  FriendConnection,
  MemberProfile,
  PermissionCheckResult,
  SubscriptionTier,
  UserRole,
} from '../types/travel';
import { checkPermission } from './permissions';

export const STORAGE_KEY = 'travel_friends_app_v2';

function nowTime(): string {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function createInitialState(): AppState {
  return {
    currentUserId: 'user-sara',
    coldIntrosUsedByUser: {
      'user-sara': 1,
    },
    members: SEED_MEMBERS.map((m) => ({
      ...m,
      languages: [...m.languages],
      interests: [...m.interests],
    })),
    posts: SEED_POSTS.map((p) => ({
      ...p,
      likedByIds: [...p.likedByIds],
      bookmarkedByIds: [...p.bookmarkedByIds],
      comments: p.comments.map((c) => ({ ...c })),
    })),
    connections: SEED_CONNECTIONS.map((c) => ({
      ...c,
      messages: c.messages.map((m) => ({ ...m })),
      meetups: c.meetups.map((mp) => ({ ...mp })),
    })),
    auditLogs: SEED_AUDIT_LOGS.map((l) => ({ ...l })),
  };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.posts)) {
      return createInitialState();
    }
    return {
      ...createInitialState(),
      ...parsed,
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage limits
  }
}

export function getCurrentUser(state: AppState): MemberProfile | null {
  if (!state.currentUserId) return null;
  return state.members.find((m) => m.id === state.currentUserId) ?? null;
}

export function getColdIntrosUsed(state: AppState): number {
  if (!state.currentUserId) return 0;
  return state.coldIntrosUsedByUser[state.currentUserId] ?? 0;
}

export function appendAuditLog(
  state: AppState,
  eventType: AuditLogEntry['eventType'],
  detail: string,
): AppState {
  const user = getCurrentUser(state);
  const entry: AuditLogEntry = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowTime(),
    actorName: user?.name ?? 'Guest',
    actorUsername: user?.username ?? 'guest',
    eventType,
    detail,
  };
  return {
    ...state,
    auditLogs: [entry, ...state.auditLogs].slice(0, 50),
  };
}

export function filterMembers(
  members: MemberProfile[],
  filters: DiscoverFilters,
  excludeUserId?: string | null,
): MemberProfile[] {
  const q = filters.search.trim().toLowerCase();
  const lang = filters.language.trim().toLowerCase();
  const interest = filters.interest.trim().toLowerCase();

  return members.filter((member) => {
    if (excludeUserId && member.id === excludeUserId) return false;
    if (filters.country && filters.country !== 'all' && member.country !== filters.country) {
      return false;
    }
    if (filters.verifiedOnly && !member.verified) return false;
    if (lang && !member.languages.some((l) => l.toLowerCase().includes(lang))) {
      return false;
    }
    if (interest && !member.interests.some((i) => i.toLowerCase().includes(interest))) {
      return false;
    }
    if (q) {
      const hay = [
        member.name,
        member.username,
        member.city,
        member.country,
        member.tagline,
        member.bio,
        ...member.interests,
        ...member.languages,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sandboxSwitchUser(
  state: AppState,
  tier: SubscriptionTier,
  role: UserRole,
): AppState {
  const userId = state.currentUserId ?? 'user-sara';
  const nextMembers = state.members.map((m) =>
    m.id === userId ? { ...m, tier, role, verified: role !== 'traveler' || tier !== 'free' } : m,
  );
  const updated: AppState = {
    ...state,
    currentUserId: userId,
    members: nextMembers,
  };
  return appendAuditLog(
    updated,
    'SANDBOX_SWITCH',
    `Switched active session to tier=${tier}, role=${role}`,
  );
}

export function switchAccount(state: AppState, userId: string | null): AppState {
  return {
    ...state,
    currentUserId: userId,
  };
}

export interface RegisterMemberInput {
  name: string;
  username: string;
  email: string;
  role: 'traveler' | 'local_host';
  city: string;
  country: string;
  languages: string;
}

export function registerMember(
  state: AppState,
  input: RegisterMemberInput,
): { ok: boolean; state: AppState; error?: string } {
  const name = input.name.trim();
  const cleanUsername = input.username.trim().replace(/^@/, '').toLowerCase();
  const email = input.email.trim().toLowerCase();

  if (name.length < 2) return { ok: false, state, error: 'Enter your full name.' };
  if (cleanUsername.length < 3) {
    return { ok: false, state, error: 'Username must be at least 3 characters.' };
  }
  if (state.members.some((m) => m.username.toLowerCase() === cleanUsername)) {
    return { ok: false, state, error: 'That username is already taken.' };
  }
  if (!email.includes('@')) return { ok: false, state, error: 'Enter a valid email address.' };
  if (!input.city.trim() || !input.country.trim()) {
    return { ok: false, state, error: 'Enter your home city and country.' };
  }

  const initials = name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const newMember: MemberProfile = {
    id: `user-${Date.now()}`,
    name,
    username: cleanUsername,
    email,
    role: input.role,
    tier: 'free',
    verified: false,
    available: true,
    city: input.city.trim(),
    country: input.country.trim(),
    countryCode: input.country.trim().slice(0, 2).toUpperCase(),
    latitude: 51.5072,
    longitude: -0.1276,
    tagline: `New ${input.role === 'local_host' ? 'local host' : 'traveler'} from ${input.city.trim()}.`,
    bio: 'Excited to connect with locals and travelers around the world.',
    languages: input.languages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    interests: ['City Walk', 'Food & Drink'],
    karma: 5,
    initials,
  };

  return {
    ok: true,
    state: {
      ...state,
      currentUserId: newMember.id,
      members: [newMember, ...state.members],
    },
  };
}

export interface ActionResult {
  ok: boolean;
  state: AppState;
  error?: string;
  permissionFailure?: PermissionCheckResult;
  createdId?: string;
}

export function sendColdIntroOrFriendRequest(
  state: AppState,
  targetUserId: string,
  introNote: string,
  isColdIntro: boolean,
): ActionResult {
  const user = getCurrentUser(state);
  if (!user) {
    return {
      ok: false,
      state,
      error: 'Please sign in first.',
      permissionFailure: checkPermission(null, 'messages:cold_intro', 0),
    };
  }
  if (targetUserId === user.id) {
    return { ok: false, state, error: 'You cannot connect with yourself.' };
  }

  const existing = state.connections.find(
    (c) =>
      (c.requesterId === user.id && c.recipientId === targetUserId) ||
      (c.requesterId === targetUserId && c.recipientId === user.id),
  );
  if (existing) {
    return { ok: true, state, createdId: existing.id };
  }

  if (isColdIntro) {
    if (introNote.trim().length < 12) {
      return {
        ok: false,
        state,
        error: 'Write a short personal intro of at least 12 characters.',
      };
    }
    const used = getColdIntrosUsed(state);
    const perm = checkPermission(user, 'messages:cold_intro', used);
    if (!perm.allowed) {
      const logged = appendAuditLog(
        state,
        perm.code === 'QUOTA_EXCEEDED' ? 'QUOTA_EXCEEDED' : 'DENIED',
        `Blocked messages:cold_intro (${used}/3 used)`,
      );
      return { ok: false, state: logged, error: perm.reason, permissionFailure: perm };
    }
  }

  const newConn: FriendConnection = {
    id: `conn-${Date.now()}`,
    requesterId: user.id,
    recipientId: targetUserId,
    status: isColdIntro ? 'accepted' : 'pending',
    introNote: introNote.trim() || undefined,
    messages: introNote.trim()
      ? [
          {
            id: `msg-${Date.now()}`,
            senderId: user.id,
            text: introNote.trim(),
            timestamp: nowTime(),
          },
        ]
      : [],
    meetups: [],
    createdAt: 'Just now',
  };

  const nextUsed = isColdIntro
    ? {
        ...state.coldIntrosUsedByUser,
        [user.id]: getColdIntrosUsed(state) + 1,
      }
    : state.coldIntrosUsedByUser;

  return {
    ok: true,
    createdId: newConn.id,
    state: {
      ...state,
      coldIntrosUsedByUser: nextUsed,
      connections: [newConn, ...state.connections],
    },
  };
}

export function acceptFriendRequest(state: AppState, connectionId: string): AppState {
  return {
    ...state,
    connections: state.connections.map((c) =>
      c.id === connectionId ? { ...c, status: 'accepted' } : c,
    ),
  };
}

export function removeConnection(state: AppState, connectionId: string): AppState {
  return {
    ...state,
    connections: state.connections.filter((c) => c.id !== connectionId),
  };
}

export function sendDirectMessage(
  state: AppState,
  connectionId: string,
  text: string,
): ActionResult {
  const user = getCurrentUser(state);
  if (!user) {
    return {
      ok: false,
      state,
      error: 'Sign in to send messages.',
      permissionFailure: checkPermission(null, 'messages:direct_chat', 0),
    };
  }
  const clean = text.trim();
  if (!clean) return { ok: false, state, error: 'Type a message first.' };

  return {
    ok: true,
    state: {
      ...state,
      connections: state.connections.map((c) =>
        c.id === connectionId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                  senderId: user.id,
                  text: clean,
                  timestamp: nowTime(),
                },
              ],
            }
          : c,
      ),
    },
  };
}

export interface MeetupInput {
  title: string;
  date: string;
  time: string;
  location: string;
  notes: string;
}

export function proposeMeetupInChat(
  state: AppState,
  connectionId: string,
  input: MeetupInput,
): ActionResult {
  const user = getCurrentUser(state);
  if (!user) {
    return {
      ok: false,
      state,
      error: 'Sign in to propose a meetup.',
      permissionFailure: checkPermission(null, 'messages:propose_meetup', 0),
    };
  }
  if (input.title.trim().length < 3 || !input.date.trim() || !input.location.trim()) {
    return { ok: false, state, error: 'Enter title, date, and meeting location.' };
  }

  return {
    ok: true,
    state: {
      ...state,
      connections: state.connections.map((c) =>
        c.id === connectionId
          ? {
              ...c,
              meetups: [
                ...c.meetups,
                {
                  id: `mp-${Date.now()}`,
                  proposerId: user.id,
                  title: input.title.trim(),
                  date: input.date.trim(),
                  time: input.time.trim() || '15:00',
                  location: input.location.trim(),
                  notes: input.notes.trim(),
                  status: 'PROPOSED',
                },
              ],
            }
          : c,
      ),
    },
  };
}

export function respondToMeetup(
  state: AppState,
  connectionId: string,
  meetupId: string,
  decision: 'ACCEPTED' | 'DECLINED',
): AppState {
  return {
    ...state,
    connections: state.connections.map((c) =>
      c.id === connectionId
        ? {
            ...c,
            meetups: c.meetups.map((mp) =>
              mp.id === meetupId ? { ...mp, status: decision } : mp,
            ),
          }
        : c,
    ),
  };
}

export interface CreatePostInput {
  title: string;
  description: string;
  city: string;
  country: string;
  category: ActivityCategory;
  bestTime: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
}

export function createActivityPost(state: AppState, input: CreatePostInput): ActionResult {
  const user = getCurrentUser(state);
  if (!user) {
    return {
      ok: false,
      state,
      error: 'Sign in to share an activity.',
      permissionFailure: checkPermission(null, 'messages:direct_chat', 0),
    };
  }
  if (input.title.trim().length < 4) {
    return { ok: false, state, error: 'Add a clear title (min. 4 characters).' };
  }
  if (!input.city.trim() || !input.country.trim()) {
    return { ok: false, state, error: 'Enter both city and country.' };
  }
  if (input.description.trim().length < 12) {
    return { ok: false, state, error: 'Write a short activity description (min. 12 characters).' };
  }

  const newPost: ActivityPost = {
    id: `post-${Date.now()}`,
    authorId: user.id,
    title: input.title.trim(),
    description: input.description.trim(),
    city: input.city.trim(),
    country: input.country.trim(),
    category: input.category,
    bestTime: input.bestTime.trim() || 'Anytime',
    mediaType: input.mediaType,
    mediaUrl: input.mediaUrl.trim(),
    featured: false,
    likedByIds: [],
    bookmarkedByIds: [],
    comments: [],
    createdAt: 'Just now',
  };

  return {
    ok: true,
    createdId: newPost.id,
    state: {
      ...state,
      posts: [newPost, ...state.posts],
    },
  };
}

export function toggleLikePost(state: AppState, postId: string): AppState {
  const user = getCurrentUser(state);
  if (!user) return state;
  return {
    ...state,
    posts: state.posts.map((p) => {
      if (p.id !== postId) return p;
      const liked = p.likedByIds.includes(user.id);
      return {
        ...p,
        likedByIds: liked
          ? p.likedByIds.filter((id) => id !== user.id)
          : [...p.likedByIds, user.id],
      };
    }),
  };
}

export function toggleBookmarkPost(state: AppState, postId: string): AppState {
  const user = getCurrentUser(state);
  if (!user) return state;
  return {
    ...state,
    posts: state.posts.map((p) => {
      if (p.id !== postId) return p;
      const saved = p.bookmarkedByIds.includes(user.id);
      return {
        ...p,
        bookmarkedByIds: saved
          ? p.bookmarkedByIds.filter((id) => id !== user.id)
          : [...p.bookmarkedByIds, user.id],
      };
    }),
  };
}

export function addPostComment(state: AppState, postId: string, text: string): ActionResult {
  const user = getCurrentUser(state);
  if (!user) {
    return {
      ok: false,
      state,
      error: 'Sign in to comment.',
      permissionFailure: checkPermission(null, 'messages:direct_chat', 0),
    };
  }
  const clean = text.trim();
  if (!clean) return { ok: false, state, error: 'Write a comment first.' };

  return {
    ok: true,
    state: {
      ...state,
      posts: state.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  authorId: user.id,
                  authorName: user.name,
                  authorUsername: user.username,
                  authorAvatarUrl: user.avatarUrl,
                  authorInitials: user.initials,
                  text: clean,
                  createdAt: 'Just now',
                },
              ],
            }
          : p,
      ),
    },
  };
}

export function deleteActivityPost(state: AppState, postId: string): AppState {
  const user = getCurrentUser(state);
  const post = state.posts.find((p) => p.id === postId);
  if (!user || !post) return state;
  if (post.authorId !== user.id && user.role !== 'admin') return state;

  const updated: AppState = {
    ...state,
    posts: state.posts.filter((p) => p.id !== postId),
  };
  if (user.role === 'admin') {
    return appendAuditLog(updated, 'ADMIN_ACTION', `Deleted activity post "${post.title}"`);
  }
  return updated;
}

export function adminToggleVerifyMember(state: AppState, targetUserId: string): AppState {
  const actor = getCurrentUser(state);
  if (!actor || actor.role !== 'admin') return state;
  const target = state.members.find((m) => m.id === targetUserId);
  if (!target) return state;

  const nextVerified = !target.verified;
  const updated: AppState = {
    ...state,
    members: state.members.map((m) =>
      m.id === targetUserId ? { ...m, verified: nextVerified } : m,
    ),
  };
  return appendAuditLog(
    updated,
    'ADMIN_ACTION',
    `${nextVerified ? 'Verified' : 'Revoked verification for'} @${target.username}`,
  );
}

export function adminToggleFeaturePost(state: AppState, postId: string): AppState {
  const actor = getCurrentUser(state);
  if (!actor || actor.role !== 'admin') return state;
  const post = state.posts.find((p) => p.id === postId);
  if (!post) return state;

  const nextFeatured = !post.featured;
  const updated: AppState = {
    ...state,
    posts: state.posts.map((p) => (p.id === postId ? { ...p, featured: nextFeatured } : p)),
  };
  return appendAuditLog(
    updated,
    'ADMIN_ACTION',
    `${nextFeatured ? 'Featured' : 'Unfeatured'} post "${post.title}"`,
  );
}
