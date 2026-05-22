export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

export const TYPE_LABEL_PT: Record<PokemonType, string> = {
  normal: "Normal",
  fire: "Fogo",
  water: "Água",
  electric: "Elétrico",
  grass: "Grama",
  ice: "Gelo",
  fighting: "Lutador",
  poison: "Venenoso",
  ground: "Terra",
  flying: "Voador",
  psychic: "Psíquico",
  bug: "Inseto",
  rock: "Pedra",
  ghost: "Fantasma",
  dragon: "Dragão",
  dark: "Sombrio",
  steel: "Aço",
  fairy: "Fada",
};

/**
 * Matriz [atacante][defensor] = multiplicador.
 * Valores oficiais da geração 6+.
 */
type Matrix = Record<PokemonType, Record<PokemonType, number>>;

const X = {
  normal:   { rock: 0.5, ghost: 0, steel: 0.5 },
  fire:     { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water:    { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass:    { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice:      { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison:   { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground:   { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying:   { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic:  { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug:      { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock:     { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost:    { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon:   { dragon: 2, steel: 0.5, fairy: 0 },
  dark:     { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel:    { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy:    { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
} as const satisfies Record<PokemonType, Partial<Record<PokemonType, number>>>;

export const EFFECTIVENESS: Matrix = (() => {
  const m = {} as Matrix;
  for (const att of POKEMON_TYPES) {
    m[att] = {} as Record<PokemonType, number>;
    for (const def of POKEMON_TYPES) {
      m[att][def] =
        (X as unknown as Record<PokemonType, Record<PokemonType, number>>)[att][def] ?? 1;
    }
  }
  return m;
})();

/**
 * Calcula a eficácia de cada tipo atacante contra um defensor com 1 ou 2 tipos.
 * Retorna mapa { atacante -> multiplicador final }.
 */
export function defensiveMultipliers(
  defenderTypes: PokemonType[],
): Record<PokemonType, number> {
  const result = {} as Record<PokemonType, number>;
  for (const att of POKEMON_TYPES) {
    let mult = 1;
    for (const def of defenderTypes) {
      mult *= EFFECTIVENESS[att][def];
    }
    result[att] = mult;
  }
  return result;
}

export type Bucket = "0x" | "0.25x" | "0.5x" | "1x" | "2x" | "4x";

export const BUCKET_ORDER: Bucket[] = ["0x", "0.25x", "0.5x", "1x", "2x", "4x"];

export function bucketOf(mult: number): Bucket {
  if (mult === 0) return "0x";
  if (mult <= 0.25) return "0.25x";
  if (mult <= 0.5) return "0.5x";
  if (mult >= 4) return "4x";
  if (mult >= 2) return "2x";
  return "1x";
}

export const BUCKET_META: Record<
  Bucket,
  { label: string; description: string; tone: string; orderForUser: number }
> = {
  "0x": {
    label: "Imunidade",
    description: "Sofre 0× de dano",
    tone: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
    orderForUser: 0,
  },
  "0.25x": {
    label: "Resistência extrema",
    description: "Sofre 0,25× de dano",
    tone: "bg-teal-500/20 text-teal-300 border-teal-400/40",
    orderForUser: 1,
  },
  "0.5x": {
    label: "Resistência",
    description: "Sofre 0,5× de dano",
    tone: "bg-sky-500/20 text-sky-300 border-sky-400/40",
    orderForUser: 2,
  },
  "1x": {
    label: "Neutro",
    description: "Sofre dano normal",
    tone: "bg-zinc-500/20 text-zinc-300 border-zinc-400/40",
    orderForUser: 3,
  },
  "2x": {
    label: "Fraqueza",
    description: "Sofre 2× de dano",
    tone: "bg-orange-500/20 text-orange-300 border-orange-400/40",
    orderForUser: 4,
  },
  "4x": {
    label: "Fraqueza extrema",
    description: "Sofre 4× de dano",
    tone: "bg-rose-500/25 text-rose-200 border-rose-400/50",
    orderForUser: 5,
  },
};
