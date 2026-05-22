import * as React from "react";
import {
  Brain,
  Bug,
  Circle,
  Crown,
  Droplet,
  Feather,
  Flame,
  FlaskRound,
  Gem,
  Ghost,
  HandFist,
  Leaf,
  Moon,
  Mountain,
  Shield,
  Snowflake,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { PokemonType } from "@/lib/types/effectiveness";

export const TYPE_ICON: Record<PokemonType, LucideIcon> = {
  normal: Circle,
  fire: Flame,
  water: Droplet,
  electric: Zap,
  grass: Leaf,
  ice: Snowflake,
  fighting: HandFist,
  poison: FlaskRound,
  ground: Mountain,
  flying: Feather,
  psychic: Brain,
  bug: Bug,
  rock: Gem,
  ghost: Ghost,
  dragon: Crown,
  dark: Moon,
  steel: Shield,
  fairy: Sparkles,
};

export function TypeIcon({
  type,
  className,
}: {
  type: PokemonType;
  className?: string;
}) {
  const Icon = TYPE_ICON[type];
  return <Icon className={className} aria-hidden />;
}
