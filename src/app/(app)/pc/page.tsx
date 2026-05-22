"use client";

import * as React from "react";
import { Search, Trash2, Database, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PcCard } from "@/components/pc/pc-card";
import { AddPokemonPopover } from "@/components/pc/add-pokemon-popover";
import { PokemonDetailDialog } from "@/components/pokedex/pokemon-detail-dialog";
import { usePc } from "@/lib/pc/use-pc";
import { formatPokemonName } from "@/lib/utils";

const STARTERS = [
  "bulbasaur",
  "charmander",
  "squirtle",
  "pikachu",
  "eevee",
  "chikorita",
  "cyndaquil",
  "totodile",
];

export default function PcPage() {
  const { names, add, addMany, remove, replace, clear } = usePc();
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<string | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return names;
    return names.filter(
      (n) =>
        n.toLowerCase().includes(q) ||
        formatPokemonName(n).toLowerCase().includes(q),
    );
  }, [names, query]);

  const excludeSet = React.useMemo(() => new Set(names), [names]);

  return (
    <PageShell
      title="PC"
      eyebrow="// LAB 03 · caixa de captura"
      description="Armazene todos os Pokémon que você capturou no Cobblemon e evolua direto no card."
      badge={
        <Badge variant="pixel">
          <Database className="size-3" />
          {names.length} armazenados
        </Badge>
      }
      actions={
        <div className="flex gap-2">
          {names.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (confirm("Esvaziar todo o PC?")) {
                  clear();
                  toast.success("PC esvaziado");
                }
              }}
            >
              <Trash2 className="size-4" /> Esvaziar
            </Button>
          )}
          <AddPokemonPopover
            excludeNames={excludeSet}
            onSelect={(n) => {
              add(n);
              toast.success(`${formatPokemonName(n)} adicionado ao PC`);
            }}
          />
        </div>
      }
    >
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="// filtrar dentro do PC…"
              className="pl-9"
            />
          </div>
        </CardContent>
      </Card>

      {names.length === 0 ? (
        <div className="relative overflow-hidden rounded-xl border border-dashed border-border/70 bg-card/30 backdrop-blur p-8 md:p-14 text-center space-y-5">
          <div
            aria-hidden
            className="absolute inset-0 surface-grid opacity-30 pointer-events-none"
          />
          <div className="relative z-10 inline-flex items-center justify-center size-16 rounded-2xl border border-primary/40 bg-primary/10 mx-auto shadow-[0_0_32px_-8px_var(--primary)]">
            <Database className="size-7 text-primary" />
          </div>
          <div className="relative z-10 space-y-2">
            <h3 className="font-display text-xl md:text-2xl font-semibold tracking-tight">
              PC vazio
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Adicione os Pokémon que você capturou no Cobblemon para reutilizar
              no editor de times.
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-2 justify-center">
            <AddPokemonPopover
              excludeNames={excludeSet}
              onSelect={(n) => {
                add(n);
                toast.success(`${formatPokemonName(n)} adicionado ao PC`);
              }}
              label="Adicionar o primeiro"
            />
            <Button
              variant="outline"
              onClick={() => {
                addMany(STARTERS);
                toast.success(`${STARTERS.length} starters adicionados`);
              }}
            >
              <Sparkles className="size-4" /> Popular com starters
            </Button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/60 bg-card/30 p-8 text-center text-sm text-muted-foreground">
          Nenhum Pokémon do PC bate com &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 pt-1">
          {filtered.map((n) => (
            <PcCard
              key={n}
              name={n}
              onClick={() => setSelected(n)}
              onRemove={() => {
                remove(n);
                toast.success(`${formatPokemonName(n)} removido do PC`);
              }}
              onEvolve={(to) => replace(n, to)}
            />
          ))}
        </div>
      )}

      <PokemonDetailDialog
        name={selected}
        onOpenChange={(open) => !open && setSelected(null)}
        onSelectPokemon={(n) => setSelected(n)}
      />
    </PageShell>
  );
}
