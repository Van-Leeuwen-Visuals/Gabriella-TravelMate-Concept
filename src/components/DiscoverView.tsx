import { useMemo } from 'react';
import { Lock, Map, Search, ShieldCheck } from 'lucide-react';
import type {
  ActivityPost,
  DiscoverFilters,
  MemberProfile,
  PermissionCheckResult,
} from '../types/travel';
import { checkPermission } from '../lib/permissions';
import { filterMembers } from '../lib/store';
import { Avatar } from './Avatar';

interface DiscoverViewProps {
  currentUser: MemberProfile | null;
  members: MemberProfile[];
  posts: ActivityPost[];
  filters: DiscoverFilters;
  onChangeFilters: (next: DiscoverFilters) => void;
  onOpenProfile: (member: MemberProfile) => void;
  onOpenMap: () => void;
  onPermissionBlocked: (result: PermissionCheckResult) => void;
}

export function DiscoverView({
  currentUser,
  members,
  posts,
  filters,
  onChangeFilters,
  onOpenProfile,
  onOpenMap,
  onPermissionBlocked,
}: DiscoverViewProps) {
  const countries = useMemo(() => {
    return Array.from(new Set(members.map((m) => m.country))).sort();
  }, [members]);

  const advancedCheck = checkPermission(currentUser, 'locals:advanced_filters');
  const filtered = useMemo(
    () => filterMembers(members, filters, currentUser?.id),
    [members, filters, currentUser?.id],
  );

  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.country !== 'all' ||
    Boolean(filters.language.trim()) ||
    Boolean(filters.interest.trim()) ||
    filters.verifiedOnly;

  const handleVerifiedToggle = () => {
    if (!advancedCheck.allowed) {
      onPermissionBlocked(advancedCheck);
      return;
    }
    onChangeFilters({ ...filters, verifiedOnly: !filters.verifiedOnly });
  };

  const handleInterestChange = (value: string) => {
    if (!advancedCheck.allowed) {
      onPermissionBlocked(advancedCheck);
      return;
    }
    onChangeFilters({ ...filters, interest: value });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 space-y-6">
      {/* Compact Product Header (No Marketing Hero) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Meet Locals
          </h1>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Find locals and travelers by city, language, or interest before your trip.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Map className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          Explore World Map
        </button>
      </div>

      {/* Unified Filter Bar */}
      <div className="p-3.5 bg-white border border-[#E5E7EB] rounded-xl flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <label htmlFor="discover-search" className="sr-only">
            Search city, name, or vibe
          </label>
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="discover-search"
            type="search"
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            placeholder="Search city, name, or vibe..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </div>

        <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2.5">
          <div>
            <label htmlFor="discover-country" className="sr-only">
              Country
            </label>
            <select
              id="discover-country"
              value={filters.country}
              onChange={(e) => onChangeFilters({ ...filters, country: e.target.value })}
              className="w-full sm:w-40 px-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0F766E]"
            >
              <option value="all">All Countries</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="discover-language" className="sr-only">
              Language
            </label>
            <input
              id="discover-language"
              type="text"
              value={filters.language}
              onChange={(e) => onChangeFilters({ ...filters, language: e.target.value })}
              placeholder="Language"
              className="w-full sm:w-40 px-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] focus:bg-white"
            />
          </div>

          <div className="relative">
            <label htmlFor="discover-interest" className="sr-only">
              Interest
            </label>
            {!advancedCheck.allowed ? (
              <Lock
                className="w-3.5 h-3.5 text-[#B45309] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            ) : null}
            <input
              id="discover-interest"
              type="text"
              value={filters.interest}
              onFocus={() => {
                if (!advancedCheck.allowed) onPermissionBlocked(advancedCheck);
              }}
              onChange={(e) => handleInterestChange(e.target.value)}
              placeholder="Interest"
              className="w-full sm:w-36 pl-3 pr-7 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] focus:bg-white"
            />
          </div>

          <button
            type="button"
            onClick={handleVerifiedToggle}
            aria-pressed={filters.verifiedOnly}
            className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              filters.verifiedOnly
                ? 'border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]'
                : 'border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]'
            }`}
          >
            {advancedCheck.allowed ? (
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Lock className="w-3.5 h-3.5 text-[#B45309]" aria-hidden="true" />
            )}
            Verified Only
          </button>
        </div>
      </div>

      {/* Results Row */}
      <div className="flex items-center justify-between text-xs text-[#6B7280]">
        <span className="tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'member' : 'members'}
        </span>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={() =>
              onChangeFilters({
                search: '',
                country: 'all',
                language: '',
                interest: '',
                verifiedOnly: false,
              })
            }
            className="text-[#0F766E] font-medium hover:underline"
          >
            Reset filters
          </button>
        ) : null}
      </div>

      {/* 3-Column Locals Card Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 bg-white border border-[#E5E7EB] rounded-xl text-center">
          <p className="text-sm font-semibold text-[#111827]">No locals match your filters</p>
          <p className="mt-1 text-xs text-[#4B5563]">
            Try clearing a language or country filter to see all available members.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((member) => {
            const postCount = posts.filter((p) => p.authorId === member.id).length;
            const roleLabel =
              member.role === 'local_host'
                ? 'Local Host'
                : member.role === 'admin'
                  ? 'Local Host'
                  : 'Traveler';

            return (
              <article
                key={member.id}
                className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between hover:border-[#D1D5DB] transition-colors"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <Avatar
                      src={member.avatarUrl}
                      name={member.name}
                      initials={member.initials}
                      size="lg"
                      verified={member.verified}
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-display text-base font-semibold text-[#111827] truncate">
                        {member.name}
                      </h2>
                      <p className="text-xs font-mono text-[#6B7280] truncate">
                        @{member.username}
                      </p>
                      <p className="mt-1 text-xs text-[#4B5563]">
                        {member.city}, {member.country} · {roleLabel}
                      </p>
                    </div>
                  </div>

                  <p className="mt-3.5 text-sm font-medium text-[#111827] leading-snug">
                    {member.tagline}
                  </p>
                  <p className="mt-1.5 text-xs text-[#4B5563] leading-relaxed line-clamp-2">
                    {member.bio}
                  </p>

                  <p className="mt-3 text-xs text-[#6B7280]">
                    {member.interests.slice(0, 4).join(' · ')}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Speaks {member.languages.join(', ')}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-[#F3F4F6] flex items-center justify-between gap-3">
                  <span className="text-xs font-mono tabular-nums text-[#6B7280]">
                    {postCount} {postCount === 1 ? 'post' : 'posts'} · {member.karma} karma
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenProfile(member)}
                    aria-label={`View and connect with ${member.name}`}
                    className="px-3.5 py-2 text-xs font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg transition-colors whitespace-nowrap"
                  >
                    View & Connect
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
