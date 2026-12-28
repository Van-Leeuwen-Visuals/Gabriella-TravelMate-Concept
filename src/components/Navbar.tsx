import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Compass,
  HelpCircle,
  LogOut,
  Users,
} from 'lucide-react';
import type { AppView, MemberProfile } from '../types/travel';
import { getTierDisplayName } from '../lib/permissions';
import { Avatar } from './Avatar';

interface NavbarProps {
  activeView: AppView;
  currentUser: MemberProfile | null;
  pendingRequestsCount: number;
  onNavigate: (view: AppView) => void;
  onOpenSavedPosts: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

interface NavItem {
  id: AppView;
  label: string;
}

const BASE_NAV: NavItem[] = [
  { id: 'discover', label: 'Meet Locals' },
  { id: 'map', label: 'World Map' },
  { id: 'activities', label: 'Activities' },
  { id: 'messages', label: 'Friends & Chat' },
  { id: 'pricing', label: 'Pricing' },
];

export function Navbar({
  activeView,
  currentUser,
  pendingRequestsCount,
  onNavigate,
  onOpenSavedPosts,
  onOpenAuth,
  onSignOut,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: NavItem[] =
    currentUser?.role === 'admin'
      ? [...BASE_NAV, { id: 'admin', label: 'Admin' }]
      : BASE_NAV;

  const firstName = currentUser ? currentUser.name.split(' ')[0] : '';
  const tierLabel = currentUser
    ? getTierDisplayName(currentUser.tier, currentUser.role)
    : '';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="inline-flex items-center gap-2 text-[#111827] hover:opacity-85 shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#111827] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-display font-bold text-base tracking-tight">
            Travel Friends
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'text-[#0F766E] bg-[#F0FDFA]'
                    : 'text-[#4B5563] hover:text-[#111827] hover:bg-[#F6F7F9]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'messages' && pendingRequestsCount > 0 ? (
                  <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-mono font-semibold text-white bg-[#0F766E] rounded-full tabular-nums">
                    {pendingRequestsCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0" ref={menuRef}>
          <button
            type="button"
            onClick={() => onNavigate('help')}
            aria-current={activeView === 'help' ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-sm font-medium rounded-lg transition-colors ${
              activeView === 'help'
                ? 'text-[#0F766E] bg-[#F0FDFA]'
                : 'text-[#4B5563] hover:text-[#111827] hover:bg-[#F6F7F9]'
            }`}
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
            <span>Help</span>
          </button>

          {currentUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Open account menu"
                className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E5E7EB] hover:bg-[#F6F7F9] transition-colors"
              >
                <Avatar
                  src={currentUser.avatarUrl}
                  name={currentUser.name}
                  initials={currentUser.initials}
                  size="xs"
                  verified={currentUser.verified}
                />
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-semibold text-[#111827]">{firstName}</div>
                  <div className="text-[10px] text-[#6B7280]">{tierLabel}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white border border-[#E5E7EB] rounded-xl shadow-lg py-1.5 z-40"
                >
                  <div className="px-3.5 py-2 border-b border-[#E5E7EB]">
                    <p className="text-xs font-semibold text-[#111827] truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[11px] text-[#6B7280] truncate">
                      @{currentUser.username} · {tierLabel}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSavedPosts();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F6F7F9]"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                    Saved Posts
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onNavigate('help');
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F6F7F9]"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                    Help & Support
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#111827] hover:bg-[#F6F7F9]"
                  >
                    <Users className="w-3.5 h-3.5 text-[#6B7280]" aria-hidden="true" />
                    Switch Account
                  </button>

                  <div className="my-1 border-t border-[#E5E7EB]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSignOut();
                    }}
                    className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-3.5 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
            >
              Sign In
            </button>
          )}
        </div>
      </div>

      {/* Mobile horizontal tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#E5E7EB] px-3 py-1.5 flex items-center gap-1 overflow-x-auto bg-white"
      >
        {navItems.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                active ? 'text-[#0F766E] bg-[#F0FDFA]' : 'text-[#4B5563]'
              }`}
            >
              {item.label}
              {item.id === 'messages' && pendingRequestsCount > 0
                ? ` (${pendingRequestsCount})`
                : ''}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => onNavigate('help')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
            activeView === 'help' ? 'text-[#0F766E] bg-[#F0FDFA]' : 'text-[#4B5563]'
          }`}
        >
          Help
        </button>
      </nav>
    </header>
  );
}
