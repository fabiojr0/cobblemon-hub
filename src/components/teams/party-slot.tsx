"use client";

import * as React from "react";
import Image from "next/image";
import { Plus, X, Database } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  useAllPokemonNames,
  usePokemonDetail,
  bestSprite,
} from "@/lib/pokeapi/queries";
import { usePc } from "@/lib/pc/use-pc";
import { TypeBadge } from "@/components/versus/type-badge";
import { TYPE_COLOR } from "@/lib/types/colors";
import { formatPokemonName, cn } from "@/lib/utils";

export function PartySlot({
  slot,
  pokemonName,
  onChange,
}: {
  slot: number;
  pokemonName: string | null;
  onChange: (name: string | null) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const { data: all } = useAllPokemonNames();
  const { data: poke } = usePokemonDetail(pokemonName);
  const { names: pcNames } = usePc();
  const sprite = bestSprite(poke);
  const primary = poke?.types[0]?.type.name ?? "normal";

  const { pcItems, otherItems } = React.useMemo(() => {
    const list = all?.results ?? [];
    const pcSet = new Set(pcNames);
    const scoped = list.filter((p) => {
      const n = p.name;
      if (n.endsWith("-mega") || n.includes("-mega-")) return false;
      if (n.endsWith("-gmax")) return false;
      if (n.endsWith("-totem")) return false;
      if (n.includes("-cap")) return false;
      if (n.includes("-cosplay")) return false;
      return true;
    });
    return {
      pcItems: scoped.filter((p) => pcSet.has(p.name)),
      otherItems: scoped.filter((p) => !pcSet.has(p.name)),
    };
  }, [all, pcNames]);

  return (
    <div className="relative group">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              "relative w-full aspect-square rounded-xl overflow-hidden",
              "flex flex-col items-center justify-center gap-1 p-2",
              "transition-all",
              poke
                ? "border border-border/60 bg-card/55 backdrop-blur pixel-border hover:border-primary/40"
                : "border-2 border-dashed border-border/60 bg-card/20 hover:border-primary/50 hover:bg-primary/5",
            )}
            style={
              poke
                ? {
                    background: `radial-gradient(circle at top, color-mix(in srgb, ${TYPE_COLOR[primary]} 22%, transparent), transparent 65%)`,
                  }
                : undefined
            }
          >
            <span className="absolute top-1 left-1.5 font-pixel text-[9px] uppercase tracking-wider text-muted-foreground/70">
              0{slot}
            </span>
            {poke && sprite ? (
              <>
                <div className="relative size-16 md:size-20">
                  <Image
                    src={sprite}
                    alt={poke.name}
                    fill
                    sizes="100px"
                    className="object-contain drop-shadow"
                    unoptimized
                  />
                </div>
                <div className="text-[11px] font-medium text-center leading-tight truncate w-full px-1">
                  {formatPokemonName(poke.name)}
                </div>
                <div className="flex gap-0.5">
                  {poke.types.map((t) => (
                    <TypeBadge
                      key={t.type.name}
                      type={t.type.name}
                      size="sm"
                      iconOnly
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <div className="size-10 rounded-full border border-border/60 bg-card/40 grid place-items-center group-hover:border-primary/60 group-hover:text-primary transition-colors">
                  <Plus className="size-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                <span className="font-pixel text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                  Slot {slot}
                </span>
              </>
            )}
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0 w-72" align="start">
          <Command
            filter={(value, search) =>
              value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
            }
          >
            <CommandInput placeholder={`Slot ${slot}: buscar Pokémon…`} />
            <CommandList>
              <CommandEmpty>Nenhum Pokémon encontrado.</CommandEmpty>
              {pcItems.length > 0 && (
                <>
                  <CommandGroup
                    heading={
                      <span className="inline-flex items-center gap-1">
                        <Database className="size-3" /> Do seu PC
                      </span>
                    }
                  >
                    {pcItems.map((p) => (
                      <CommandItem
                        key={`pc-${p.name}`}
                        value={p.name}
                        onSelect={(v) => {
                          onChange(v);
                          setOpen(false);
                        }}
                      >
                        <Database className="size-3 text-primary mr-1" />
                        {formatPokemonName(p.name)}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                  <CommandSeparator />
                </>
              )}
              <CommandGroup heading="Todos os Pokémon">
                {otherItems.map((p) => (
                  <CommandItem
                    key={p.name}
                    value={p.name}
                    onSelect={(v) => {
                      onChange(v);
                      setOpen(false);
                    }}
                  >
                    {formatPokemonName(p.name)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {poke && (
        <button
          type="button"
          aria-label={`Remover do slot ${slot}`}
          onClick={() => onChange(null)}
          className="absolute -top-2 -right-2 size-6 grid place-items-center rounded-full bg-background border border-border/60 hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors"
        >
          <X className="size-3" />
        </button>
      )}
    </div>
  );
}
