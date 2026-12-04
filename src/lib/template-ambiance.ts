import {
  normalizeLayoutId,
  type LayoutOption,
} from "@/components/templates/shared/LayoutPicker";

export type AmbianceEffect =
  | "starry-glow"
  | "butterflies"
  | "rose-petals"
  | "diya-lanterns"
  | "gold-embers"
  | "blossom-seeds"
  | "floral-bloom"
  | "floating-lights"
  | "petals"
  | "stars"
  | "sparkles"
  | "hearts"
  | "leaves"
  | "dust"
  | "none";

export type AmbianceFamily =
  | "royal"
  | "house"
  | "velvet"
  | "botanical"
  | "ruby"
  | "aurelia"
  | "cream";

export const ROYAL_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "petals", label: "Petals" },
  { id: "stars", label: "Stars" },
  { id: "butterflies", label: "Butterflies" },
  { id: "sparkles", label: "Sparkles" },
  { id: "hearts", label: "Hearts" },
  { id: "none", label: "None" },
];

export const HOUSE_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "starry-glow", label: "Starry Glow" },
  { id: "butterflies", label: "Butterflies" },
  { id: "floral-bloom", label: "Floral Bloom" },
  { id: "floating-lights", label: "Floating Lights" },
  { id: "none", label: "None" },
];

/** Velvet Heritage defaults to falling petals (reference intro effect). */
export const VELVET_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "petals", label: "Petals" },
  { id: "hearts", label: "Hearts" },
  { id: "sparkles", label: "Sparkles" },
  { id: "stars", label: "Stars" },
  { id: "butterflies", label: "Butterflies" },
  { id: "none", label: "None" },
];

/** Botanical Script — pressed botanical leaves and drifting dandelion seeds. */
export const BOTANICAL_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "leaves", label: "Pressed Leaves" },
  { id: "blossom-seeds", label: "Dandelion Drift" },
  { id: "none", label: "None" },
];

const BOTANICAL_ALIASES: Record<string, AmbianceEffect> = {
  hearts: "leaves",
  petals: "leaves",
  sparkles: "leaves",
  stars: "leaves",
  butterflies: "leaves",
  dust: "leaves",
  "rose-petals": "leaves",
  "diya-lanterns": "leaves",
  "gold-embers": "leaves",
  "starry-glow": "leaves",
  "floral-bloom": "leaves",
  "floating-lights": "leaves",
};

/** Royal Ruby — marigold petals, royal filigree lanterns, and warm gold embers. */
export const RUBY_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "petals", label: "Marigold Petals" },
  { id: "diya-lanterns", label: "Royal Lanterns" },
  { id: "gold-embers", label: "Gold Embers" },
  { id: "none", label: "None" },
];

const RUBY_ALIASES: Record<string, AmbianceEffect> = {
  sparkles: "petals",
  hearts: "petals",
  stars: "petals",
  butterflies: "petals",
  leaves: "petals",
  dust: "petals",
  "rose-petals": "petals",
  "starry-glow": "petals",
  "floral-bloom": "petals",
  "floating-lights": "petals",
};

/** Aurelia Nocturne — luminous butterflies and falling rose petals. */
export const AURELIA_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "butterflies", label: "Butterflies" },
  { id: "rose-petals", label: "Rose Petals" },
  { id: "none", label: "None" },
];

const AURELIA_ALIASES: Record<string, AmbianceEffect> = {
  sparkles: "butterflies",
  stars: "butterflies",
  petals: "butterflies",
  hearts: "butterflies",
  leaves: "butterflies",
  dust: "butterflies",
  "starry-glow": "butterflies",
  "floral-bloom": "butterflies",
  "floating-lights": "butterflies",
};

/** Cream Editorial — clean paper-garden effects (not royal particle CSS). */
export const CREAM_AMBIANCE_EFFECTS: LayoutOption<AmbianceEffect>[] = [
  { id: "none", label: "None" },
  { id: "dust", label: "Soft Dust" },
  { id: "leaves", label: "Garden Drift" },
];

const CREAM_ALIASES: Record<string, AmbianceEffect> = {
  petals: "leaves",
  sparkles: "dust",
  hearts: "dust",
  stars: "dust",
  butterflies: "leaves",
  "floral-bloom": "leaves",
  "floating-lights": "dust",
  "starry-glow": "dust",
};

const ROYAL_ALIASES: Record<string, AmbianceEffect> = {
  leaves: "petals",
  dust: "sparkles",
  "starry-glow": "stars",
  "floral-bloom": "petals",
  "floating-lights": "stars",
};

const HOUSE_ALIASES: Record<string, AmbianceEffect> = {
  leaves: "floral-bloom",
  petals: "floral-bloom",
  bloom: "floral-bloom",
  "floral-bloom": "floral-bloom",
  stars: "starry-glow",
  starry: "starry-glow",
  "starry-glow": "starry-glow",
  butterflies: "butterflies",
  butterfly: "butterflies",
  dust: "starry-glow",
  sparkles: "starry-glow",
  lanterns: "floating-lights",
  "floating-lights": "floating-lights",
};

export function ambianceEffectsForFamily(family: AmbianceFamily): LayoutOption<AmbianceEffect>[] {
  if (family === "house") return HOUSE_AMBIANCE_EFFECTS;
  if (family === "velvet") return VELVET_AMBIANCE_EFFECTS;
  if (family === "botanical") return BOTANICAL_AMBIANCE_EFFECTS;
  if (family === "ruby") return RUBY_AMBIANCE_EFFECTS;
  if (family === "aurelia") return AURELIA_AMBIANCE_EFFECTS;
  if (family === "cream") return CREAM_AMBIANCE_EFFECTS;
  return ROYAL_AMBIANCE_EFFECTS;
}

export function normalizeAmbianceEffect(
  value: string | undefined,
  family: AmbianceFamily = "royal"
): AmbianceEffect {
  const options = ambianceEffectsForFamily(family);
  const fallback =
    family === "house"
      ? "starry-glow"
      : family === "botanical"
        ? "leaves"
        : family === "aurelia"
          ? "butterflies"
          : family === "cream"
            ? "none"
            : "petals";
  return normalizeLayoutId(
    value,
    options,
    fallback,
    family === "house"
      ? HOUSE_ALIASES
      : family === "cream"
        ? CREAM_ALIASES
        : family === "aurelia"
          ? AURELIA_ALIASES
          : family === "ruby"
            ? RUBY_ALIASES
            : family === "botanical"
              ? BOTANICAL_ALIASES
              : ROYAL_ALIASES
  );
}
