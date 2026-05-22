import rawSpawns from "@/data/cobblemon/cobblemon_spawns.json";

export type SpawnContext =
  | "grounded"
  | "surface"
  | "submerged"
  | "air"
  | "fishing"
  | "seafloor";
export type SpawnBucket = "common" | "uncommon" | "rare" | "ultra-rare";
export type SpawnTime = "day" | "night" | "dusk" | "any";
export type SpawnWeather = "any" | "clear" | "rain";

interface RawSpawnEntry {
  "No.": number | string;
  "Pokémon"?: string;
  Entry?: number;
  Bucket?: string;
  Weight?: number;
  "Lv. Min"?: number;
  "Lv. Max"?: number;
  Biomes?: string;
  "Excluded Biomes"?: string;
  Time?: string;
  Weather?: string;
  Context?: string;
  Presets?: string;
  Multipliers?: string;
  Conditions?: string;
  Anticonditions?: string;
  skyLightMin?: number;
  skyLightMax?: number;
  canSeeSky?: string;
}

export interface SpawnEntry {
  entry: number;
  bucket: SpawnBucket | null;
  weight: number;
  levelMin: number;
  levelMax: number;
  biomes: string[];
  excludedBiomes: string[];
  time: SpawnTime;
  weather: SpawnWeather;
  context: SpawnContext | null;
  presets: string[];
  multipliers: string | null;
  conditions: string | null;
}

const VALID_BUCKETS: readonly SpawnBucket[] = [
  "common",
  "uncommon",
  "rare",
  "ultra-rare",
];
const VALID_CONTEXTS: readonly SpawnContext[] = [
  "grounded",
  "surface",
  "submerged",
  "air",
  "fishing",
  "seafloor",
];
const VALID_TIMES: readonly SpawnTime[] = ["day", "night", "dusk", "any"];
const VALID_WEATHERS: readonly SpawnWeather[] = ["any", "clear", "rain"];

function asBucket(v: unknown): SpawnBucket | null {
  return typeof v === "string" &&
    (VALID_BUCKETS as readonly string[]).includes(v)
    ? (v as SpawnBucket)
    : null;
}

function asContext(v: unknown): SpawnContext | null {
  return typeof v === "string" &&
    (VALID_CONTEXTS as readonly string[]).includes(v)
    ? (v as SpawnContext)
    : null;
}

function asTime(v: unknown): SpawnTime {
  return typeof v === "string" && (VALID_TIMES as readonly string[]).includes(v)
    ? (v as SpawnTime)
    : "any";
}

function asWeather(v: unknown): SpawnWeather {
  return typeof v === "string" &&
    (VALID_WEATHERS as readonly string[]).includes(v)
    ? (v as SpawnWeather)
    : "any";
}

const REGION_VARIANT_MAP: Record<string, string> = {
  Alolan: "-alola",
  Galarian: "-galar",
  Hisuian: "-hisui",
  Paldean: "-paldea",
};

function normalizePokemonName(input: string): string {
  let s = (input ?? "").trim();
  if (!s) return "";

  for (const [marker, suffix] of Object.entries(REGION_VARIANT_MAP)) {
    if (s.includes(`[${marker}]`)) {
      s = s.replace(`[${marker}]`, "").trim() + suffix;
      break;
    }
  }
  // Drop any remaining bracketed annotations: pattern codes ([1], [199]),
  // movie variants ([Valencian]), etc. We resolve to the base species.
  s = s.replace(/\s*\[[^\]]*\]\s*/g, " ").trim();

  s = s.toLowerCase();
  s = s.replace(/♀/g, "-f");
  s = s.replace(/♂/g, "-m");
  s = s.replace(/'/g, "");
  s = s.replace(/\./g, " ");
  s = s.replace(/\s+/g, "-");
  s = s.replace(/^-+|-+$/g, "");
  return s;
}

function splitCsv(v: unknown): string[] {
  if (typeof v !== "string") return [];
  return v
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
}

const ENTRIES_BY_NAME: Record<string, SpawnEntry[]> = (() => {
  const acc: Record<string, SpawnEntry[]> = {};
  const arr = rawSpawns as unknown as (RawSpawnEntry | null)[];
  for (const r of arr) {
    if (!r) continue;
    // Footnote / pattern-key rows have a non-numeric "No.".
    if (typeof r["No."] !== "number") continue;
    const name = r["Pokémon"];
    if (typeof name !== "string" || !name) continue;

    const key = normalizePokemonName(name);
    if (!key) continue;

    const weight = typeof r.Weight === "number" ? r.Weight : NaN;
    if (!Number.isFinite(weight)) continue;

    const bucket = asBucket(r.Bucket);
    const context = asContext(r.Context);
    if (!bucket && !context) continue;

    (acc[key] ??= []).push({
      entry: typeof r.Entry === "number" ? r.Entry : 0,
      bucket,
      weight,
      levelMin: typeof r["Lv. Min"] === "number" ? r["Lv. Min"] : 0,
      levelMax: typeof r["Lv. Max"] === "number" ? r["Lv. Max"] : 0,
      biomes: splitCsv(r.Biomes),
      excludedBiomes: splitCsv(r["Excluded Biomes"]),
      time: asTime(r.Time),
      weather: asWeather(r.Weather),
      context,
      presets: splitCsv(r.Presets),
      multipliers:
        typeof r.Multipliers === "string" && r.Multipliers.trim()
          ? r.Multipliers.trim()
          : null,
      conditions:
        typeof r.Conditions === "string" && r.Conditions.trim()
          ? r.Conditions.trim()
          : null,
    });
  }
  for (const k of Object.keys(acc)) {
    acc[k].sort((a, b) => a.entry - b.entry);
  }
  return acc;
})();

export function getSpawnEntries(name: string): SpawnEntry[] {
  return ENTRIES_BY_NAME[name.toLowerCase()] ?? [];
}

export const BUCKET_LABEL: Record<SpawnBucket, string> = {
  common: "Comum",
  uncommon: "Incomum",
  rare: "Raro",
  "ultra-rare": "Ultra raro",
};

export const BUCKET_COLOR: Record<SpawnBucket, string> = {
  common: "text-zinc-200 bg-zinc-700/40 border-zinc-500/40",
  uncommon: "text-emerald-200 bg-emerald-700/30 border-emerald-500/40",
  rare: "text-sky-200 bg-sky-700/30 border-sky-500/40",
  "ultra-rare": "text-fuchsia-200 bg-fuchsia-700/30 border-fuchsia-500/40",
};

export const CONTEXT_LABEL: Record<SpawnContext, string> = {
  grounded: "Terrestre",
  surface: "Superfície d'água",
  submerged: "Submerso",
  air: "Aéreo",
  fishing: "Pesca",
  seafloor: "Fundo do mar",
};

export const TIME_LABEL: Record<SpawnTime, string> = {
  day: "Dia",
  night: "Noite",
  dusk: "Crepúsculo",
  any: "Sempre",
};
