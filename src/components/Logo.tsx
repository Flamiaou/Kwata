interface LogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  className?: string;
}

export function Logo({ variant = 'dark', showTagline = false, className = '' }: LogoProps) {
  const textColor = variant === 'dark' ? 'text-leaf' : 'text-white';
  const subColor = variant === 'dark' ? 'text-leaf/70' : 'text-white/75';
  const markBg = variant === 'dark' ? '#0E3B2C' : '#FFC933';
  const markK = variant === 'dark' ? '#FFFFFF' : '#0E3B2C';
  const markArm = variant === 'dark' ? '#FFC933' : '#0E3B2C';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        width="48"
        height="48"
        className="h-11 w-11 flex-shrink-0"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="16" fill={markBg} />
        <rect x="14" y="12" width="7" height="40" rx="3.5" fill={markK} />
        <path d="M21 32 L42 13 L50 13 L27 35 Z" fill={markArm} />
        <path d="M24 30 L50 51 L42 51 L21 34 Z" fill="#F5E6C8" />
        <line x1="30" y1="35" x2="44" y2="47" stroke="#D9C9A8" strokeWidth="1" />
        <rect x="33" y="36" width="10" height="9" rx="1.5" fill="none" stroke="#A3154A" strokeWidth="1.2" />
        <line x1="32" y1="36.5" x2="44" y2="36.5" stroke="#A3154A" strokeWidth="1.2" />
        <line x1="32" y1="44.5" x2="44" y2="44.5" stroke="#A3154A" strokeWidth="1.2" />
        <path d="M34 37 L42 44 M36 37 L43 43 M34 39 L40 44" stroke="#A3154A" strokeWidth="0.7" opacity="0.7" />
      </svg>
      <div className="leading-none">
        <span className={`block font-heading text-2xl font-extrabold tracking-tight ${textColor}`}>
          kwata
        </span>
        {showTagline && (
          <span className={`mt-1 block font-body text-[10px] font-semibold uppercase tracking-[0.2em] ${subColor}`}>
            Le marché du quartier
          </span>
        )}
      </div>
    </div>
  );
}
