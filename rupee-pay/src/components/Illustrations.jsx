// Simple SVG scenes in the spirit of GPay's night-time header art.

const windows = (x, y, cols, rows, gap = 14, color = '#fbbc04') =>
  Array.from({ length: cols * rows }, (_, i) => (
    <rect key={`${x}-${y}-${i}`} x={x + (i % cols) * gap} y={y + Math.floor(i / cols) * gap} width="6" height="6" fill={color} opacity={(i * 7) % 5 ? 0.9 : 0.25} />
  ))

export function HomeHero() {
  return (
    <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <rect width="1200" height="260" fill="#131314" />
      {/* left town */}
      <rect x="0" y="70" width="150" height="190" fill="#1a1a1a" />
      {windows(14, 92, 8, 2, 16)}
      <rect x="0" y="140" width="110" height="120" fill="#2f6b2a" />
      {windows(16, 160, 4, 3, 22, '#1e3a1b')}
      {/* bank */}
      <polygon points="190,160 260,128 330,160" fill="#0f9d8a" />
      <rect x="198" y="162" width="124" height="10" fill="#0f9d8a" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={206 + i * 24} y="174" width="12" height="42" fill="#0f9d8a" />
      ))}
      <rect x="194" y="216" width="132" height="10" fill="#0f9d8a" />
      {/* hills */}
      <path d="M0 230 C 220 180, 380 250, 560 205 S 900 170, 1200 215 L1200 260 L0 260Z" fill="#1d3b1d" />
      <path d="M0 250 C 260 215, 470 255, 700 232 S 1020 222, 1200 245 L1200 260 L0 260Z" fill="#244d22" />
      {/* dark hill behind right town */}
      <path d="M760 260 C 820 120, 960 40, 1200 30 L1200 260Z" fill="#1c1c1c" />
      {/* right town */}
      <rect x="930" y="110" width="44" height="120" fill="#2b2b2b" />
      {windows(938, 122, 2, 5, 18)}
      <rect x="984" y="90" width="52" height="140" fill="#262626" />
      {windows(994, 102, 2, 6, 18)}
      <rect x="1050" y="120" width="150" height="40" fill="#151515" />
      {windows(1062, 130, 6, 2, 20)}
      {/* trees */}
      {[
        [170, 196],
        [470, 200],
        [880, 196],
      ].map(([x, y]) => (
        <g key={x}>
          <rect x={x - 2} y={y} width="4" height="16" fill="#1e3a1b" />
          <ellipse cx={x} cy={y - 4} rx="9" ry="14" fill="#2f6b2a" />
        </g>
      ))}
      {/* food cart + person */}
      <g transform="translate(860 170)">
        <rect x="0" y="0" width="70" height="8" rx="2" fill="#1a73e8" />
        <rect x="6" y="8" width="2" height="16" fill="#9aa0a6" />
        <rect x="62" y="8" width="2" height="16" fill="#9aa0a6" />
        <rect x="0" y="24" width="70" height="26" rx="3" fill="#fbbc04" />
        <circle cx="16" cy="54" r="8" fill="none" stroke="#e37400" strokeWidth="3" />
        <circle cx="54" cy="54" r="8" fill="none" stroke="#e37400" strokeWidth="3" />
        <circle cx="35" cy="14" r="5" fill="#c58af9" />
      </g>
      <g transform="translate(950 168)">
        <circle cx="8" cy="0" r="6" fill="#f6c7a0" />
        <rect x="2" y="7" width="12" height="26" rx="5" fill="#4c8df6" />
        <rect x="3" y="32" width="4" height="22" fill="#4c8df6" />
        <rect x="9" y="32" width="4" height="22" fill="#4c8df6" />
      </g>
      {/* grass tufts */}
      {[60, 640, 1120].map((x) => (
        <path key={x} d={`M${x} 250 q6 -20 10 0 q4 -24 10 0 q6 -18 10 0z`} fill="#34a853" />
      ))}
    </svg>
  )
}

export function MoneyHero() {
  return (
    <svg viewBox="0 0 1200 220" preserveAspectRatio="xMaxYMax slice" className="absolute inset-0 h-full w-full">
      <rect width="1200" height="220" fill="#131314" />
      <path d="M0 40 C 200 20, 420 60, 600 150 L 600 220 L0 220Z" fill="#1c1c1c" />
      <circle cx="380" cy="60" r="22" fill="#c9a86a" />
      <circle cx="390" cy="54" r="20" fill="#131314" />
      <rect x="430" y="40" width="130" height="50" rx="25" fill="#1f1f1f" />
      <path d="M520 220 C 640 140, 760 120, 860 160 L 860 220Z" fill="#1d4a2a" />
      {[
        [760, 120, '#3c4043'],
        [800, 90, '#3c4043'],
        [840, 50, '#3c4043'],
        [880, 20, '#3c4043'],
      ].map(([x, y, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width="30" height={180 - y} fill={c} />
          <rect x={x} y={y + 40} width="30" height={140 - y} fill="#5bb974" />
        </g>
      ))}
      <path d="M760 0 L1200 0 L1200 220 L 900 220 C 960 140, 1040 60, 1200 40" fill="#174d3a" />
      <path d="M700 180 C 860 150, 1020 160, 1200 140 L1200 220 L700 220Z" fill="#12757a" />
      <path d="M760 200 C 900 185, 1060 190, 1200 175 L1200 220 L760 220Z" fill="#0b5b5f" />
      <g transform="translate(1040 120)">
        <circle cx="10" cy="0" r="6" fill="#f6c7a0" />
        <rect x="2" y="7" width="16" height="18" rx="6" fill="#fbbc04" />
        <rect x="-8" y="26" width="34" height="12" rx="6" fill="#0e3f45" />
      </g>
    </svg>
  )
}

export function YouHero() {
  const stars = [
    [120, 40], [260, 90], [420, 30], [560, 70], [700, 20], [820, 60], [980, 30], [1100, 80], [330, 140], [640, 120],
  ]
  return (
    <svg viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
      <rect width="1200" height="240" fill="#0b0b0c" />
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 2} fill={i % 4 ? '#e3e3e3' : '#fbbc04'} opacity="0.8" />
      ))}
      <path d="M0 120 C 120 60, 260 80, 330 130 C 420 90, 520 100, 560 150 L 560 240 L0 240Z" fill="#1e1f20" />
      <path d="M760 160 C 820 80, 960 70, 1020 120 C 1080 60, 1180 70, 1200 90 L1200 240 L760 240Z" fill="#1e1f20" />
      <path d="M0 200 C 300 160, 520 175, 760 190 S 1050 150, 1200 120 L1200 240 L0 240Z" fill="#26402a" />
      <g transform="translate(1110 100)">
        <rect x="-3" y="20" width="6" height="40" fill="#5d4037" />
        <ellipse cx="0" cy="14" rx="18" ry="26" fill="#2e7d32" />
      </g>
      <path d="M600 60 l14 -4 l-4 10 z" fill="#9aa0a6" />
    </svg>
  )
}

export function EmptySpace() {
  return (
    <svg viewBox="0 0 320 160" width="320" height="160" aria-hidden>
      <defs>
        <linearGradient id="pl" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#7d8185" />
          <stop offset="1" stopColor="#3c4043" />
        </linearGradient>
      </defs>
      <ellipse cx="95" cy="72" rx="96" ry="22" fill="none" stroke="#5f6368" strokeWidth="3" transform="rotate(-12 95 72)" />
      <circle cx="95" cy="70" r="46" fill="url(#pl)" />
      <path d="M50 92 C 40 100, 30 104, 20 104" stroke="#5f6368" strokeWidth="3" fill="none" />
      <path d="M100 116 C 150 150, 170 60, 230 98" stroke="#5f6368" strokeWidth="1.5" fill="none" />
      <circle cx="248" cy="62" r="22" fill="#5f6368" />
      <rect x="232" y="82" width="34" height="38" rx="14" fill="#80868b" />
      <path d="M262 112 q18 10 26 4 q6 6 14 0" stroke="#80868b" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M150 90 l4 8 l8 1 l-6 6 l2 8 l-8 -4 l-8 4 l2 -8 l-6 -6 l8 -1z" fill="#5f6368" />
      <path d="M290 30 l3 6 l6 1 l-4 4 l1 6 l-6 -3 l-6 3 l1 -6 l-4 -4 l6 -1z" fill="#5f6368" />
    </svg>
  )
}

export function FriendsArt({ size = 96 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <circle cx="50" cy="50" r="48" fill="none" stroke="#5f6368" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="50" cy="50" r="42" fill="#3c4043" />
      <circle cx="38" cy="40" r="10" fill="#d3e3fd" />
      <path d="M22 78 C 22 58, 54 58, 54 78Z" fill="#7cacf8" />
      <circle cx="62" cy="44" r="10" fill="#a8c7fa" />
      <path d="M46 82 C 46 62, 78 62, 78 82Z" fill="#4c8df6" />
    </svg>
  )
}
