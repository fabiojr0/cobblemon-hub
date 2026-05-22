import evolutionsRaw from "@/data/cobblemon/evolutions.json";

export type EvolutionMethod =
  | "level"
  | "stone"
  | "link_cable"
  | "metal_coat_link"
  | "kings_rock_link"
  | "friendship_day"
  | "friendship_night"
  | "fairy_move"
  | "black_augurite";

export interface EvolutionOverride {
  to: string;
  method: EvolutionMethod;
  item?: string;
  min_level?: number;
  label: string;
}

export interface CobblemonEvolutionEntry {
  evolves_to?: string;
  evolves_to_multi?: EvolutionOverride[];
  method?: EvolutionMethod;
  item?: string;
  label?: string;
}

const EVO = evolutionsRaw as unknown as Record<string, CobblemonEvolutionEntry>;

export function getCobblemonEvolution(
  name: string,
): CobblemonEvolutionEntry | null {
  return EVO[name.toLowerCase()] ?? null;
}

export const METHOD_DESCRIPTION: Record<EvolutionMethod, string> = {
  level: "Subir de nível",
  stone: "Usar pedra evolutiva",
  link_cable:
    "Use o item Link Cable — no Cobblemon, substitui as evoluções por troca",
  metal_coat_link: "Use Link Cable enquanto segura Metal Coat",
  kings_rock_link: "Use Link Cable enquanto segura King's Rock",
  friendship_day: "Felicidade alta durante o dia",
  friendship_night: "Felicidade alta durante a noite",
  fairy_move: "Felicidade alta conhecendo um movimento do tipo Fada",
  black_augurite:
    "Use Black Augurite (item exclusivo do Cobblemon, drop em pedras)",
};
