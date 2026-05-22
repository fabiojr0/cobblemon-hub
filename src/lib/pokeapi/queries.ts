"use client";

import { useQuery } from "@tanstack/react-query";
import {
  fetchAbility,
  fetchAllPokemonNames,
  fetchEvolutionChain,
  fetchPokemonDetail,
  fetchPokemonList,
  fetchSpecies,
  fetchType,
} from "./client";
import type { PokemonDetail } from "./types";
import type { PokemonType } from "@/lib/types/effectiveness";

export const pokeKeys = {
  list: (limit: number, offset: number) =>
    ["poke", "list", limit, offset] as const,
  detail: (key: string | number) => ["poke", "detail", String(key)] as const,
  species: (key: string | number) => ["poke", "species", String(key)] as const,
  evolution: (key: string | number) =>
    ["poke", "evolution", String(key)] as const,
  ability: (key: string) => ["poke", "ability", key] as const,
  allNames: ["poke", "allNames", "v2"] as const,
  type: (key: string) => ["poke", "type", key] as const,
};

export function useAbility(nameOrUrl: string | null) {
  return useQuery({
    queryKey: pokeKeys.ability(nameOrUrl ?? ""),
    queryFn: () => fetchAbility(nameOrUrl as string),
    enabled: Boolean(nameOrUrl),
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function useAllPokemonNames() {
  return useQuery({
    queryKey: pokeKeys.allNames,
    queryFn: fetchAllPokemonNames,
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function usePokemonDetail(name: string | null) {
  return useQuery({
    queryKey: pokeKeys.detail(name ?? ""),
    queryFn: () => fetchPokemonDetail(name as string),
    enabled: Boolean(name),
  });
}

export function usePokemonList(limit: number, offset: number) {
  return useQuery({
    queryKey: pokeKeys.list(limit, offset),
    queryFn: () => fetchPokemonList(limit, offset),
  });
}

export function useSpecies(name: string | null) {
  return useQuery({
    queryKey: pokeKeys.species(name ?? ""),
    queryFn: () => fetchSpecies(name as string),
    enabled: Boolean(name),
  });
}

export function useType(name: PokemonType | null) {
  return useQuery({
    queryKey: pokeKeys.type(name ?? ""),
    queryFn: () => fetchType(name as PokemonType),
    enabled: Boolean(name),
    staleTime: 1000 * 60 * 60 * 24,
  });
}

export function useEvolutionChain(url: string | null) {
  return useQuery({
    queryKey: pokeKeys.evolution(url ?? ""),
    queryFn: () => fetchEvolutionChain(url as string),
    enabled: Boolean(url),
  });
}

export function bestSprite(pokemon: PokemonDetail | undefined | null) {
  if (!pokemon) return null;
  return (
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.other?.home?.front_default ??
    pokemon.sprites.front_default
  );
}
