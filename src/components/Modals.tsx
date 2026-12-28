import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Calendar,
  Film,
  Image as ImageIcon,
  MapPin,
  MessageSquare,
  Send,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import type {
  ActivityCategory,
  ActivityPost,
  FriendConnection,
  MemberProfile,
} from '../types/travel';
import type { CreatePostInput, MeetupInput, RegisterMemberInput } from '../lib/store';
import { FREE_COLD_INTRO_LIMIT, getEffectiveTier, getTierDisplayName } from '../lib/permissions';
import { Avatar } from './Avatar';

const ACTIVITY_CATEGORIES: ActivityCategory[] = [
  'Culture & Art',
  'Food & Drink',
  'Outdoors & Hike',
  'City Walk',
  'Nightlife',
  'Water & Surf',
  'Day Trip',
];

/* -------------------------------------------------------------------------- */
/* 1. Local Profile & Cold Intro Modal                                        */
/* -------------------------------------------------------------------------- */

interface LocalProfileModalProps {
  member: MemberProfile | null;
  currentUser: MemberProfile | null;
  coldIntrosUsed: number;
  memberPosts: ActivityPost[];
  existingConnection: FriendConnection | null;
  onClose: () => void;
  onSendColdIntro: (targetUserId: string, introNote: string) => { ok: boolean; error?: string };
  onOpenExistingChat: (connectionId: string) => void;
  onOpenAuth: () => void;
}

export function LocalProfileModal({
  member,
  currentUser,
  coldIntrosUsed,
  memberPosts,
  existingConnection,
  onClose,
  onSendColdIntro,
  onOpenExistingChat,
  onOpenAuth,
}: LocalProfileModalProps) {
  const [introText, setIntroText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIntroText('');
    setError(null);
  }, [member?.id]);

  if (!member) return null;

  const isSelf = currentUser?.id === member.id;
  const effectiveTier = currentUser ? getEffectiveTier(currentUser) : 'free';
  const remainingIntros =
    effectiveTier === 'free' ? Math.max(0, FREE_COLD_INTRO_LIMIT - coldIntrosUsed) : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onSendColdIntro(member.id, introText);
    if (!res.ok) {
      setError(res.error ?? 'Could not send intro.');
      return;
    }
    setIntroText('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-profile-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white border border-[#E5E7EB] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-[#E5E7EB] px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              src={member.avatarUrl}
              name={member.name}
              initials={member.initials}
              size="lg"
              verified={member.verified}
            />
            <div className="min-w-0">
              <h2
                id="local-profile-title"
                className="font-display text-lg font-bold text-[#111827] truncate"
              >
                {member.name}
              </h2>
              <p className="text-xs text-[#6B7280] truncate">
                @{member.username} · {member.city}, {member.country}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                <span className="font-mono tabular-nums text-[#111827] font-medium">
                  {member.karma} karma
                </span>
                {member.verified ? (
                  <span className="text-[#0F766E] font-medium">Verified local</span>
                ) : null}
                {member.available ? (
                  <span className="text-[#4B5563]">Available to meet</span>
                ) : (
                  <span className="text-[#9CA3AF]">Currently away</span>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-lg hover:bg-[#F6F7F9]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <p className="text-sm font-medium text-[#111827]">{member.tagline}</p>
            <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">{member.bio}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E7EB]">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Languages
              </h3>
              <p className="mt-1 text-sm text-[#111827]">{member.languages.join(', ')}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                Interests
              </h3>
              <p className="mt-1 text-sm text-[#111827]">{member.interests.join(', ')}</p>
            </div>
          </div>

          {memberPosts.length > 0 ? (
            <div className="pt-3 border-t border-[#E5E7EB]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-2.5">
                Shared Activities ({memberPosts.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {memberPosts.slice(0, 4).map((post) => (
                  <div
                    key={post.id}
                    className="flex items-center gap-2.5 p-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]"
                  >
                    {post.mediaUrl ? (
                      <img
                        src={post.mediaUrl}
                        alt={post.title}
                        className="w-12 h-12 rounded-md object-cover shrink-0 border border-[#E5E7EB]"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#111827] truncate">{post.title}</p>
                      <p className="text-[11px] text-[#6B7280] truncate">
                        {post.city} · {post.category}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="pt-4 border-t border-[#E5E7EB]">
            {isSelf ? (
              <p className="text-xs text-[#6B7280]">This is your own profile.</p>
            ) : !currentUser ? (
              <div className="flex items-center justify-between gap-3 bg-[#F6F7F9] border border-[#E5E7EB] rounded-xl p-3.5">
                <p className="text-sm text-[#4B5563]">
                  Sign in to send an intro message to {member.name.split(' ')[0]}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg shrink-0"
                >
                  Sign In
                </button>
              </div>
            ) : existingConnection ? (
              <div className="flex items-center justify-between gap-3 bg-[#F0FDFA] border border-[#CCFBF1] rounded-xl p-3.5">
                <div className="flex items-center gap-2 text-sm text-[#0F766E] font-medium">
                  <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {existingConnection.status === 'accepted'
                      ? `You are connected with ${member.name.split(' ')[0]}.`
                      : `Friend request pending with ${member.name.split(' ')[0]}.`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenExistingChat(existingConnection.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#0D625C] rounded-lg shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  Open Chat
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="cold-intro-note"
                    className="text-sm font-semibold text-[#111827]"
                  >
                    Say hello before your trip
                  </label>
                  {remainingIntros !== null ? (
                    <span className="text-xs font-mono tabular-nums text-[#6B7280]">
                      {remainingIntros} of {FREE_COLD_INTRO_LIMIT} free intros left
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#0F766E]">Unlimited intros</span>
                  )}
                </div>
                <textarea
                  id="cold-intro-note"
                  rows={3}
                  value={introText}
                  onChange={(e) => {
                    setIntroText(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={`Hi ${member.name.split(' ')[0]}, I am visiting ${member.city} soon and would love to grab coffee or explore a neighborhood...`}
                  className="w-full px-3 py-2.5 text-sm text-[#111827] bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
                {error ? <p className="text-xs text-[#B91C1C]">{error}</p> : null}
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    Send Intro
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Create Activity Post Modal (100% Free)                                  */
/* -------------------------------------------------------------------------- */

interface CreateActivityPostModalProps {
  open: boolean;
  defaultCity?: string;
  defaultCountry?: string;
  onClose: () => void;
  onPublish: (input: CreatePostInput) => { ok: boolean; error?: string };
}

export function CreateActivityPostModal({
  open,
  defaultCity = '',
  defaultCountry = '',
  onClose,
  onPublish,
}: CreateActivityPostModalProps) {
  const [title, setTitle] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [country, setCountry] = useState(defaultCountry);
  const [category, setCategory] = useState<ActivityCategory>('City Walk');
  const [bestTime, setBestTime] = useState('Late afternoon');
  const [description, setDescription] = useState('');
  const [mediaType, setMediaType] = useState<'photo' | 'video'>('photo');
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setCity(defaultCity);
      setCountry(defaultCountry);
      setError(null);
    }
  }, [open, defaultCity, defaultCountry]);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setUploadedPreviewUrl(preview);
    setMediaType(file.type.startsWith('video/') ? 'video' : 'photo');
    setError(null);
  };

  const activeMediaUrl = uploadedPreviewUrl ?? mediaUrl.trim();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onPublish({
      title,
      city,
      country,
      category,
      bestTime,
      description,
      mediaType,
      mediaUrl: activeMediaUrl,
    });
    if (!res.ok) {
      setError(res.error ?? 'Check your post details.');
      return;
    }
    setTitle('');
    setDescription('');
    setMediaUrl('');
    setUploadedPreviewUrl(null);
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-post-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-[#E5E7EB] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white border-b border-[#E5E7EB] px-5 py-4 flex items-center justify-between">
          <div>
            <h2 id="create-post-title" className="font-display text-lg font-bold text-[#111827]">
              Share Photo or Video
            </h2>
            <p className="text-xs text-[#6B7280]">Activities feed is 100% free on every plan.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-lg hover:bg-[#F6F7F9]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#111827]">
              Upload Photo or Video
            </label>
            <label className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 border border-dashed border-[#D1D5DB] hover:border-[#0F766E] rounded-xl bg-[#F9FAFB] cursor-pointer text-center">
              <Upload className="w-5 h-5 text-[#6B7280]" aria-hidden="true" />
              <span className="text-xs font-medium text-[#111827]">
                Choose a photo or short clip from your device
              </span>
              <span className="text-[11px] text-[#6B7280]">JPG, PNG, WEBP, MP4, MOV</span>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {activeMediaUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-[#E5E7EB] bg-[#111827]">
                {mediaType === 'video' ? (
                  <video
                    src={activeMediaUrl}
                    controls
                    className="w-full max-h-52 object-cover"
                  />
                ) : (
                  <img
                    src={activeMediaUrl}
                    alt="Upload preview"
                    className="w-full max-h-52 object-cover"
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setUploadedPreviewUrl(null);
                    setMediaUrl('');
                  }}
                  aria-label="Remove media"
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-[#111827]/75 text-white hover:bg-[#111827]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2">
              <input
                type="url"
                value={mediaUrl}
                onChange={(e) => {
                  setMediaUrl(e.target.value);
                  setUploadedPreviewUrl(null);
                }}
                placeholder="Or paste an image/video URL (optional)"
                aria-label="Media URL"
                className="px-3 py-2 text-xs text-[#111827] bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
              <div className="inline-flex rounded-lg border border-[#E5E7EB] overflow-hidden">
                <button
                  type="button"
                  onClick={() => setMediaType('photo')}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium ${
                    mediaType === 'photo'
                      ? 'bg-[#111827] text-white'
                      : 'bg-white text-[#4B5563] hover:bg-[#F6F7F9]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                  Photo
                </button>
                <button
                  type="button"
                  onClick={() => setMediaType('video')}
                  className={`inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium border-l border-[#E5E7EB] ${
                    mediaType === 'video'
                      ? 'bg-[#111827] text-white'
                      : 'bg-white text-[#4B5563] hover:bg-[#F6F7F9]'
                  }`}
                >
                  <Film className="w-3.5 h-3.5" aria-hidden="true" />
                  Video
                </button>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="post-title" className="block text-xs font-semibold text-[#111827] mb-1">
              Title
            </label>
            <input
              id="post-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sunset ceramic workshop in Alfama"
              className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="post-city" className="block text-xs font-semibold text-[#111827] mb-1">
                City
              </label>
              <input
                id="post-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Lisbon"
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label
                htmlFor="post-country"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Country
              </label>
              <input
                id="post-country"
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Portugal"
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="post-category"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Category
              </label>
              <select
                id="post-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ActivityCategory)}
                className="w-full px-3 py-2 text-sm text-[#111827] bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              >
                {ACTIVITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="post-best-time"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Best Time
              </label>
              <input
                id="post-best-time"
                type="text"
                value={bestTime}
                onChange={(e) => setBestTime(e.target.value)}
                placeholder="Golden hour / Weekends"
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="post-description"
              className="block text-xs font-semibold text-[#111827] mb-1"
            >
              Description
            </label>
            <textarea
              id="post-description"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share what makes this local spot or meetup special, and any tips for visitors."
              className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {error ? <p className="text-xs text-[#B91C1C]">{error}</p> : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
            >
              Publish Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Propose Meetup Modal                                                    */
/* -------------------------------------------------------------------------- */

interface ProposeMeetupModalProps {
  open: boolean;
  partnerName?: string;
  onClose: () => void;
  onSubmit: (input: MeetupInput) => { ok: boolean; error?: string };
}

export function ProposeMeetupModal({
  open,
  partnerName,
  onClose,
  onSubmit,
}: ProposeMeetupModalProps) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-05-15');
  const [time, setTime] = useState('16:00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onSubmit({ title, date, time, location, notes });
    if (!res.ok) {
      setError(res.error ?? 'Fill in the meetup details.');
      return;
    }
    setTitle('');
    setLocation('');
    setNotes('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="propose-meetup-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#E5E7EB] px-5 py-4 flex items-center justify-between">
          <div>
            <h2
              id="propose-meetup-title"
              className="font-display text-lg font-bold text-[#111827]"
            >
              Propose Meetup
            </h2>
            {partnerName ? (
              <p className="text-xs text-[#6B7280]">With {partnerName}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-lg hover:bg-[#F6F7F9]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div>
            <label htmlFor="meetup-title" className="block text-xs font-semibold text-[#111827] mb-1">
              Activity or Title
            </label>
            <input
              id="meetup-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Coffee & neighborhood walk"
              className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="meetup-date"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Date
              </label>
              <input
                id="meetup-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
            <div>
              <label
                htmlFor="meetup-time"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Time
              </label>
              <input
                id="meetup-time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="meetup-location"
              className="block text-xs font-semibold text-[#111827] mb-1"
            >
              Public Meeting Location
            </label>
            <div className="relative">
              <MapPin
                className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="meetup-location"
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Cafe Fabrica, Rua das Portas"
                className="w-full pl-9 pr-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="meetup-notes"
              className="block text-xs font-semibold text-[#111827] mb-1"
            >
              Notes (optional)
            </label>
            <textarea
              id="meetup-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Bring comfortable walking shoes."
              className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
            />
          </div>

          {error ? <p className="text-xs text-[#B91C1C]">{error}</p> : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D625C] rounded-lg"
            >
              <Calendar className="w-4 h-4" aria-hidden="true" />
              Send Meetup Proposal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Auth / Switch Account Modal                                             */
/* -------------------------------------------------------------------------- */

interface AuthModalProps {
  open: boolean;
  members: MemberProfile[];
  currentUserId: string | null;
  onClose: () => void;
  onSelectDemoAccount: (userId: string) => void;
  onRegister: (input: RegisterMemberInput) => { ok: boolean; error?: string };
}

export function AuthModal({
  open,
  members,
  currentUserId,
  onClose,
  onSelectDemoAccount,
  onRegister,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [signInError, setSignInError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'traveler' | 'local_host'>('traveler');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [languages, setLanguages] = useState('English');
  const [regError, setRegError] = useState<string | null>(null);

  if (!open) return null;

  const demoAccounts = members.slice(0, 6);

  const handleEmailSignIn = (e: FormEvent) => {
    e.preventDefault();
    const query = emailInput.trim().toLowerCase();
    const found = members.find(
      (m) => m.email.toLowerCase() === query || m.username.toLowerCase() === query.replace(/^@/, ''),
    );
    if (!found) {
      setSignInError('No member found with that email or username. Pick a demo profile below.');
      return;
    }
    setSignInError(null);
    onSelectDemoAccount(found.id);
    onClose();
  };

  const handleRegisterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onRegister({ name, username, email, role, city, country, languages });
    if (!res.ok) {
      setRegError(res.error ?? 'Could not create account.');
      return;
    }
    setRegError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white border border-[#E5E7EB] rounded-2xl shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b border-[#E5E7EB] px-5 py-4 flex items-center justify-between">
          <div>
            <h2 id="auth-modal-title" className="font-display text-lg font-bold text-[#111827]">
              {mode === 'signin' ? 'Sign In or Switch Account' : 'Create Member Account'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[#6B7280] hover:text-[#111827] rounded-lg hover:bg-[#F6F7F9]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-2 p-1 bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'signin' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#4B5563]'
              }`}
            >
              Sign In / Demo
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors ${
                mode === 'register' ? 'bg-white text-[#111827] shadow-xs' : 'text-[#4B5563]'
              }`}
            >
              Join Free
            </button>
          </div>
        </div>

        {mode === 'signin' ? (
          <div className="p-5 space-y-5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B7280] mb-2.5">
                Instant Demo Accounts
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {demoAccounts.map((acc) => {
                  const isCurrent = acc.id === currentUserId;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        onSelectDemoAccount(acc.id);
                        onClose();
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-colors ${
                        isCurrent
                          ? 'border-[#0F766E] bg-[#F0FDFA]'
                          : 'border-[#E5E7EB] hover:bg-[#F9FAFB]'
                      }`}
                    >
                      <Avatar
                        src={acc.avatarUrl}
                        name={acc.name}
                        initials={acc.initials}
                        size="sm"
                        verified={acc.verified}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#111827] truncate">{acc.name}</p>
                        <p className="text-[11px] text-[#6B7280] truncate">
                          @{acc.username} · {getTierDisplayName(acc.tier, acc.role)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleEmailSignIn} className="pt-4 border-t border-[#E5E7EB] space-y-3">
              <label
                htmlFor="signin-email"
                className="block text-xs font-semibold text-[#111827]"
              >
                Sign in with email or @username
              </label>
              <div className="flex gap-2">
                <input
                  id="signin-email"
                  type="text"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    setSignInError(null);
                  }}
                  placeholder="sara@travelfriends.app or @ines_lx"
                  className="flex-1 px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg shrink-0"
                >
                  Sign In
                </button>
              </div>
              {signInError ? <p className="text-xs text-[#B91C1C]">{signInError}</p> : null}
            </form>
          </div>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="p-5 space-y-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#111827] mb-1">
                  Full Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-username"
                  className="block text-xs font-semibold text-[#111827] mb-1"
                >
                  Username
                </label>
                <input
                  id="reg-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="alex_travels"
                  className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-xs font-semibold text-[#111827] mb-1"
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label htmlFor="reg-role" className="block text-xs font-semibold text-[#111827] mb-1">
                  Account Type
                </label>
                <select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'traveler' | 'local_host')}
                  className="w-full px-3 py-2 text-sm text-[#111827] bg-white border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                >
                  <option value="traveler">Traveler (Free Wanderer)</option>
                  <option value="local_host">Local Host (Free Explorer perks)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-city" className="block text-xs font-semibold text-[#111827] mb-1">
                  Home City
                </label>
                <input
                  id="reg-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Rotterdam"
                  className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
              <div>
                <label
                  htmlFor="reg-country"
                  className="block text-xs font-semibold text-[#111827] mb-1"
                >
                  Country
                </label>
                <input
                  id="reg-country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Netherlands"
                  className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-languages"
                className="block text-xs font-semibold text-[#111827] mb-1"
              >
                Languages (comma separated)
              </label>
              <input
                id="reg-languages"
                type="text"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                placeholder="Dutch, English"
                className="w-full px-3 py-2 text-sm text-[#111827] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            {regError ? <p className="text-xs text-[#B91C1C]">{regError}</p> : null}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111827] rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
              >
                Create Account
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
