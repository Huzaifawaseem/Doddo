import React from 'react';

interface RoyalLogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  showSubtext?: boolean;
}

export const RoyalLogo: React.FC<RoyalLogoProps> = ({
  className = '',
  variant = 'light',
  size = 'md',
  showText = true,
  showSubtext = false,
}) => {
  const isLight = variant === 'light';
  const strokeColor = isLight ? '#F8F7F4' : '#0F211B';
  const accentColor = isLight ? '#D8BE92' : '#9B7D4B';
  const textColor = isLight ? '#F8F7F4' : '#0F211B';
  const subtextColor = isLight ? 'rgba(216, 190, 146, 0.88)' : '#5A6D64';

  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-sm tracking-[0.12em]',
    md: 'text-base sm:text-lg tracking-[0.1em]',
    lg: 'text-xl sm:text-2xl tracking-[0.12em]',
  };

  return (
    <div className={`inline-flex items-center gap-3 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0 transition-transform duration-300 hover:scale-105`}
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          stroke={accentColor}
          strokeWidth="1.5"
          opacity="0.6"
        />
        {/* Royal 3-Point Crown */}
        <path
          d="M31 39L35 24L44 31L50 19L56 31L65 24L69 39H31Z"
          stroke={accentColor}
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="35" cy="21" r="2.1" fill={accentColor} />
        <circle cx="50" cy="15.5" r="2.5" fill={accentColor} />
        <circle cx="65" cy="21" r="2.1" fill={accentColor} />

        {/* Blooming Spa Lotus */}
        <path
          d="M50 45C56 52 57 62 50 71C43 62 44 52 50 45Z"
          stroke={strokeColor}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M47 69C37 66 30 57 31 48C39 50 45 57 47 69Z"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M53 69C63 66 70 57 69 48C61 50 55 57 53 69Z"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Tranquil Wellness Horizon */}
        <path
          d="M27 77C35 74 42 76 50 76C58 76 65 74 73 77"
          stroke={accentColor}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span className="flex flex-col text-left leading-none">
          <span
            className={`font-display font-semibold uppercase ${textSizes[size]}`}
            style={{ color: textColor }}
          >
            Royal Massage Spa
          </span>
          {showSubtext && (
            <span
              className="text-[9px] font-sans font-medium uppercase tracking-[0.26em] mt-1"
              style={{ color: subtextColor }}
            >
              DHA · Karachi
            </span>
          )}
        </span>
      )}
    </div>
  );
};
