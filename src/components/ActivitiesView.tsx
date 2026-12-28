import { useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Heart,
  MessageCircle,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { ActivityCategory, ActivityPost, MemberProfile } from '../types/travel';
import { Avatar } from './Avatar';

interface ActivitiesViewProps {
  currentUser: MemberProfile | null;
  members: MemberProfile[];
  posts: ActivityPost[];
  initialSavedOnly?: boolean;
  onOpenCreatePost: () => void;
  onOpenProfile: (member: MemberProfile) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onAddComment: (postId: string, text: string) => { ok: boolean; error?: string };
  onDeletePost: (postId: string) => void;
}

const CATEGORIES: Array<'All' | ActivityCategory> = [
  'All',
  'Culture & Art',
  'Food & Drink',
  'Outdoors & Hike',
  'City Walk',
  'Nightlife',
  'Water & Surf',
  'Day Trip',
];

export function ActivitiesView({
  currentUser,
  members,
  posts,
  initialSavedOnly = false,
  onOpenCreatePost,
  onOpenProfile,
  onToggleLike,
  onToggleBookmark,
  onAddComment,
  onDeletePost,
}: ActivitiesViewProps) {
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('all');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [savedOnly, setSavedOnly] = useState(initialSavedOnly);
  const [category, setCategory] = useState<'All' | ActivityCategory>('All');
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const commentInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const countries = useMemo(
    () => Array.from(new Set(posts.map((p) => p.country))).sort(),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      if (country !== 'all' && post.country !== country) return false;
      if (mediaFilter !== 'all' && post.mediaType !== mediaFilter) return false;
      if (savedOnly && (!currentUser || !post.bookmarkedByIds.includes(currentUser.id))) {
        return false;
      }
      if (category !== 'All' && post.category !== category) return false;
      if (q) {
        const hay = `${post.title} ${post.description} ${post.city} ${post.country} ${post.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [posts, search, country, mediaFilter, savedOnly, category, currentUser]);

  const handleCommentSubmit = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const draft = commentDrafts[postId] ?? '';
    const res = onAddComment(postId, draft);
    if (res.ok) {
      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-7 space-y-5">
      {/* Header & Share CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Activities
          </h1>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Community photos, videos, and local recommendations. Free for everyone.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenCreatePost}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Share Photo / Video
        </button>
      </div>

      {/* Compact Filter Toolbar */}
      <div className="p-3 bg-white border border-[#E5E7EB] rounded-xl flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="feed-search" className="sr-only">
            Search city, country, or activity
          </label>
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="feed-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search city, country, or activity..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter activities by country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="px-3 py-2 text-xs font-medium bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827]"
          >
            <option value="all">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by media type"
            value={mediaFilter}
            onChange={(e) => setMediaFilter(e.target.value as 'all' | 'photo' | 'video')}
            className="px-3 py-2 text-xs font-medium bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827]"
          >
            <option value="all">All Media</option>
            <option value="photo">Photos Only</option>
            <option value="video">Videos Only</option>
          </select>

          <button
            type="button"
            onClick={() => setSavedOnly((prev) => !prev)}
            aria-pressed={savedOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              savedOnly
                ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            Saved
          </button>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div
        role="tablist"
        aria-label="Activity categories"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              category === cat
                ? 'bg-[#111827] text-white'
                : 'bg-white border border-[#E5E7EB] text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Social Media Stream */}
      {filteredPosts.length === 0 ? (
        <div className="p-10 bg-white border border-[#E5E7EB] rounded-xl text-center">
          <p className="text-sm font-semibold text-[#111827]">No activity posts found</p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Adjust your filters or share the first local recommendation for this spot.
          </p>
          <button
            type="button"
            onClick={onOpenCreatePost}
            className="mt-4 px-4 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
          >
            Share Photo / Video
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => {
            const author = members.find((m) => m.id === post.authorId);
            const liked = Boolean(currentUser && post.likedByIds.includes(currentUser.id));
            const saved = Boolean(currentUser && post.bookmarkedByIds.includes(currentUser.id));
            const canDelete = Boolean(
              currentUser &&
                (currentUser.id === post.authorId || currentUser.role === 'admin'),
            );

            return (
              <article
                key={post.id}
                className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden"
              >
                {/* Author Header */}
                <div className="px-5 py-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (author) onOpenProfile(author);
                    }}
                    className="flex items-center gap-3 text-left group min-w-0"
                  >
                    <Avatar
                      src={author?.avatarUrl}
                      name={author?.name ?? 'Member'}
                      initials={author?.initials ?? 'TF'}
                      size="sm"
                      verified={author?.verified}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] group-hover:underline truncate">
                        {author?.name ?? 'Member'}
                        {author?.role === 'local_host' ? (
                          <span className="font-normal text-[#0F766E]"> · Local</span>
                        ) : null}
                        {post.featured ? (
                          <span className="font-normal text-[#B45309]"> · Local Pick</span>
                        ) : null}
                      </p>
                      <p className="text-xs text-[#6B7280] truncate">
                        {post.city}, {post.country} · {post.category} · Best {post.bestTime}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-[#6B7280]">{post.createdAt}</span>
                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => onDeletePost(post.id)}
                        aria-label={`Delete post ${post.title}`}
                        className="p-1.5 text-[#6B7280] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-md transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {/* Media Stage */}
                {post.mediaUrl ? (
                  <div className="bg-[#111827] max-h-[480px] overflow-hidden flex items-center justify-center">
                    {post.mediaType === 'video' ? (
                      <video
                        src={post.mediaUrl}
                        controls
                        className="w-full max-h-[480px] object-contain"
                      />
                    ) : (
                      <img
                        src={post.mediaUrl}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-[480px] object-cover"
                      />
                    )}
                  </div>
                ) : null}

                {/* Social Action Row + Caption */}
                <div className="p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-5">
                      <button
                        type="button"
                        onClick={() => onToggleLike(post.id)}
                        aria-pressed={liked}
                        aria-label={`Like ${post.title}`}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium tabular-nums transition-colors ${
                          liked ? 'text-[#DC2626]' : 'text-[#4B5563] hover:text-[#111827]'
                        }`}
                      >
                        <Heart
                          className="w-4 h-4"
                          fill={liked ? 'currentColor' : 'none'}
                          aria-hidden="true"
                        />
                        {post.likedByIds.length}
                      </button>

                      <button
                        type="button"
                        onClick={() => commentInputRefs.current[post.id]?.focus()}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111827] tabular-nums"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        {post.comments.length} Comments
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(post.id)}
                      aria-pressed={saved}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        saved ? 'text-[#0F766E]' : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      <Bookmark
                        className="w-4 h-4"
                        fill={saved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      {saved ? 'Saved' : 'Save'}
                    </button>
                  </div>

                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#111827]">
                      {post.title}
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5563] leading-relaxed">
                      {post.description}
                    </p>
                  </div>

                  {/* Inline Comments */}
                  <div className="pt-3 border-t border-[#F3F4F6] space-y-2.5">
                    {post.comments.map((comment) => (
                      <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                        <Avatar
                          src={comment.authorAvatarUrl}
                          name={comment.authorName}
                          initials={comment.authorInitials}
                          size="xs"
                        />
                        <div className="flex-1 bg-[#F9FAFB] rounded-lg px-3 py-2">
                          <span className="font-semibold text-[#111827]">
                            {comment.authorName}
                          </span>
                          <span className="text-[#6B7280] ml-1.5">{comment.createdAt}</span>
                          <p className="mt-0.5 text-[#374151] leading-relaxed">{comment.text}</p>
                        </div>
                      </div>
                    ))}

                    <form
                      onSubmit={(e) => handleCommentSubmit(e, post.id)}
                      className="flex items-center gap-2 pt-1"
                    >
                      <label htmlFor={`comment-${post.id}`} className="sr-only">
                        Add a comment on {post.title}
                      </label>
                      <input
                        ref={(el) => {
                          commentInputRefs.current[post.id] = el;
                        }}
                        id={`comment-${post.id}`}
                        type="text"
                        value={commentDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Add a comment or ask a tip..."
                        className="flex-1 px-3 py-2 text-xs bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#0F766E] focus:bg-white"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-2 text-xs font-medium text-[#111827] border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg transition-colors whitespace-nowrap"
                      >
                        Post
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
