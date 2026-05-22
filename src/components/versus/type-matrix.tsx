"use client";

import * as React from "react";
import { MoveHorizontal } from "lucide-react";
import {
  EFFECTIVENESS,
  POKEMON_TYPES,
  TYPE_LABEL_PT,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { TYPE_COLOR } from "@/lib/types/colors";
import { TYPE_ICON } from "./type-icon";
import { cn } from "@/lib/utils";

function cellTone(mult: number) {
  if (mult === 0) return "bg-zinc-900/80 text-zinc-500";
  if (mult === 0.25) return "bg-teal-900/50 text-teal-200";
  if (mult === 0.5) return "bg-sky-900/50 text-sky-200";
  if (mult === 2) return "bg-orange-900/50 text-orange-200";
  if (mult === 4) return "bg-rose-900/70 text-rose-100";
  return "bg-transparent text-foreground/40";
}

function cellLabel(mult: number) {
  if (mult === 0) return "0";
  if (mult === 0.25) return "¼";
  if (mult === 0.5) return "½";
  if (mult === 1) return "·";
  return String(mult);
}

export function TypeMatrix() {
  const [hover, setHover] = React.useState<{
    att: PokemonType | null;
    def: PokemonType | null;
  }>({ att: null, def: null });

  return (
    <div className="space-y-3">
      <div className="flex md:hidden items-center gap-1.5 text-[11px] text-muted-foreground font-pixel uppercase tracking-[0.2em]">
        <MoveHorizontal className="size-3.5" />
        arraste para o lado
      </div>
      <div className="overflow-auto scrollbar-thin rounded-lg border border-border/60 bg-card/40 backdrop-blur pixel-border">
        <table className="border-collapse text-[11px]">
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-20 bg-card/95 backdrop-blur p-1 font-pixel text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                Atk → / Def ↓
              </th>
              {POKEMON_TYPES.map((def) => {
                const Icon = TYPE_ICON[def];
                const isHover = hover.def === def;
                return (
                  <th
                    key={def}
                    className={cn(
                      "sticky top-0 z-10 bg-card/95 backdrop-blur px-1 py-2 transition-colors h-24 align-bottom",
                      isHover && "bg-primary/15",
                    )}
                  >
                    <div
                      className="rotate-[-60deg] origin-bottom-left whitespace-nowrap text-[10px] font-semibold inline-flex items-center gap-1 pl-1"
                      style={{ color: TYPE_COLOR[def] }}
                    >
                      <Icon className="size-3 shrink-0" aria-hidden />
                      {TYPE_LABEL_PT[def]}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {POKEMON_TYPES.map((att) => {
              const Icon = TYPE_ICON[att];
              const isRowHover = hover.att === att;
              return (
                <tr key={att} className={cn(isRowHover && "bg-primary/10")}>
                  <th
                    className={cn(
                      "sticky left-0 z-10 bg-card/95 backdrop-blur px-2 py-1 text-right text-[10px] font-semibold whitespace-nowrap transition-colors",
                      isRowHover && "bg-primary/15",
                    )}
                    style={{ color: TYPE_COLOR[att] }}
                  >
                    <span className="inline-flex items-center justify-end gap-1">
                      <Icon className="size-3 shrink-0" aria-hidden />
                      {TYPE_LABEL_PT[att]}
                    </span>
                  </th>
                  {POKEMON_TYPES.map((def) => {
                    const m = EFFECTIVENESS[att][def];
                    const isHover = hover.att === att || hover.def === def;
                    return (
                      <td
                        key={def}
                        onMouseEnter={() => setHover({ att, def })}
                        onMouseLeave={() =>
                          setHover({ att: null, def: null })
                        }
                        className={cn(
                          "size-7 text-center align-middle font-mono select-none border border-border/20 transition-colors",
                          cellTone(m),
                          isHover && "ring-1 ring-primary/60 ring-inset",
                        )}
                        title={`${TYPE_LABEL_PT[att]} → ${TYPE_LABEL_PT[def]}: ${m}×`}
                      >
                        {cellLabel(m)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
