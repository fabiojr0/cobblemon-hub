import spawnsRaw from "@/data/cobblemon/spawns.json";

export type SpawnContext = "grounded" | "surface" | "submerged" | "air";
export type SpawnBucket = "common" | "uncommon" | "rare" | "ultra-rare";

export interface SpawnInfo {
  bucket: SpawnBucket;
  weight: number;
  context: SpawnContext;
  biomes: string[];
  time?: "day" | "night" | "any";
  note?: string;
}

const SPAWNS = spawnsRaw as unknown as Record<string, SpawnInfo>;

export function getSpawnInfo(name: string): SpawnInfo | null {
  return SPAWNS[name.toLowerCase()] ?? null;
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
};
