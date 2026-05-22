import * as React from "react";
import {
  POKEMON_TYPES,
  TYPE_LABEL_PT,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { TYPE_COLOR } from "@/lib/types/colors";
import { TYPE_ICON } from "./type-icon";
import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";

const SIZE_CLASS: Record<Size, string> = {
  sm: "px-1.5 py-0.5 text-[10px] gap-1",
  md: "px-2 py-0.5 text-xs gap-1",
  lg: "px-3 py-1 text-sm gap-1.5",
};

const ICON_CLASS: Record<Size, string> = {
  sm: "size-3",
  md: "size-3.5",
  lg: "size-4",
};

export function TypeBadge({
  type,
  size = "md",
  className,
  outline = false,
  iconOnly = false,
}: {
  type: PokemonType;
  size?: Size;
  className?: string;
  outline?: boolean;
  iconOnly?: boolean;
}) {
  const Icon = TYPE_ICON[type];
  const color = TYPE_COLOR[type];
  const style = outline
    ? { borderColor: color, color }
    : { backgroundColor: color, color: "#0a0a0a" };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md font-semibold uppercase tracking-wider border",
        outline ? "bg-transparent" : "border-transparent",
        SIZE_CLASS[size],
        className,
      )}
      style={style}
      title={TYPE_LABEL_PT[type]}
    >
      <Icon className={cn(ICON_CLASS[size], "shrink-0")} aria-hidden />
      {!iconOnly && TYPE_LABEL_PT[type]}
    </span>
  );
}

export const ALL_TYPES = POKEMON_TYPES;
