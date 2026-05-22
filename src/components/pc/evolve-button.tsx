"use client";

import * as React from "react";
import Image from "next/image";
import { ArrowUpCircle, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useAllPokemonNames,
  useEvolutionChain,
  usePokemonDetail,
  useSpecies,
} from "@/lib/pokeapi/queries";
import { findEvolutions, type EvolutionOption } from "@/lib/pokeapi/chain";
import { formatPokemonName, cn } from "@/lib/utils";

export function EvolveButton({
  name,
  onEvolve,
  className,
}: {
  name: string;
  onEvolve: (to: string) => void;
  className?: string;
}) {
  const { data: poke } = usePokemonDetail(name);
  const { data: species } = useSpecies(poke?.species.url ?? null);
  const { data: chain, isLoading } = useEvolutionChain(
    species?.evolution_chain.url ?? null,
  );
  const { data: allNames } = useAllPokemonNames();
  const [open, setOpen] = React.useState(false);

  const nameToId = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const r of allNames?.results ?? []) {
      const id = Number(r.url.split("/").filter(Boolean).pop());
      if (id) m.set(r.name, id);
    }
    return m;
  }, [allNames]);

  const options: EvolutionOption[] = React.useMemo(() => {
    if (!chain) return [];
    return findEvolutions(name, chain.chain, nameToId);
  }, [chain, name, nameToId]);

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-md border bg-card/40 px-2 py-1 text-[10px] text-muted-foreground",
          className,
        )}
        aria-label="Carregando evoluções"
      >
        <Loader2 className="size-3 animate-spin" />
      </button>
    );
  }

  if (options.length === 0) {
    return (
      <button
        type="button"
        disabled
        title="Não evolui mais"
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-md border bg-card/20 px-2 py-1 text-[10px] text-muted-foreground/60 cursor-not-allowed",
          className,
        )}
      >
        <ArrowUpCircle className="size-3" /> Final
      </button>
    );
  }

  // Evolução única → clique direto evolui
  if (options.length === 1) {
    const opt = options[0];
    return (
      <button
        type="button"
        onClick={() => {
          onEvolve(opt.to);
          toast.success(
            `${formatPokemonName(name)} → ${formatPokemonName(opt.to)}`,
            { description: opt.label },
          );
        }}
        title={`Evoluir para ${formatPokemonName(opt.to)} (${opt.label})`}
        className={cn(
          "inline-flex items-center justify-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary hover:bg-primary/20 transition-colors",
          className,
        )}
      >
        <ArrowUpCircle className="size-3" />
        Evoluir
      </button>
    );
  }

  // Múltiplas evoluções → popover com escolhas
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex items-center justify-center gap-1 rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary hover:bg-primary/20 transition-colors",
            className,
          )}
        >
          <ArrowUpCircle className="size-3" />
          Evoluir
          <ChevronDown className="size-3 opacity-70" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1.5 px-1">
          Escolha a evolução
        </div>
        <ul className="space-y-1">
          {options.map((opt) => (
            <EvolutionRow
              key={opt.to}
              option={opt}
              onPick={() => {
                onEvolve(opt.to);
                toast.success(
                  `${formatPokemonName(name)} → ${formatPokemonName(opt.to)}`,
                  { description: opt.label },
                );
                setOpen(false);
              }}
            />
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

function EvolutionRow({
  option,
  onPick,
}: {
  option: EvolutionOption;
  onPick: () => void;
}) {
  const { data } = usePokemonDetail(option.to);
  const sprite = data
    ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${data.id}.png`
    : null;
  return (
    <li>
      <button
        type="button"
        onClick={onPick}
        className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-primary/10 text-left transition-colors"
      >
        <div className="size-10 grid place-items-center rounded-md bg-muted/40 border shrink-0">
          {sprite ? (
            <Image
              src={sprite}
              alt={option.to}
              width={32}
              height={32}
              className="pixelated"
              unoptimized
            />
          ) : (
            <Loader2 className="size-3 animate-spin opacity-50" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-medium truncate">
            {formatPokemonName(option.to)}
          </div>
          <div className="text-[10px] text-muted-foreground truncate">
            {option.label}
          </div>
        </div>
      </button>
    </li>
  );
}
