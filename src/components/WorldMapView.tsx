import { useMemo, useState } from 'react';
import { List, Lock, Search, ShieldCheck } from 'lucide-react';
import type { DiscoverFilters, MemberProfile, PermissionCheckResult } from '../types/travel';
import { checkPermission } from '../lib/permissions';
import { filterMembers } from '../lib/store';
import { Avatar } from './Avatar';

interface WorldMapViewProps {
  currentUser: MemberProfile | null;
  members: MemberProfile[];
  filters: DiscoverFilters;
  onChangeFilters: (next: DiscoverFilters) => void;
  onOpenProfile: (member: MemberProfile) => void;
  onSwitchToList: () => void;
  onPermissionBlocked: (result: PermissionCheckResult) => void;
}

type RegionId = 'world' | 'europe' | 'asia' | 'americas' | 'africa' | 'oceania';

interface RegionViewport {
  id: RegionId;
  label: string;
  viewBox: string;
}

const REGIONS: RegionViewport[] = [
  { id: 'world', label: 'World', viewBox: '0 0 1000 500' },
  { id: 'europe', label: 'Europe', viewBox: '435 55 160 120' },
  { id: 'asia', label: 'Asia', viewBox: '630 80 280 190' },
  { id: 'americas', label: 'Americas', viewBox: '120 75 260 320' },
  { id: 'africa', label: 'Africa', viewBox: '420 145 200 220' },
  { id: 'oceania', label: 'Oceania', viewBox: '760 270 210 160' },
];

function projectLatLng(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return { x, y };
}

export function WorldMapView({
  currentUser,
  members,
  filters,
  onChangeFilters,
  onOpenProfile,
  onSwitchToList,
  onPermissionBlocked,
}: WorldMapViewProps) {
  const [region, setRegion] = useState<RegionId>('world');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusedMemberId, setFocusedMemberId] = useState<string | null>(null);

  const countries = useMemo(
    () => Array.from(new Set(members.map((m) => m.country))).sort(),
    [members],
  );

  const advancedCheck = checkPermission(currentUser, 'locals:advanced_filters');
  const visibleMembers = useMemo(
    () => filterMembers(members, filters, currentUser?.id),
    [members, filters, currentUser?.id],
  );

  const activeRegion = REGIONS.find((r) => r.id === region) ?? REGIONS[0];

  const computedViewBox = useMemo(() => {
    if (focusedMemberId) {
      const target = visibleMembers.find((m) => m.id === focusedMemberId);
      if (target) {
        const pt = projectLatLng(target.latitude, target.longitude);
        const w = 240;
        const h = 120;
        const x = Math.max(0, Math.min(1000 - w, pt.x - w / 2));
        const y = Math.max(0, Math.min(500 - h, pt.y - h / 2));
        return `${x} ${y} ${w} ${h}`;
      }
    }
    return activeRegion.viewBox;
  }, [focusedMemberId, visibleMembers, activeRegion.viewBox]);

  const [vbX, vbY, vbW, vbH] = computedViewBox.split(' ').map(Number);

  const positionedPins = useMemo(() => {
    const raw = visibleMembers
      .map((member) => {
        const pt = projectLatLng(member.latitude, member.longitude);
        return {
          member,
          leftPct: ((pt.x - vbX) / vbW) * 100,
          topPct: ((pt.y - vbY) / vbH) * 100,
        };
      })
      .filter((p) => p.leftPct >= -5 && p.leftPct <= 105 && p.topPct >= -5 && p.topPct <= 105);

    // Gently separate overlapping portrait pins so every pin stays independently clickable
    const minDx = 4.6;
    const minDy = 10.5;
    for (let pass = 0; pass < 4; pass++) {
      for (let i = 0; i < raw.length; i++) {
        for (let j = i + 1; j < raw.length; j++) {
          const dx = raw[j].leftPct - raw[i].leftPct;
          const dy = raw[j].topPct - raw[i].topPct;
          if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
            const pushY = (minDy - Math.abs(dy)) / 2 + 0.4;
            const dirY = dy >= 0 ? 1 : -1;
            raw[i].topPct = Math.max(6, Math.min(94, raw[i].topPct - dirY * pushY));
            raw[j].topPct = Math.max(6, Math.min(94, raw[j].topPct + dirY * pushY));
            const pushX = 0.8;
            const dirX = dx >= 0 ? 1 : -1;
            raw[i].leftPct = Math.max(4, Math.min(96, raw[i].leftPct - dirX * pushX));
            raw[j].leftPct = Math.max(4, Math.min(96, raw[j].leftPct + dirX * pushX));
          }
        }
      }
    }
    return raw;
  }, [visibleMembers, vbX, vbY, vbW, vbH]);

  const handleToggleVerified = () => {
    if (!advancedCheck.allowed) {
      onPermissionBlocked(advancedCheck);
      return;
    }
    onChangeFilters({ ...filters, verifiedOnly: !filters.verifiedOnly });
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-7 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            World Map
          </h1>
          <p className="mt-0.5 text-sm text-[#4B5563]">
            Click any portrait pin to view a local profile and say hello before your trip.
          </p>
        </div>

        <button
          type="button"
          onClick={onSwitchToList}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-lg whitespace-nowrap self-start sm:self-auto"
        >
          <List className="w-4 h-4" aria-hidden="true" />
          List View
        </button>
      </div>

      {/* Synced Map Filter Bar */}
      <div className="p-3.5 bg-white border border-[#E5E7EB] rounded-xl flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        <div className="relative flex-1">
          <label htmlFor="map-search" className="sr-only">
            Find city, person, or interest
          </label>
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="map-search"
            type="search"
            value={filters.search}
            onChange={(e) => {
              setFocusedMemberId(null);
              onChangeFilters({ ...filters, search: e.target.value });
            }}
            placeholder="Find city, person, or interest..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#0F766E] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter map by country"
            value={filters.country}
            onChange={(e) => {
              setFocusedMemberId(null);
              onChangeFilters({ ...filters, country: e.target.value });
            }}
            className="px-3 py-2 text-sm bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg text-[#111827] focus:outline-none focus:border-[#0F766E]"
          >
            <option value="all">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleToggleVerified}
            aria-pressed={filters.verifiedOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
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

      {/* Continent Quick-Jump Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Jump to region"
          className="inline-flex flex-wrap items-center p-1 bg-[#EAECEF] rounded-lg gap-0.5"
        >
          {REGIONS.map((item) => {
            const active = region === item.id && !focusedMemberId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFocusedMemberId(null);
                  setRegion(item.id);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-[#111827] shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-mono tabular-nums text-[#6B7280]">
          {visibleMembers.length} pins visible
        </span>
      </div>

      {/* Interactive Cartographic Map Canvas */}
      <div
        data-testid="world-map-canvas"
        className="relative w-full h-[340px] sm:h-[420px] bg-[#E9F1F5] border border-[#D8E2E8] rounded-xl overflow-hidden select-none"
      >
        <svg
          viewBox={computedViewBox}
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full transition-all duration-300"
          aria-hidden="true"
        >
          {/* Subtle graticule lines */}
          <g stroke="#D3E0E8" strokeWidth="0.6">
            <line x1="0" y1="125" x2="1000" y2="125" />
            <line x1="0" y1="250" x2="1000" y2="250" />
            <line x1="0" y1="375" x2="1000" y2="375" />
            <line x1="250" y1="0" x2="250" y2="500" />
            <line x1="500" y1="0" x2="500" y2="500" />
            <line x1="750" y1="0" x2="750" y2="500" />
          </g>

          {/* Stylized clean landmass silhouettes */}
          <g fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1">
            {/* North America */}
            <path d="M95,70 L185,55 L265,70 L295,120 L255,175 L220,210 L195,225 L165,180 L135,140 L95,110 Z" />
            {/* Greenland */}
            <path d="M320,30 L395,25 L410,65 L355,85 L325,65 Z" />
            {/* South America */}
            <path d="M235,235 L295,245 L345,295 L325,365 L285,430 L260,425 L250,340 L225,275 Z" />
            {/* Europe */}
            <path d="M445,145 L465,115 L495,85 L545,65 L585,90 L575,135 L545,155 L495,155 L465,160 Z" />
            {/* Africa */}
            <path d="M445,170 L535,168 L585,205 L600,260 L565,335 L525,380 L495,355 L485,285 L445,245 L435,200 Z" />
            {/* Asia */}
            <path d="M580,85 L685,60 L820,70 L895,115 L880,175 L825,215 L775,245 L725,235 L680,210 L625,185 L585,155 Z" />
            {/* Japan arc */}
            <path d="M862,135 L880,125 L888,150 L870,165 Z" />
            {/* Indonesia / SE Asia */}
            <path d="M760,265 L830,270 L840,285 L770,282 Z" />
            {/* Australia */}
            <path d="M815,310 L905,305 L930,360 L895,400 L825,385 L805,345 Z" />
            {/* New Zealand */}
            <path d="M952,390 L968,382 L972,412 L955,418 Z" />
          </g>
        </svg>

        {/* Positioned Clickable Circular PFP Pins */}
        {positionedPins.map(({ member, leftPct, topPct }) => {
          const isHovered = hoveredId === member.id || focusedMemberId === member.id;

          return (
            <div
              key={member.id}
              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                isHovered ? 'z-30' : 'z-10'
              }`}
            >
              <button
                type="button"
                onMouseEnter={() => setHoveredId(member.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(member.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => onOpenProfile(member)}
                aria-label={`${member.name} in ${member.city}, ${member.country}`}
                className={`relative rounded-full transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                  isHovered ? 'scale-115 z-20' : 'hover:scale-110'
                }`}
              >
                <div className="p-0.5 rounded-full bg-white shadow-md ring-1 ring-[#111827]/15">
                  <Avatar
                    src={member.avatarUrl}
                    name={member.name}
                    initials={member.initials}
                    size="sm"
                    verified={member.verified}
                  />
                </div>
              </button>

              {isHovered ? (
                <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2.5 py-1 bg-[#111827] text-white text-xs rounded-md whitespace-nowrap shadow-md">
                  {member.name} · {member.city}, {member.country}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Bottom Quick Jump People Dock */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-3">
        <p className="text-xs font-medium text-[#6B7280] mb-2.5 px-1">
          Quick jump to member
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {visibleMembers.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => {
                setFocusedMemberId(member.id);
                onOpenProfile(member);
              }}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border border-[#E5E7EB] bg-[#FAFAFA] hover:bg-[#F3F4F6] hover:border-[#D1D5DB] transition-colors shrink-0"
            >
              <Avatar
                src={member.avatarUrl}
                name={member.name}
                initials={member.initials}
                size="xs"
                verified={member.verified}
              />
              <span className="text-xs font-medium text-[#111827] whitespace-nowrap">
                {member.name.split(' ')[0]} · {member.city}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
