export interface EditorialSwatch {
  surface: string;
  arcFill: string;
  ink: string;
  muted: string;
  badge: string;
  barTrack: string;
  barFill: string;
  iconBtn: string;
  dot: string;
}

/**
 * Unified Warm-Editorial Kurzgesagt palette (shared warm undertone, balanced saturation).
 * Ordered so the first assignment card contrasts cleanly below the Honey Ochre KPI card.
 */
export const EDITORIAL_SWATCHES: EditorialSwatch[] = [
  {
    // Deep Ink Teal (assignment #1 default)
    surface: "bg-[#1F5359]",
    arcFill: "#153D43",
    ink: "text-[#FAF8F2]",
    muted: "text-[#C6E5E2]",
    badge: "bg-white/16 text-[#FAF8F2]",
    barTrack: "bg-black/22",
    barFill: "bg-[#F2B84B]",
    iconBtn: "bg-white/14 text-[#FAF8F2] hover:bg-white/25",
    dot: "bg-[#1F5359]",
  },
  {
    // Warm Terracotta
    surface: "bg-[#D4654C]",
    arcFill: "#B34A36",
    ink: "text-[#FAF8F2]",
    muted: "text-[#FCE0D8]",
    badge: "bg-white/18 text-[#FAF8F2]",
    barTrack: "bg-black/20",
    barFill: "bg-[#FBE098]",
    iconBtn: "bg-white/15 text-[#FAF8F2] hover:bg-white/26",
    dot: "bg-[#D4654C]",
  },
  {
    // Warm Olive Sage
    surface: "bg-[#4A6B52]",
    arcFill: "#35513D",
    ink: "text-[#FAF8F2]",
    muted: "text-[#D4E6D7]",
    badge: "bg-white/16 text-[#FAF8F2]",
    barTrack: "bg-black/20",
    barFill: "bg-[#F2B84B]",
    iconBtn: "bg-white/14 text-[#FAF8F2] hover:bg-white/25",
    dot: "bg-[#4A6B52]",
  },
  {
    // Warm Slate Indigo
    surface: "bg-[#2C3E57]",
    arcFill: "#1E2D42",
    ink: "text-[#FAF8F2]",
    muted: "text-[#C8D5E8]",
    badge: "bg-white/16 text-[#FAF8F2]",
    barTrack: "bg-black/25",
    barFill: "bg-[#5CC8B8]",
    iconBtn: "bg-white/14 text-[#FAF8F2] hover:bg-white/25",
    dot: "bg-[#2C3E57]",
  },
  {
    // Honey Ochre
    surface: "bg-[#EBB346]",
    arcFill: "#D29224",
    ink: "text-[#1D1709]",
    muted: "text-[#4D390D]",
    badge: "bg-[#1D1709]/12 text-[#1D1709]",
    barTrack: "bg-[#1D1709]/15",
    barFill: "bg-[#1D1709]",
    iconBtn: "bg-[#1D1709]/12 text-[#1D1709] hover:bg-[#1D1709]/22",
    dot: "bg-[#EBB346]",
  },
  {
    // Warm Mulberry
    surface: "bg-[#7A4458]",
    arcFill: "#5C3042",
    ink: "text-[#FAF8F2]",
    muted: "text-[#EED2DC]",
    badge: "bg-white/16 text-[#FAF8F2]",
    barTrack: "bg-black/22",
    barFill: "bg-[#F2B84B]",
    iconBtn: "bg-white/14 text-[#FAF8F2] hover:bg-white/25",
    dot: "bg-[#7A4458]",
  },
];

export function getEditorialSwatch(seed: number): EditorialSwatch {
  // Offset by -1 so 1-based DB IDs start at index 0 (Deep Ink Teal)
  const idx = Math.abs(seed - 1) % EDITORIAL_SWATCHES.length;
  return EDITORIAL_SWATCHES[idx];
}

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  const swatch = EDITORIAL_SWATCHES[Math.abs(hash) % EDITORIAL_SWATCHES.length];
  return `${swatch.surface} ${swatch.ink}`;
}
