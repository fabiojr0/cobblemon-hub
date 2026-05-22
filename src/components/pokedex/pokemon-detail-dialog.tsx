"use client";

import * as React from "react";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TypeBadge } from "@/components/versus/type-badge";
import { StatsBars } from "./stats-bars";
import { SpawnCard } from "./spawn-card";
import { EvolutionTree } from "./evolution-tree";
import { usePokemonDetail, useSpecies, bestSprite } from "@/lib/pokeapi/queries";
import { formatPokemonName } from "@/lib/utils";

export function PokemonDetailDialog({
  name,
  onOpenChange,
  onSelectPokemon,
}: {
  name: string | null;
  onOpenChange: (open: boolean) => void;
  onSelectPokemon?: (name: string) => void;
}) {
  const open = Boolean(name);
  const { data: poke, isLoading } = usePokemonDetail(name);
  const { data: species } = useSpecies(poke?.species.url ?? null);

  const flavor = React.useMemo(() => {
    if (!species) return null;
    const pt = species.flavor_text_entries.find(
      (f) => f.language.name === "pt-br" || f.language.name === "pt",
    );
    const en = species.flavor_text_entries.find(
      (f) => f.language.name === "en",
    );
    const e = pt ?? en;
    return e?.flavor_text.replace(/[\n\f]/g, " ") ?? null;
  }, [species]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90svh] overflow-y-auto scrollbar-thin">
        {isLoading || !poke ? (
          <div className="grid place-items-center py-12">
            <Loader2 className="size-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-start gap-4">
                <div className="size-24 shrink-0 grid place-items-center rounded-lg bg-muted/40 border pixel-border">
                  {bestSprite(poke) && (
                    <Image
                      src={bestSprite(poke) as string}
                      alt={poke.name}
                      width={88}
                      height={88}
                      className="object-contain drop-shadow"
                      unoptimized
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <DialogTitle className="text-2xl">
                      {formatPokemonName(poke.name)}
                    </DialogTitle>
                    <span className="text-sm font-mono text-muted-foreground">
                      #{String(poke.id).padStart(3, "0")}
                    </span>
                  </div>
                  <div className="flex gap-1 mt-2">
                    {poke.types.map((t) => (
                      <TypeBadge key={t.type.name} type={t.type.name} />
                    ))}
                  </div>
                  {species && (
                    <div className="mt-2 text-xs text-muted-foreground">
                      {species.generation.name
                        .replace("generation-", "Geração ")
                        .toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
              {flavor && (
                <DialogDescription className="pt-3 text-sm italic">
                  &ldquo;{flavor}&rdquo;
                </DialogDescription>
              )}
            </DialogHeader>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <section className="space-y-2">
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  Stats base
                </h3>
                <StatsBars stats={poke.stats} />
              </section>

              <section className="space-y-2">
                <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                  Spawn no Cobblemon
                </h3>
                <SpawnCard name={poke.name} />
              </section>
            </div>

            <section className="space-y-2 mt-2">
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Linha evolutiva
              </h3>
              <EvolutionTree
                speciesName={poke.name}
                speciesUrl={poke.species.url}
                onSelect={onSelectPokemon}
              />
            </section>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
