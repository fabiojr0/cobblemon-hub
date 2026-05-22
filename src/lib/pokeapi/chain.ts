import type { EvolutionChainNode, EvolutionDetail } from "./types";

export const REGION_SUFFIXES = ["alola", "galar", "hisui", "paldea"] as const;
export type RegionSuffix = (typeof REGION_SUFFIXES)[number];

export function regionSuffix(name: string): RegionSuffix | null {
  for (const s of REGION_SUFFIXES) {
    if (name.endsWith(`-${s}`)) return s;
  }
  return null;
}

/** Remove o sufixo regional se houver, devolvendo o nome base da espécie. */
export function stripRegion(name: string): string {
  const s = regionSuffix(name);
  if (!s) return name;
  return name.slice(0, -(s.length + 1));
}

/** Procura recursivamente o nó da espécie pelo nome base. */
export function findChainNode(
  node: EvolutionChainNode,
  baseName: string,
): EvolutionChainNode | null {
  if (node.species.name === baseName) return node;
  for (const child of node.evolves_to) {
    const r = findChainNode(child, baseName);
    if (r) return r;
  }
  return null;
}

export interface EvolutionOption {
  /** Nome do Pokémon resultante, já com sufixo regional aplicado se cabível. */
  to: string;
  /** Descrição curta do método (ex.: "Nível 36", "Pedra Fogo", "Felicidade ≥ 160"). */
  label: string;
}

const STONE_LABELS: Record<string, string> = {
  "fire-stone": "Pedra Fogo",
  "water-stone": "Pedra Água",
  "thunder-stone": "Pedra Trovão",
  "leaf-stone": "Pedra Folha",
  "ice-stone": "Pedra Gelo",
  "moon-stone": "Pedra Lua",
  "sun-stone": "Pedra Solar",
  "shiny-stone": "Pedra Brilhante",
  "dusk-stone": "Pedra Anoitecer",
  "dawn-stone": "Pedra Amanhecer",
  "oval-stone": "Pedra Oval",
};

const TIME_PT: Record<string, string> = {
  day: "dia",
  night: "noite",
  dusk: "entardecer",
  dawn: "amanhecer",
};

/** Versão curta da descrição — usada em UIs compactas como o dropdown de evolução. */
export function shortMethod(d: EvolutionDetail | undefined): string {
  if (!d) return "Evolução";
  if (d.trigger.name === "use-item" && d.item) {
    const item = d.item.name;
    return STONE_LABELS[item] ?? capitalize(item);
  }
  if (d.trigger.name === "trade") {
    if (d.held_item) return `Troca + ${capitalize(d.held_item.name)}`;
    return "Troca (Link Cable)";
  }
  if (d.min_level) {
    const extras: string[] = [];
    if (d.time_of_day && TIME_PT[d.time_of_day]) extras.push(TIME_PT[d.time_of_day]);
    if (d.held_item) extras.push(capitalize(d.held_item.name));
    return extras.length
      ? `Nível ${d.min_level} (${extras.join(", ")})`
      : `Nível ${d.min_level}`;
  }
  if (d.min_happiness) {
    const tod = d.time_of_day && TIME_PT[d.time_of_day] ? ` (${TIME_PT[d.time_of_day]})` : "";
    return `Felicidade ≥ ${d.min_happiness}${tod}`;
  }
  if (d.min_affection) return `Afeição ≥ ${d.min_affection}`;
  if (d.min_beauty) return `Beleza ≥ ${d.min_beauty}`;
  if (d.held_item) return `Segurar ${capitalize(d.held_item.name)}`;
  if (d.known_move) return `Conhecer ${capitalize(d.known_move.name)}`;
  if (d.known_move_type) return `Move ${capitalize(d.known_move_type.name)}`;
  if (d.location) return `Em ${capitalize(d.location.name)}`;
  if (d.relative_physical_stats === 1) return "ATK > DEF";
  if (d.relative_physical_stats === -1) return "DEF > ATK";
  if (d.relative_physical_stats === 0) return "ATK = DEF";
  return "Evolução";
}

/**
 * Devolve as opções de evolução diretas do Pokémon dado, já aplicando
 * o sufixo regional quando a variante existir.
 */
export function findEvolutions(
  currentName: string,
  chain: EvolutionChainNode,
  nameToId: Map<string, number>,
): EvolutionOption[] {
  const suffix = regionSuffix(currentName);
  const baseName = stripRegion(currentName);
  const node = findChainNode(chain, baseName);
  if (!node) return [];

  return node.evolves_to.map((child) => {
    const childBase = child.species.name;
    let toName = childBase;
    if (suffix && nameToId.has(`${childBase}-${suffix}`)) {
      toName = `${childBase}-${suffix}`;
    }
    const label = shortMethod(child.evolution_details[0]);
    return { to: toName, label };
  });
}

function capitalize(s: string): string {
  return s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
