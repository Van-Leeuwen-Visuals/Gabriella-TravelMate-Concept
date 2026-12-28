export type AppView =
  | 'discover'
  | 'map'
  | 'activities'
  | 'messages'
  | 'pricing'
  | 'help'
  | 'admin';

export type UserRole = 'traveler' | 'local_host' | 'admin';

export type SubscriptionTier = 'free' | 'explorer' | 'nomad_pro';

export type PermissionKey =
  | 'locals:browse'
  | 'locals:advanced_filters'
  | 'activities:full_access'
  | 'messages:cold_intro'
  | 'messages:direct_chat'
  | 'messages:propose_meetup'
  | 'admin:moderate';

export interface PermissionCheckResult {
  allowed: boolean;
  permission: PermissionKey;
  code?: 'DENIED' | 'QUOTA_EXCEEDED' | 'AUTH_REQUIRED';
  reason?: string;
  requiredTier?: SubscriptionTier;
  remaining?: number | null;
  limit?: number | null;
}

export interface MemberProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  tier: SubscriptionTier;
  verified: boolean;
  available: boolean;
  city: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  tagline: string;
  bio: string;
  languages: string[];
  interests: string[];
  karma: number;
  avatarUrl?: string;
  initials: string;
}

export type ActivityCategory =
  | 'Culture & Art'
  | 'Food & Drink'
  | 'Outdoors & Hike'
  | 'City Walk'
  | 'Nightlife'
  | 'Water & Surf'
  | 'Day Trip';

export interface ActivityComment {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorAvatarUrl?: string;
  authorInitials: string;
  text: string;
  createdAt: string;
}

export interface ActivityPost {
  id: string;
  authorId: string;
  title: string;
  description: string;
  city: string;
  country: string;
  category: ActivityCategory;
  bestTime: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
  featured: boolean;
  likedByIds: string[];
  bookmarkedByIds: string[];
  comments: ActivityComment[];
  createdAt: string;
}

export type ConnectionStatus = 'pending' | 'accepted';

export interface MeetupProposal {
  id: string;
  proposerId: string;
  title: string;
  date: string;
  time: string;
  location: string;
  notes: string;
  status: 'PROPOSED' | 'ACCEPTED' | 'DECLINED';
}

export interface DirectMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
}

export interface FriendConnection {
  id: string;
  requesterId: string;
  recipientId: string;
  status: ConnectionStatus;
  introNote?: string;
  messages: DirectMessage[];
  meetups: MeetupProposal[];
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorUsername: string;
  eventType: 'DENIED' | 'QUOTA_EXCEEDED' | 'SANDBOX_SWITCH' | 'ADMIN_ACTION';
  detail: string;
}

export interface DiscoverFilters {
  search: string;
  country: string;
  language: string;
  interest: string;
  verifiedOnly: boolean;
}

export interface AppState {
  currentUserId: string | null;
  coldIntrosUsedByUser: Record<string, number>;
  members: MemberProfile[];
  posts: ActivityPost[];
  connections: FriendConnection[];
  auditLogs: AuditLogEntry[];
}
