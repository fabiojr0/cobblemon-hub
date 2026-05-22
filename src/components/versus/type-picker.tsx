"use client";

import * as React from "react";
import { X } from "lucide-react";
import {
  POKEMON_TYPES,
  TYPE_LABEL_PT,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { TypeBadge } from "./type-badge";
import { cn } from "@/lib/utils";

export function TypePicker({
  value,
  onChange,
}: {
  value: PokemonType[];
  onChange: (next: PokemonType[]) => void;
}) {
  const toggle = (t: PokemonType) => {
    if (value.includes(t)) {
      onChange(value.filter((x) => x !== t));
      return;
    }
    if (value.length >= 2) {
      onChange([value[1], t]);
      return;
    }
    onChange([...value, t]);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 min-h-[30px] flex-wrap">
        <span className="font-pixel text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          selecionados
        </span>
        {value.length === 0 && (
          <span className="text-[11px] text-muted-foreground/70 italic">
            (até 2)
          </span>
        )}
        {value.map((t) => (
          <button
            key={t}
            onClick={() => toggle(t)}
            className="group inline-flex items-center gap-1 rounded-md transition-transform hover:scale-105"
            aria-label={`Remover ${TYPE_LABEL_PT[t]}`}
          >
            <TypeBadge type={t} size="md" />
            <X className="size-3 text-muted-foreground group-hover:text-destructive" />
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 md:flex md:flex-wrap gap-1.5">
        {POKEMON_TYPES.map((t) => {
          const active = value.includes(t);
          return (
            <button
              key={t}
              onClick={() => toggle(t)}
              className={cn(
                "transition-all w-full md:w-auto",
                active
                  ? "scale-105"
                  : "opacity-65 hover:opacity-100 hover:scale-105",
              )}
            >
              <TypeBadge
                type={t}
                size="md"
                outline={!active}
                className="w-full justify-center md:w-auto"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
