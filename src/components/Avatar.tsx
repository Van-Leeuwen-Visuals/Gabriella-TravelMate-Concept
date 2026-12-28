import { useState } from 'react';
import { Check } from 'lucide-react';

interface AvatarProps {
  src?: string;
  name: string;
  initials: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  verified?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[10px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

export function Avatar({
  src,
  name,
  initials,
  size = 'md',
  verified = false,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative inline-flex shrink-0">
      {src && !failed ? (
        <img
          src={src}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-[#E5E7EB]`}
        />
      ) : (
        <div
          aria-label={name}
          className={`${SIZE_CLASSES[size]} rounded-full bg-[#111827] text-white font-display font-semibold flex items-center justify-center border border-[#E5E7EB]`}
        >
          {initials}
        </div>
      )}

      {verified ? (
        <span
          title="Verified member"
          aria-label="Verified"
          className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#0F766E] text-white flex items-center justify-center ring-2 ring-white"
        >
          <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
        </span>
      ) : null}
    </div>
  );
}
