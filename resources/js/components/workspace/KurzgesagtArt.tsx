/**
 * Kurzgesagt-inspired pure geometric vector spot illustrations:
 * - Strict geometric primitives, zero black outlines
 * - Hue-shifted hard-edged vector shading (never muddy black/gray shadows)
 * - Subtle orbital & constellation micro-motifs
 */

export function KurzgesagtGrain({ id = "ev-grain" }: { id?: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07] mix-blend-overlay"
    >
      <filter id={id}>
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.8"
          numOctaves="2"
          stitchTiles="stitch"
        />
      </filter>
      <rect width="100%" height="100%" filter={`url(#${id})`} />
    </svg>
  );
}

export function ReviewPaperArt({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      {/* Subtle orbital ring & dots */}
      <circle cx="62" cy="60" r="46" stroke="#C7781A" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="4 6" />
      <circle cx="18" cy="36" r="3" fill="#E05A47" />
      <circle cx="102" cy="28" r="2.2" fill="#FFF7E2" />

      {/* Back sheet (hue-shifted deep amber) */}
      <rect
        x="30"
        y="22"
        width="54"
        height="70"
        rx="10"
        transform="rotate(-9 30 22)"
        fill="#D9822B"
      />
      {/* Middle sheet (warm terracotta) */}
      <rect
        x="34"
        y="24"
        width="54"
        height="70"
        rx="10"
        transform="rotate(-3 34 24)"
        fill="#E86F52"
      />
      {/* Front cream sheet */}
      <rect x="35" y="24" width="54" height="70" rx="10" fill="#FFF9EC" />
      {/* Hue-shifted right-edge vector shadow on front sheet */}
      <path d="M77 24H79C84.5 24 89 28.5 89 34V84C89 89.5 84.5 94 79 94H72L77 24Z" fill="#F2E2BF" />

      {/* Geometric essay lines */}
      <rect x="44" y="38" width="26" height="4.5" rx="2.25" fill="#D9822B" />
      <rect x="44" y="49" width="34" height="4" rx="2" fill="#E8D2A6" />
      <rect x="44" y="59" width="30" height="4" rx="2" fill="#E8D2A6" />
      <rect x="44" y="69" width="22" height="4" rx="2" fill="#E8D2A6" />

      {/* Flat 2.5D cast shadow behind pen */}
      <rect
        x="75"
        y="46"
        width="12"
        height="48"
        rx="6"
        transform="rotate(30 75 46)"
        fill="#C7781A"
        fillOpacity="0.32"
      />
      {/* Geometric capsule fountain pen */}
      <g transform="rotate(30 78 66)">
        <rect x="72" y="38" width="12" height="42" rx="6" fill="#1D2645" />
        {/* Hue-shifted highlight strip on pen */}
        <rect x="72" y="38" width="5.5" height="42" rx="3" fill="#2F3D6E" />
        {/* Gold collar */}
        <rect x="72" y="62" width="12" height="5" fill="#F5B841" />
        {/* Nib */}
        <path d="M73.5 80H82.5L78 92L73.5 80Z" fill="#F5B841" />
        <path d="M78 80H82.5L78 92V80Z" fill="#D9822B" />
      </g>
    </svg>
  );
}

export function ValidatedSealArt({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      {/* Orbit ring & sparkle dots */}
      <circle cx="60" cy="56" r="46" stroke="#A7E8DC" strokeOpacity="0.3" strokeWidth="1.5" strokeDasharray="3 6" />
      <circle cx="102" cy="34" r="3" fill="#F5C451" />
      <circle cx="20" cy="76" r="2.2" fill="#A7E8DC" />

      {/* Ribbon tails (hue-shifted deep midnight teal) */}
      <path d="M40 72L32 106L47 98L54 108L60 76L40 72Z" fill="#14454A" />
      <path d="M80 72L88 106L73 98L66 108L60 76L80 72Z" fill="#1A595D" />

      {/* Outer scalloped seal (soft mint) */}
      <circle cx="60" cy="54" r="34" fill="#63C7B2" />
      {/* Hue-shifted right crescent shadow */}
      <path d="M60 20A34 34 0 0 1 60 88A26 34 0 0 0 60 20Z" fill="#3B9B8C" />

      {/* Inner medallion */}
      <circle cx="60" cy="54" r="24" fill="#1C5857" />
      <path d="M60 30A24 24 0 0 1 60 78A17 24 0 0 0 60 30Z" fill="#123C42" />

      {/* Crisp geometric checkmark */}
      <path
        d="M49 54.5L56.5 62L72.5 46"
        stroke="#FFF8E7"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function QuotaOrbitArt({ className = "h-24 w-24" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true" className={className}>
      {/* Tilted orbital ellipse */}
      <ellipse
        cx="60"
        cy="62"
        rx="48"
        ry="20"
        transform="rotate(-16 60 62)"
        stroke="#FCE0D8"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeDasharray="4 5"
      />
      <circle cx="104" cy="46" r="3.5" fill="#FBE098" />
      <circle cx="18" cy="78" r="2.5" fill="#FFF9EC" />

      {/* Bottom coin (deep pine teal) */}
      <ellipse cx="60" cy="84" rx="28" ry="12" fill="#153D43" />
      <ellipse cx="60" cy="78" rx="28" ry="12" fill="#266E67" />

      {/* Middle coin (warm cream) */}
      <ellipse cx="56" cy="68" rx="28" ry="12" fill="#D8C8A8" />
      <ellipse cx="56" cy="62" rx="28" ry="12" fill="#FAF2DF" />

      {/* Top coin (honey ochre) */}
      <ellipse cx="62" cy="50" rx="28" ry="12" fill="#C97F1E" />
      <ellipse cx="62" cy="44" rx="28" ry="12" fill="#F2B84B" />
      {/* Inner highlight ring */}
      <ellipse cx="62" cy="44" rx="20" ry="8" fill="#FBE098" />

      {/* Kurzgesagt 4-point star */}
      <path
        d="M62 36L64.8 41.5L71 44L64.8 46.5L62 52L59.2 46.5L53 44L59.2 41.5L62 36Z"
        fill="#C97F1E"
      />
    </svg>
  );
}

export function EmptyNotebookArt({ className = "h-28 w-28" }: { className?: string }) {
  return (
    <svg viewBox="0 0 140 120" fill="none" aria-hidden="true" className={className}>
      {/* Constellation backdrop */}
      <circle cx="70" cy="62" r="46" fill="#F1EFE8" fillOpacity="0.7" />
      <circle cx="24" cy="34" r="3" fill="#F5C451" />
      <circle cx="116" cy="28" r="2.5" fill="#2D766B" />
      <circle cx="118" cy="86" r="3" fill="#E86F52" />

      {/* Book cover */}
      <rect x="24" y="32" width="76" height="58" rx="10" fill="#1D4D54" />
      <rect x="62" y="32" width="38" height="58" rx="10" fill="#143740" />

      {/* Left page */}
      <path d="M30 37H58C61 37 62 39 62 42V84C62 82 59 80 56 80H30V37Z" fill="#FFF9EC" />
      {/* Right page (hue-shifted warm cream) */}
      <path d="M94 37H66C63 37 62 39 62 42V84C62 82 65 80 68 80H94V37Z" fill="#F4E8CD" />

      {/* Coral bookmark ribbon */}
      <path d="M68 37H76V72L72 67L68 72V37Z" fill="#E86F52" />
      <path d="M72 37H76V72L72 67V37Z" fill="#C94E3B" />

      {/* Leaf accent */}
      <path d="M36 28C43 22 52 24 54 32C46 34 39 33 36 28Z" fill="#4BA384" />

      {/* Geometric pencil */}
      <g transform="rotate(14 112 62)">
        <rect x="106" y="30" width="11" height="48" rx="4" fill="#1D2645" />
        <rect x="106" y="30" width="5" height="48" rx="2.5" fill="#2F3D6E" />
        <rect x="106" y="30" width="11" height="9" rx="3" fill="#F5C451" />
        <path d="M106 78H117L111.5 92L106 78Z" fill="#F4D7A8" />
        <path d="M109.5 87H113.5L111.5 92L109.5 87Z" fill="#1D2645" />
      </g>
    </svg>
  );
}
