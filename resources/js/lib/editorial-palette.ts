export interface EditorialSwatch {
  surface: string;
  border: string;
  ink: string;
  muted: string;
  badge: string;
  barTrack: string;
  barFill: string;
  dot: string;
}

export const EDITORIAL_SWATCHES: EditorialSwatch[] = [
  {
    // Deep Editorial Teal
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#2D766B] text-white",
    barTrack: "bg-[#E6ECEA]",
    barFill: "bg-[#2D766B]",
    dot: "bg-[#2D766B]",
  },
  {
    // Warm Marigold / Ochre
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#E5A429] text-[#1A1508]",
    barTrack: "bg-[#F3ECE0]",
    barFill: "bg-[#E5A429]",
    dot: "bg-[#E5A429]",
  },
  {
    // Editorial Terracotta / Coral
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#D96552] text-white",
    barTrack: "bg-[#F2E7E4]",
    barFill: "bg-[#D96552]",
    dot: "bg-[#D96552]",
  },
  {
    // Deep Plum / Indigo
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#5D4FA0] text-white",
    barTrack: "bg-[#EAE8F2]",
    barFill: "bg-[#5D4FA0]",
    dot: "bg-[#5D4FA0]",
  },
  {
    // Forest Olive
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#3F6E4C] text-white",
    barTrack: "bg-[#E7EDE8]",
    barFill: "bg-[#3F6E4C]",
    dot: "bg-[#3F6E4C]",
  },
  {
    // Espresso / Charcoal
    surface: "bg-white",
    border: "border-[#E4E1D8]",
    ink: "text-[#171715]",
    muted: "text-[#5E5C55]",
    badge: "bg-[#171715] text-[#F6F4EE]",
    barTrack: "bg-[#ECEAE4]",
    barFill: "bg-[#171715]",
    dot: "bg-[#171715]",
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
  return EDITORIAL_SWATCHES[Math.abs(hash) % EDITORIAL_SWATCHES.length].badge;
}
