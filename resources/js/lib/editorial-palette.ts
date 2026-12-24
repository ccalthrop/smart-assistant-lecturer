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
    // Butter / Marigold
    surface: "bg-[#FDF3D7]",
    border: "border-[#EAD69C]",
    ink: "text-[#46310B]",
    muted: "text-[#7A5B1F]",
    badge: "bg-[#F6E3AD] text-[#5C4212]",
    barTrack: "bg-[#EFE0B4]",
    barFill: "bg-[#C78A19]",
    dot: "bg-[#D99B26]",
  },
  {
    // Editorial Sage
    surface: "bg-[#E6F1E7]",
    border: "border-[#C5DCC8]",
    ink: "text-[#1E3B25]",
    muted: "text-[#3D6346]",
    badge: "bg-[#D2E6D5] text-[#284D31]",
    barTrack: "bg-[#D2E3D4]",
    barFill: "bg-[#4A7D54]",
    dot: "bg-[#5C9166]",
  },
  {
    // Soft Lavender
    surface: "bg-[#EFEBF9]",
    border: "border-[#D6CDEF]",
    ink: "text-[#312559]",
    muted: "text-[#58488B]",
    badge: "bg-[#DFD7F4] text-[#3F3170]",
    barTrack: "bg-[#DFD9F0]",
    barFill: "bg-[#6B59B0]",
    dot: "bg-[#7E6CC2]",
  },
  {
    // Muted Teal
    surface: "bg-[#E0F1EE]",
    border: "border-[#BBDED7]",
    ink: "text-[#17413C]",
    muted: "text-[#336962]",
    badge: "bg-[#C9E5DF] text-[#1D524C]",
    barTrack: "bg-[#C8E2DD]",
    barFill: "bg-[#2F7B72]",
    dot: "bg-[#3E8E84]",
  },
  {
    // Warm Coral
    surface: "bg-[#FBE7DF]",
    border: "border-[#ECC7B9]",
    ink: "text-[#572419]",
    muted: "text-[#864233]",
    badge: "bg-[#F4D3C6] text-[#6F2F21]",
    barTrack: "bg-[#EED5CB]",
    barFill: "bg-[#BD5D43]",
    dot: "bg-[#CF7056]",
  },
  {
    // Warm Sand
    surface: "bg-[#F4ECE1]",
    border: "border-[#E1D2BE]",
    ink: "text-[#423222]",
    muted: "text-[#6D5640]",
    badge: "bg-[#E8D9C5] text-[#54402D]",
    barTrack: "bg-[#E5D8C6]",
    barFill: "bg-[#8F6D48]",
    dot: "bg-[#A8835B]",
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
  return `${swatch.badge}`;
}
