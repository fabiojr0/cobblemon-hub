import raw from "@/data/type-colors.json";
import type { PokemonType } from "./effectiveness";

export const TYPE_COLOR: Record<PokemonType, string> = raw as Record<
  PokemonType,
  string
>;

export function typeColor(type: PokemonType): string {
  return TYPE_COLOR[type];
}
