"use client";

import * as React from "react";
import { Loader2, Swords } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TypePicker } from "@/components/versus/type-picker";
import { PokemonCombobox } from "@/components/versus/pokemon-combobox";
import { EffectivenessResult } from "@/components/versus/effectiveness-result";
import { TypeMatrix } from "@/components/versus/type-matrix";
import { PokemonPreview } from "@/components/versus/pokemon-preview";
import { usePokemonDetail } from "@/lib/pokeapi/queries";
import type { PokemonType } from "@/lib/types/effectiveness";

export default function VersusPage() {
  const [types, setTypes] = React.useState<PokemonType[]>([]);
  const [pokemonName, setPokemonName] = React.useState<string | null>(null);

  const { data: poke, isFetching } = usePokemonDetail(pokemonName);

  React.useEffect(() => {
    if (poke) {
      setTypes(poke.types.map((t) => t.type.name));
    }
  }, [poke]);

  return (
    <PageShell
      title="Versus"
      eyebrow="// LAB 01 · matchups defensivos"
      description="Analise rapidamente quem é forte e quem é fraco contra qualquer combinação de tipos."
    >
      <Tabs defaultValue="calc">
        <TabsList>
          <TabsTrigger value="calc">Calculadora</TabsTrigger>
          <TabsTrigger value="matrix">Matriz 18×18</TabsTrigger>
        </TabsList>

        <TabsContent value="calc" className="space-y-5 md:space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <CardTitle>Alvo defensivo</CardTitle>
                <span className="font-pixel text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  // selecione
                </span>
              </div>
              <CardDescription>
                Escolha 1 ou 2 tipos manualmente, ou busque um Pokémon para
                carregar a tipagem dele.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-5 items-start">
                <div className="space-y-2.5">
                  <div className="font-pixel text-[10px] uppercase tracking-[0.25em] text-primary">
                    Por Pokémon
                  </div>
                  <PokemonCombobox
                    value={pokemonName}
                    onSelect={(n) => setPokemonName(n)}
                  />
                  {isFetching && !poke && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Loader2 className="size-3 animate-spin" />
                      Carregando…
                    </div>
                  )}
                  {pokemonName && <PokemonPreview name={pokemonName} />}
                </div>

                <div className="hidden md:flex flex-col items-center justify-center h-full pt-6">
                  <div className="size-12 rounded-full border border-primary/40 bg-primary/10 grid place-items-center shadow-[0_0_24px_-6px_var(--primary)]">
                    <Swords className="size-5 text-primary" />
                  </div>
                  <span className="font-pixel text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-2">
                    ou
                  </span>
                </div>

                {/* Mobile divider */}
                <div className="flex md:hidden items-center gap-3">
                  <div className="h-px flex-1 bg-border/60" />
                  <span className="font-pixel text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                    ou
                  </span>
                  <div className="h-px flex-1 bg-border/60" />
                </div>

                <div className="space-y-2.5">
                  <div className="font-pixel text-[10px] uppercase tracking-[0.25em] text-accent">
                    Por tipo
                  </div>
                  <TypePicker
                    value={types}
                    onChange={(next) => {
                      setTypes(next);
                      setPokemonName(null);
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <section>
            <header className="flex items-end justify-between mb-3">
              <div>
                <div className="font-pixel text-[10px] uppercase tracking-[0.3em] text-primary mb-1">
                  // resultado
                </div>
                <h2 className="font-display text-xl md:text-2xl font-semibold tracking-tight">
                  Eficácia defensiva
                </h2>
              </div>
              <div className="text-[11px] text-muted-foreground hidden sm:block">
                Como cada tipo atacante afeta este alvo
              </div>
            </header>
            <EffectivenessResult defenderTypes={types} />
          </section>
        </TabsContent>

        <TabsContent value="matrix">
          <Card>
            <CardHeader>
              <CardTitle>Matriz de tipos</CardTitle>
              <CardDescription>
                Passe o mouse para destacar linha (atacante) e coluna (defensor).
                ½ = 0,5×, ¼ = 0,25×. Em mobile, arraste para o lado.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TypeMatrix />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}
