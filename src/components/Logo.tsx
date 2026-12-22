interface LogoProps {
  size?: 'sm' | 'md';
}

export function Logo({ size = 'md' }: LogoProps) {
  const iconClass = size === 'sm' ? 'w-8 h-8' : 'w-11 h-11';
  const textClass = size === 'sm' ? 'text-[17px]' : 'text-[22px]';
  const suffix = size === 'sm' ? 'sm' : 'md';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconClass} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          {/* Matte black calculator body gradients */}
          <linearGradient id={`calc-body-side-${suffix}`} x1="8" y1="14" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1B1D21" />
            <stop offset="50%" stopColor="#26292E" />
            <stop offset="100%" stopColor="#3B3F46" />
          </linearGradient>
          <linearGradient id={`calc-body-top-${suffix}`} x1="12" y1="10" x2="48" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34383E" />
            <stop offset="28%" stopColor="#23262B" />
            <stop offset="78%" stopColor="#1D2024" />
            <stop offset="100%" stopColor="#2C3037" />
          </linearGradient>
          {/* Glossy dark screen */}
          <linearGradient id={`calc-screen-${suffix}`} x1="18" y1="12" x2="42" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5D6168" />
            <stop offset="48%" stopColor="#4B4F56" />
            <stop offset="100%" stopColor="#636870" />
          </linearGradient>
          {/* Tactile white button cap & rim */}
          <linearGradient id={`calc-key-top-${suffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E4E7EB" />
          </linearGradient>
          <linearGradient id={`calc-key-side-${suffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C9CDD3" />
            <stop offset="100%" stopColor="#AEB4BC" />
          </linearGradient>
          {/* Warm bright orange tall equals key */}
          <linearGradient id={`calc-orange-top-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFB347" />
            <stop offset="55%" stopColor="#FF9624" />
            <stop offset="100%" stopColor="#F27B0C" />
          </linearGradient>
          <linearGradient id={`calc-orange-side-${suffix}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DC6803" />
            <stop offset="100%" stopColor="#B85302" />
          </linearGradient>
          {/* Soft floor shadow */}
          <radialGradient id={`calc-shadow-${suffix}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#192334" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#192334" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft floating shadow */}
        <ellipse cx="33" cy="57.5" rx="20" ry="3.6" fill={`url(#calc-shadow-${suffix})`} />

        {/* Slightly tilted 3D calculator */}
        <g transform="rotate(-7 32 32)">
          {/* Thick extruded lower shell */}
          <path
            d="M11 19C11 13.8 15.2 10 20.5 10H43.5C48.8 10 53 13.8 53 19V44.2C53 49.6 48.8 53.5 43.2 53.5H20.8C15.2 53.5 11 49.6 11 44.2V19Z"
            fill={`url(#calc-body-side-${suffix})`}
          />
          {/* Left edge soft specular highlight */}
          <path
            d="M12.6 22C12.2 29 12.2 38 13.2 44.5"
            stroke="#FFFFFF"
            strokeOpacity="0.32"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Main upper matte face */}
          <rect
            x="11"
            y="8.5"
            width="42"
            height="40"
            rx="9"
            fill={`url(#calc-body-top-${suffix})`}
          />

          {/* Subtle top-edge highlight */}
          <path
            d="M19 9.5H45"
            stroke="#FFFFFF"
            strokeOpacity="0.16"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Dark inset screen recess */}
          <rect
            x="15.2"
            y="12.2"
            width="33.6"
            height="12.2"
            rx="3.8"
            fill="#141619"
          />
          <rect
            x="15.8"
            y="12.7"
            width="32.4"
            height="11.2"
            rx="3.3"
            fill={`url(#calc-screen-${suffix})`}
            stroke="#858A93"
            strokeOpacity="0.4"
            strokeWidth="0.7"
          />

          {/* Row 1: 4 chunky white circular keys */}
          {[20, 28, 36, 44].map((cx) => (
            <g key={`r1-${cx}`}>
              <ellipse cx={cx} cy="30.6" rx="3.4" ry="2.7" fill={`url(#calc-key-side-${suffix})`} />
              <ellipse cx={cx} cy="28.9" rx="3.4" ry="2.5" fill={`url(#calc-key-top-${suffix})`} />
            </g>
          ))}

          {/* Row 2: 3 chunky white keys */}
          {[20, 28, 36].map((cx) => (
            <g key={`r2-${cx}`}>
              <ellipse cx={cx} cy="36.8" rx="3.4" ry="2.7" fill={`url(#calc-key-side-${suffix})`} />
              <ellipse cx={cx} cy="35.1" rx="3.4" ry="2.5" fill={`url(#calc-key-top-${suffix})`} />
            </g>
          ))}

          {/* Row 3: 3 chunky white keys */}
          {[20, 28, 36].map((cx) => (
            <g key={`r3-${cx}`}>
              <ellipse cx={cx} cy="43" rx="3.4" ry="2.7" fill={`url(#calc-key-side-${suffix})`} />
              <ellipse cx={cx} cy="41.3" rx="3.4" ry="2.5" fill={`url(#calc-key-top-${suffix})`} />
            </g>
          ))}

          {/* Tall warm orange vertical pill key */}
          <rect
            x="40.6"
            y="34.2"
            width="6.8"
            height="11.6"
            rx="3.4"
            fill={`url(#calc-orange-side-${suffix})`}
          />
          <rect
            x="40.6"
            y="32.6"
            width="6.8"
            height="11.4"
            rx="3.4"
            fill={`url(#calc-orange-top-${suffix})`}
          />
          {/* Tiny soft orange gloss highlight */}
          <path
            d="M42.4 35.1C42.4 34.4 43 33.9 43.9 33.9"
            stroke="#FFFFFF"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span className={`${textClass} font-bold tracking-[-0.03em] leading-none text-ink`}>
        calculator
      </span>
    </span>
  );
}
