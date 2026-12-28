import { Check, Lock } from 'lucide-react';
import type { MemberProfile, SubscriptionTier, UserRole } from '../types/travel';
import { PERMISSION_MATRIX } from '../lib/permissions';

interface PricingViewProps {
  currentUser: MemberProfile | null;
  onSelectPlan: (tier: SubscriptionTier, role: UserRole) => void;
  onOpenHelp: () => void;
}

interface PlanCardDef {
  id: SubscriptionTier;
  name: string;
  price: string;
  subtitle: string;
  included: string[];
  restricted: string[];
  highlight?: boolean;
}

const PLANS: PlanCardDef[] = [
  {
    id: 'free',
    name: 'Wanderer',
    price: '€0',
    subtitle: 'First trip and community feed',
    included: [
      'Browse all locals and World Map',
      '100% free Activities feed (post, like, save, comment)',
      '3 cold intros per month',
      'Direct chat and meetup proposals with friends',
    ],
    restricted: ['Verified-only and interest filters locked'],
  },
  {
    id: 'explorer',
    name: 'Explorer',
    price: '€7.99',
    subtitle: 'Active travelers visiting multiple cities',
    highlight: true,
    included: [
      'Unlimited monthly cold intros',
      'Verified-only and interest filters',
      '100% free Activities feed',
      'Direct chat and meetup proposals',
    ],
    restricted: [],
  },
  {
    id: 'nomad_pro',
    name: 'Nomad Pro',
    price: '€16.99',
    subtitle: 'Full-time nomads and frequent travelers',
    included: [
      'Everything in Explorer',
      'Priority placement on World Map and directory',
      'Verified member badge included',
      'Unlimited trip connections worldwide',
    ],
    restricted: [],
  },
];

export function PricingView({
  currentUser,
  onSelectPlan,
  onOpenHelp,
}: PricingViewProps) {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#111827]">
            Pricing
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Activities are always free. Upgrade only when you need unlimited intros or advanced
            filters.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenHelp}
          className="text-xs font-medium text-[#0F766E] hover:underline self-start sm:self-auto"
        >
          Plan questions? See Help & Support
        </button>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {PLANS.map((plan) => {
          const isActive =
            currentUser?.tier === plan.id && currentUser?.role === 'traveler';

          return (
            <article
              key={plan.id}
              className={`bg-white rounded-xl p-6 flex flex-col justify-between ${
                plan.highlight
                  ? 'border-2 border-[#0F766E]'
                  : 'border border-[#E5E7EB]'
              }`}
            >
              <div>
                <p className="text-xs text-[#6B7280]">{plan.subtitle}</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#111827]">
                  {plan.name}
                </h2>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-semibold tabular-nums text-[#111827]">
                    {plan.price}
                  </span>
                  <span className="text-xs text-[#6B7280]">/ month</span>
                </div>

                <ul className="mt-5 space-y-2.5 text-sm text-[#111827]">
                  {plan.included.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check
                        className="w-4 h-4 text-[#0F766E] mt-0.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                  {plan.restricted.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[#6B7280]">
                      <Lock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(plan.id, 'traveler')}
                className={`mt-7 w-full py-2.5 px-4 text-sm font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#F3F4F6] text-[#111827] border border-[#D1D5DB]'
                    : plan.highlight
                      ? 'bg-[#0F766E] hover:bg-[#115E59] text-white'
                      : 'bg-[#111827] hover:bg-[#1F2937] text-white'
                }`}
              >
                {isActive ? 'Current Plan' : `Activate ${plan.name}`}
              </button>
            </article>
          );
        })}
      </div>

      {/* Local Host Free Incentive Banner */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">Local Host · €0 / month</p>
          <h2 className="mt-1 font-display text-lg font-bold text-[#111827]">
            Verified Local Hosts get Explorer features free
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Residents who host travelers or share local recommendations keep full Explorer access
            when they travel themselves.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelectPlan('free', 'local_host')}
          className={`px-4 py-2.5 text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
            currentUser?.role === 'local_host'
              ? 'bg-[#0F766E] text-white'
              : 'border border-[#D1D5DB] bg-white text-[#111827] hover:bg-[#F3F4F6]'
          }`}
        >
          {currentUser?.role === 'local_host' ? 'Active as Local Host' : 'Switch to Local Host'}
        </button>
      </div>

      {/* Compact Comparison Table */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#E5E7EB] bg-[#FAFAFA] text-xs font-semibold text-[#111827]">
              <th className="py-3.5 px-5">Feature</th>
              <th className="py-3.5 px-4">Free</th>
              <th className="py-3.5 px-4 text-[#0F766E]">Explorer</th>
              <th className="py-3.5 px-4">Nomad Pro</th>
              <th className="py-3.5 px-4">Local Host</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3F4F6]">
            {PERMISSION_MATRIX.filter((r) => r.key !== 'admin:moderate').map((row) => (
              <tr key={row.key} className="hover:bg-[#FAFAFA]">
                <td className="py-3 px-5 font-medium text-[#111827]">{row.label}</td>
                <td className="py-3 px-4 text-[#4B5563] tabular-nums">{row.free}</td>
                <td className="py-3 px-4 font-medium text-[#111827] tabular-nums">
                  {row.explorer}
                </td>
                <td className="py-3 px-4 text-[#4B5563] tabular-nums">{row.nomadPro}</td>
                <td className="py-3 px-4 text-[#0F766E] font-medium tabular-nums">
                  {row.localHost}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
