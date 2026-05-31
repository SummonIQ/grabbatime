export function Logo({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      {/* Hand - simple clear shapes */}
      <g filter="url(#handGlow)">
        {/* Palm */}
        <ellipse
          cx="62"
          cy="69"
          rx="25"
          ry="26"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
        />

        {/* Thumb */}
        <rect
          x="24"
          y="46"
          width="10"
          height="36"
          rx="6"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(-48 34 66)"
        />

        {/* Index finger */}
        <rect
          x="38"
          y="22"
          width="9"
          height="34"
          rx="4.5"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(-20 42.5 39.5)"
        />

        {/* Middle finger */}
        <rect
          x="55.5"
          y="12"
          width="9"
          height="37"
          rx="4.5"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
        />

        {/* Ring finger */}
        <rect
          x="73"
          y="20"
          width="9"
          height="33"
          rx="4.5"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(20 77.5 39.5)"
        />

        {/* Pinky */}
        <rect
          x="88"
          y="32"
          width="8"
          height="32"
          rx="4"
          fill="url(#handGradient)"
          stroke="url(#strokeGradient)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(30 90 45)"
        />
      </g>

      {/* Definitions */}
      <defs>
        {/* Hand gradient - vibrant pink to purple */}
        <linearGradient id="handGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="50%" stopColor="#d946ef" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>

        {/* Stroke gradient */}
        <linearGradient id="strokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#be185d" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>

        {/* Clock stroke gradient */}
        <linearGradient id="clockStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>

        {/* Glow effects */}
        <filter id="handGlow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="clockGlow">
          <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

export function LogoWithText({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 50"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-8 w-auto ${className}`}
    >
      <defs>
        {/* Unified flowing gradient from hand through text - uses userSpaceOnUse to span entire SVG */}
        <linearGradient
          id="flowingGradient"
          x1="0"
          y1="25"
          x2="280"
          y2="25"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="18%" stopColor="#d946ef" />
          <stop offset="35%" stopColor="#a855f7" />
          <stop offset="60%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>

        {/* Stroke gradient */}
        <linearGradient id="flowingStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#be185d" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>

        {/* Glow effect */}
        <filter id="logoGlow">
          <feGaussianBlur stdDeviation="0.8" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Hand icon - scaled to fit */}
      <g filter="url(#logoGlow)" transform="translate(0, 2) scale(0.4)">
        {/* Palm */}
        <ellipse
          cx="62"
          cy="69"
          rx="25"
          ry="26"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
        />

        {/* Thumb */}
        <rect
          x="24"
          y="46"
          width="10"
          height="36"
          rx="6"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(-48 34 66)"
        />

        {/* Index finger */}
        <rect
          x="38"
          y="22"
          width="9"
          height="34"
          rx="4.5"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(-20 42.5 39.5)"
        />

        {/* Middle finger */}
        <rect
          x="55.5"
          y="12"
          width="9"
          height="37"
          rx="4.5"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
        />

        {/* Ring finger */}
        <rect
          x="73"
          y="20"
          width="9"
          height="33"
          rx="4.5"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(20 77.5 39.5)"
        />

        {/* Pinky */}
        <rect
          x="88"
          y="32"
          width="8"
          height="32"
          rx="4"
          fill="url(#flowingGradient)"
          stroke="url(#flowingStroke)"
          strokeWidth="1"
          strokeOpacity="0.22"
          transform="rotate(30 90 45)"
        />
      </g>

      {/* Text with same flowing gradient */}
      <text
        x="52"
        y="35"
        fill="url(#flowingGradient)"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="28"
        fontWeight="700"
      >
        GrabbaTime
      </text>
    </svg>
  );
}

export function LogoStacked({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-24 w-auto ${className}`}
    >
      <defs>
        <linearGradient
          id="stackedGradient"
          x1="0"
          y1="0"
          x2="160"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ec4899" />
          <stop offset="18%" stopColor="#d946ef" />
          <stop offset="35%" stopColor="#a855f7" />
          <stop offset="60%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>

        <linearGradient id="stackedStroke" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#be185d" />
          <stop offset="100%" stopColor="#7e22ce" />
        </linearGradient>

        <filter id="stackedGlow">
          <feGaussianBlur stdDeviation="0.8" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Hand icon — centered, slightly larger */}
      <g filter="url(#stackedGlow)" transform="translate(40, 10) scale(0.65)">
        {/* Palm */}
        <ellipse
          cx="62" cy="69" rx="25" ry="26"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
        />
        {/* Thumb */}
        <rect
          x="24" y="46" width="10" height="36" rx="6"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
          transform="rotate(-48 34 66)"
        />
        {/* Index finger */}
        <rect
          x="38" y="22" width="9" height="34" rx="4.5"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
          transform="rotate(-20 42.5 39.5)"
        />
        {/* Middle finger */}
        <rect
          x="55.5" y="12" width="9" height="37" rx="4.5"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
        />
        {/* Ring finger */}
        <rect
          x="73" y="20" width="9" height="33" rx="4.5"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
          transform="rotate(20 77.5 39.5)"
        />
        {/* Pinky */}
        <rect
          x="88" y="32" width="8" height="32" rx="4"
          fill="url(#stackedGradient)" stroke="url(#stackedStroke)" strokeWidth="1" strokeOpacity="0.22"
          transform="rotate(30 90 45)"
        />
      </g>

      {/* Text — centered below hand */}
      <text
        x="80"
        y="108"
        fill="url(#stackedGradient)"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontSize="24"
        fontWeight="700"
        textAnchor="middle"
      >
        GrabbaTime
      </text>
    </svg>
  );
}
