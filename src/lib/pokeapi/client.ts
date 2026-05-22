import type {
  AbilityDetail,
  EvolutionChain,
  PokemonDetail,
  PokemonListResponse,
  SpeciesDetail,
  TypeDetail,
} from "./types";
import type { PokemonType } from "@/lib/types/effectiveness";

const BASE = "https://pokeapi.co/api/v2";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { next: { revalidate: 60 * 60 * 24 } });
  if (!res.ok) throw new Error(`PokeAPI ${res.status}: ${url}`);
  return res.json() as Promise<T>;
}

export function fetchPokemonList(limit = 60, offset = 0) {
  return fetchJson<PokemonListResponse>(
    `${BASE}/pokemon?limit=${limit}&offset=${offset}`,
  );
}

export function fetchPokemonDetail(nameOrId: string | number) {
  return fetchJson<PokemonDetail>(
    `${BASE}/pokemon/${String(nameOrId).toLowerCase()}`,
  );
}

export function fetchSpecies(nameOrIdOrUrl: string | number) {
  const v = String(nameOrIdOrUrl);
  const url = v.startsWith("http")
    ? v
    : `${BASE}/pokemon-species/${v.toLowerCase()}`;
  return fetchJson<SpeciesDetail>(url);
}

export function fetchEvolutionChain(idOrUrl: number | string) {
  const url =
    typeof idOrUrl === "string"
      ? idOrUrl
      : `${BASE}/evolution-chain/${idOrUrl}`;
  return fetchJson<EvolutionChain>(url);
}

export function fetchAllPokemonNames() {
  return fetchJson<PokemonListResponse>(`${BASE}/pokemon?limit=10000&offset=0`);
}

export function fetchAbility(nameOrUrl: string) {
  const url = nameOrUrl.startsWith("http")
    ? nameOrUrl
    : `${BASE}/ability/${nameOrUrl.toLowerCase()}`;
  return fetchJson<AbilityDetail>(url);
}

export function fetchType(name: PokemonType) {
  return fetchJson<TypeDetail>(`${BASE}/type/${name}`);
}
