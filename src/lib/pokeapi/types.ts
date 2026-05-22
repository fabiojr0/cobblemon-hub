import type { PokemonType } from "@/lib/types/effectiveness";

export interface PokeStat {
  base_stat: number;
  stat: { name: string };
}

export interface PokemonDetail {
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: {
    front_default: string | null;
    other?: {
      "official-artwork"?: { front_default: string | null };
      home?: { front_default: string | null };
    };
  };
  types: { type: { name: PokemonType } }[];
  stats: PokeStat[];
  species: { url: string };
  abilities: {
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }[];
  moves: {
    move: { name: string; url: string };
    version_group_details: {
      level_learned_at: number;
      move_learn_method: { name: string };
      version_group: { name: string };
    }[];
  }[];
}

export interface AbilityDetail {
  id: number;
  name: string;
  is_main_series: boolean;
  effect_entries: {
    effect: string;
    short_effect: string;
    language: { name: string };
  }[];
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
  }[];
  names: { name: string; language: { name: string } }[];
}

export interface PokemonListItem {
  name: string;
  url: string;
}

export interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: PokemonListItem[];
}

export interface SpeciesDetail {
  id: number;
  name: string;
  generation: { name: string };
  evolution_chain: { url: string };
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
    version: { name: string };
  }[];
}

export interface EvolutionChainNode {
  species: { name: string; url: string };
  evolves_to: EvolutionChainNode[];
  evolution_details: EvolutionDetail[];
}

export interface EvolutionDetail {
  trigger: { name: string };
  min_level: number | null;
  min_happiness: number | null;
  min_affection: number | null;
  min_beauty: number | null;
  item: { name: string } | null;
  held_item: { name: string } | null;
  known_move: { name: string } | null;
  known_move_type: { name: string } | null;
  location: { name: string } | null;
  party_species: { name: string } | null;
  party_type: { name: string } | null;
  trade_species: { name: string } | null;
  time_of_day: "" | "day" | "night" | "dusk" | "dawn";
  gender: number | null;
  needs_overworld_rain: boolean;
  turn_upside_down: boolean;
  relative_physical_stats: number | null;
}

export interface EvolutionChain {
  id: number;
  chain: EvolutionChainNode;
}

export interface SimplePokemonRow {
  id: number;
  name: string;
  types: PokemonType[];
  sprite: string;
}

export interface TypeDetail {
  id: number;
  name: PokemonType;
  pokemon: {
    slot: number;
    pokemon: { name: string; url: string };
  }[];
}
