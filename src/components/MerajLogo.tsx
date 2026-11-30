export function MerajLogoBadge({ size = 38 }: { size?: number }) {
  const width = Math.round(size * 1.35);
  const height = size;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 135 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block', flexShrink: 0 }}
      aria-label="Meraj Gold Logo"
    >
      {/* Red rounded container */}
      <rect width="135" height="100" rx="16" fill="#D9252C" />
      
      {/* Golden wheat / leaf flourish over 'meraj' */}
      <path
        d="M96 26C103 23 111 25 116 28C110 32 103 31 96 26Z"
        fill="#F6B834"
      />
      <path
        d="M93 30C101 27 109 29 114 33C108 36 100 35 93 30Z"
        fill="#F6B834"
      />
      <path
        d="M91 35C98 33 105 34 110 37C104 40 97 39 91 35Z"
        fill="#F6B834"
      />

      {/* 'meraj' text */}
      <text
        x="67"
        y="58"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="34"
        letterSpacing="-1px"
      >
        meraj
      </text>

      {/* 'GOLD' text */}
      <text
        x="67"
        y="82"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="21"
        letterSpacing="2.5px"
      >
        GOLD
      </text>

      {/* Golden bottom wave ribbon */}
      <path
        d="M20 90C40 94 65 87 90 92C105 95 115 92 118 90"
        stroke="#F6B834"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M28 94C45 98 68 91 92 96C104 98 111 96 114 94"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

export function MerajLogo({ size = 36, subtitle = '' }: { size?: number; subtitle?: string }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
      <MerajLogoBadge size={size} />
      <div>
        <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--tx)', letterSpacing: '-0.01em', lineHeight: 1.15 }}>
          Meraj Gold
        </div>
        {subtitle ? (
          <div className="mu" style={{ fontSize: 12, fontWeight: 500, marginTop: 2 }}>
            {subtitle}
          </div>
        ) : (
          <div style={{ fontSize: 11, color: 'var(--gold)', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase', marginTop: 2 }}>
            The Golden Touch of Nature
          </div>
        )}
      </div>
    </div>
  );
}
