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
 * Full saturated Kurzgesagt-inspired editorial color blocks.
 * Shadows and decorative arcs are hue-shifted (never muddy black/gray).
 */
export const EDITORIAL_SWATCHES: EditorialSwatch[] = [
  {
    // Deep Cosmic Teal
    surface: "bg-[#216E6A]",
    arcFill: "#154D50",
    ink: "text-white",
    muted: "text-[#CBECE7]",
    badge: "bg-white/18 text-white",
    barTrack: "bg-black/20",
    barFill: "bg-[#F5C451]",
    iconBtn: "bg-white/15 text-white hover:bg-white/28",
    dot: "bg-[#216E6A]",
  },
  {
    // Solar Marigold
    surface: "bg-[#F4BE49]",
    arcFill: "#DC9126",
    ink: "text-[#1A1407]",
    muted: "text-[#4E380B]",
    badge: "bg-[#1A1407]/12 text-[#1A1407]",
    barTrack: "bg-[#1A1407]/15",
    barFill: "bg-[#1A1407]",
    iconBtn: "bg-[#1A1407]/12 text-[#1A1407] hover:bg-[#1A1407]/22",
    dot: "bg-[#F4BE49]",
  },
  {
    // Vibrant Coral / Terracotta
    surface: "bg-[#DF6350]",
    arcFill: "#B63F38",
    ink: "text-white",
    muted: "text-[#FDE1DB]",
    badge: "bg-white/18 text-white",
    barTrack: "bg-black/20",
    barFill: "bg-[#FFE082]",
    iconBtn: "bg-white/15 text-white hover:bg-white/28",
    dot: "bg-[#DF6350]",
  },
  {
    // Royal Cosmic Indigo
    surface: "bg-[#4A3F8E]",
    arcFill: "#2E2665",
    ink: "text-white",
    muted: "text-[#DDD8FA]",
    badge: "bg-white/18 text-white",
    barTrack: "bg-black/22",
    barFill: "bg-[#5CE1C6]",
    iconBtn: "bg-white/15 text-white hover:bg-white/28",
    dot: "bg-[#4A3F8E]",
  },
  {
    // Forest Emerald
    surface: "bg-[#2F6F4E]",
    arcFill: "#1E4D39",
    ink: "text-white",
    muted: "text-[#D0EBD9]",
    badge: "bg-white/18 text-white",
    barTrack: "bg-black/20",
    barFill: "bg-[#F5C451]",
    iconBtn: "bg-white/15 text-white hover:bg-white/28",
    dot: "bg-[#2F6F4E]",
  },
  {
    // Midnight Slate-Blue
    surface: "bg-[#1E2E4F]",
    arcFill: "#121D36",
    ink: "text-white",
    muted: "text-[#C6D5F0]",
    badge: "bg-white/16 text-white",
    barTrack: "bg-black/28",
    barFill: "bg-[#4DD6C0]",
    iconBtn: "bg-white/14 text-white hover:bg-white/25",
    dot: "bg-[#3B5998]",
  },
];

export function getEditorialSwatch(seed: number): EditorialSwatch {
  const idx = Math.abs(seed) % EDITORIAL_SWATCHES.length;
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
