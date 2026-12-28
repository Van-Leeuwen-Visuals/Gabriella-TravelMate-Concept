import { Lock, X } from 'lucide-react';
import type { PermissionCheckResult, SubscriptionTier, UserRole } from '../types/travel';

interface PermissionModalProps {
  result: PermissionCheckResult | null;
  onClose: () => void;
  onComparePlans: () => void;
  onQuickSwitch: (tier: SubscriptionTier, role: UserRole) => void;
  onOpenAuth: () => void;
}

export function PermissionModal({
  result,
  onClose,
  onComparePlans,
  onQuickSwitch,
  onOpenAuth,
}: PermissionModalProps) {
  if (!result || result.allowed) return null;

  const isAuthRequired = result.code === 'AUTH_REQUIRED';
  const isAdminOnly = result.permission === 'admin:moderate';

  const heading = isAuthRequired
    ? 'Sign in required'
    : result.code === 'QUOTA_EXCEEDED'
      ? 'Monthly cold intro limit reached'
      : isAdminOnly
        ? 'Moderator access required'
        : 'Included in Explorer and Local Host';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-2xl shadow-xl p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F0FDFA] border border-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-[#6B7280] hover:text-[#111827] rounded-lg"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <h2
          id="permission-modal-title"
          className="mt-4 font-display text-xl font-bold text-[#111827]"
        >
          {heading}
        </h2>
        <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">
          {result.reason ??
            'Upgrade your plan or switch roles in the sandbox bar to try this feature.'}
        </p>

        <div className="mt-6 flex flex-col gap-2">
          {isAuthRequired ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAuth();
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
            >
              Sign In or Pick Demo Account
            </button>
          ) : isAdminOnly ? (
            <button
              type="button"
              onClick={() => {
                onQuickSwitch('nomad_pro', 'admin');
                onClose();
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#111827] hover:bg-[#1F2937] rounded-lg"
            >
              Switch to Admin (Sandbox)
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  onQuickSwitch('explorer', 'traveler');
                  onClose();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D625C] rounded-lg"
              >
                Try Explorer Now (Sandbox)
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onComparePlans();
                }}
                className="w-full py-2.5 px-4 text-sm font-medium text-[#111827] bg-white hover:bg-[#F6F7F9] border border-[#E5E7EB] rounded-lg"
              >
                Compare Plans
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
