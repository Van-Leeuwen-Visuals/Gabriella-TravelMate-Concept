import { useState } from 'react';
import { ChevronDown, ChevronUp, RotateCcw, SlidersHorizontal } from 'lucide-react';
import type { MemberProfile, SubscriptionTier, UserRole } from '../types/travel';
import { FREE_COLD_INTRO_LIMIT, getEffectiveTier, getTierDisplayName } from '../lib/permissions';

interface SandboxBarProps {
  currentUser: MemberProfile | null;
  coldIntrosUsed: number;
  onSwitchPreset: (tier: SubscriptionTier, role: UserRole) => void;
  onResetDemo: () => void;
}

interface PresetOption {
  id: string;
  label: string;
  sublabel: string;
  tier: SubscriptionTier;
  role: UserRole;
}

const PRESETS: PresetOption[] = [
  { id: 'free', label: 'Free Wanderer', sublabel: '€0', tier: 'free', role: 'traveler' },
  { id: 'explorer', label: 'Explorer', sublabel: '€7.99', tier: 'explorer', role: 'traveler' },
  { id: 'nomad', label: 'Nomad Pro', sublabel: '€16.99', tier: 'nomad_pro', role: 'traveler' },
  { id: 'host', label: 'Local Host', sublabel: '€0', tier: 'free', role: 'local_host' },
  { id: 'admin', label: 'Admin', sublabel: 'Mod', tier: 'nomad_pro', role: 'admin' },
];

export function SandboxBar({
  currentUser,
  coldIntrosUsed,
  onSwitchPreset,
  onResetDemo,
}: SandboxBarProps) {
  const [expanded, setExpanded] = useState(false);

  const effectiveTier = currentUser ? getEffectiveTier(currentUser) : 'free';
  const tierLabel = currentUser
    ? getTierDisplayName(currentUser.tier, currentUser.role)
    : 'Signed Out';
  const introQuotaText =
    effectiveTier === 'free'
      ? `${coldIntrosUsed}/${FREE_COLD_INTRO_LIMIT}`
      : 'Unlimited';

  const isPresetActive = (p: PresetOption): boolean => {
    if (!currentUser) return false;
    return currentUser.tier === p.tier && currentUser.role === p.role;
  };

  return (
    <div
      className="fixed bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)]"
      aria-label="Permission Sandbox Controls"
    >
      {expanded ? (
        <div className="w-[340px] max-w-full bg-white border border-[#E5E7EB] rounded-xl shadow-lg p-3.5 text-[#111827]">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#111827]">
                Role & Plan Sandbox
              </span>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Collapse sandbox bar"
              className="p-1 text-[#6B7280] hover:text-[#111827] rounded-md"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-[#4B5563] bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg px-2.5 py-2">
            <div>
              <span className="text-[#6B7280]">Cold Intros: </span>
              <span className="font-mono font-semibold text-[#111827] tabular-nums">
                {introQuotaText}
              </span>
            </div>
            <div className="text-[#0F766E] font-medium">Activities: 100% Free</div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {PRESETS.map((preset) => {
              const active = isPresetActive(preset);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSwitchPreset(preset.tier, preset.role)}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                    active
                      ? 'bg-[#111827] text-white border-[#111827]'
                      : 'bg-white text-[#111827] border-[#E5E7EB] hover:bg-[#F6F7F9]'
                  }`}
                >
                  <span className="truncate">{preset.label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ml-1.5 ${
                      active ? 'text-[#D1D5DB]' : 'text-[#6B7280]'
                    }`}
                  >
                    {preset.sublabel}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#E5E7EB] flex items-center justify-between">
            <span className="text-[11px] text-[#6B7280]">
              Active: <strong className="text-[#111827]">{tierLabel}</strong>
            </span>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#4B5563] hover:text-[#111827]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Demo
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
          aria-label="Open Permission Sandbox"
          className="inline-flex items-center gap-2.5 px-3 py-2 bg-[#111827] hover:bg-[#1F2937] text-white text-xs font-medium rounded-lg shadow-md border border-[#1F2937]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
          <span>Dev: {tierLabel}</span>
          <span className="text-[#9CA3AF]">|</span>
          <span className="font-mono tabular-nums text-[#E5E7EB]">
            Intros {introQuotaText}
          </span>
          <ChevronUp className="w-3.5 h-3.5 text-[#9CA3AF]" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
