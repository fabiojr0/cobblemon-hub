"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PokemonCard } from "@/components/pokedex/pokemon-card";
import { PokemonDetailDialog } from "@/components/pokedex/pokemon-detail-dialog";
import { TypeCombobox } from "@/components/filters/type-combobox";
import { useAllPokemonNames, useType } from "@/lib/pokeapi/queries";
import {
  POKEMON_TYPES,
  type PokemonType,
} from "@/lib/types/effectiveness";

const REGION_SUFFIXES = ["alola", "galar", "hisui", "paldea"] as const;

const GENERATIONS = [
  { value: "all", label: "Todas as gerações", from: 1, to: 100000 },
  { value: "1", label: "Geração I (Kanto)", from: 1, to: 151 },
  { value: "2", label: "Geração II (Johto)", from: 152, to: 251 },
  { value: "3", label: "Geração III (Hoenn)", from: 252, to: 386 },
  { value: "4", label: "Geração IV (Sinnoh)", from: 387, to: 493 },
  { value: "5", label: "Geração V (Unova)", from: 494, to: 649 },
  { value: "6", label: "Geração VI (Kalos)", from: 650, to: 721 },
  { value: "7", label: "Geração VII (Alola)", from: 722, to: 809 },
  { value: "8", label: "Geração VIII (Galar)", from: 810, to: 905 },
  { value: "9", label: "Geração IX (Paldea)", from: 906, to: 1025 },
  { value: "variants", label: "Variantes regionais", from: 10000, to: 100000 },
];

const PAGE_SIZE = 24;

function getIdFromUrl(url: string): number {
  const segments = url.split("/").filter(Boolean);
  return Number(segments[segments.length - 1]);
}

function isInScope(name: string): boolean {
  if (name.endsWith("-mega") || name.includes("-mega-")) return false;
  if (name.endsWith("-gmax")) return false;
  if (name.endsWith("-totem")) return false;
  if (name.includes("-totem-")) return false;
  if (name.endsWith("-starter")) return false;
  if (name.endsWith("-cap")) return false;
  if (name.includes("-cosplay")) return false;
  if (name.includes("-rock-star")) return false;
  if (name.includes("-belle")) return false;
  if (name.includes("-pop-star")) return false;
  if (name.includes("-phd")) return false;
  if (name.includes("-libre")) return false;
  if (name.includes("-original-cap")) return false;
  if (name.includes("-hoenn-cap")) return false;
  if (name.includes("-sinnoh-cap")) return false;
  if (name.includes("-unova-cap")) return false;
  if (name.includes("-kalos-cap")) return false;
  if (name.includes("-alola-cap")) return false;
  if (name.includes("-partner-cap")) return false;
  if (name.includes("-world-cap")) return false;
  return true;
}

function isRegionalVariant(name: string): boolean {
  return REGION_SUFFIXES.some(
    (s) => name.endsWith(`-${s}`) || name.includes(`-${s}-`),
  );
}

function isPokemonType(v: string | null): v is PokemonType {
  return v != null && (POKEMON_TYPES as readonly string[]).includes(v);
}

export default function PokedexPage() {
  return (
    <Suspense fallback={null}>
      <PokedexPageInner />
    </Suspense>
  );
}

function PokedexPageInner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { data, isLoading } = useAllPokemonNames();

  const queryParam = searchParams.get("q") ?? "";
  const genParam = searchParams.get("gen") ?? "all";
  const typeParam = searchParams.get("type");
  const typeFilter: "all" | PokemonType = isPokemonType(typeParam)
    ? typeParam
    : "all";
  const pageParam = Number(searchParams.get("page") ?? "0");
  const page = Number.isFinite(pageParam) && pageParam >= 0 ? pageParam : 0;
  const selected = searchParams.get("p");

  const setParam = React.useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") params.delete(k);
        else params.set(k, v);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const { data: typeData, isFetching: typeFetching } = useType(
    typeFilter !== "all" ? typeFilter : null,
  );

  const filtered = React.useMemo(() => {
    const allNames = data?.results ?? [];
    const genRange =
      GENERATIONS.find((g) => g.value === genParam) ?? GENERATIONS[0];
    const typeSet =
      typeFilter !== "all" && typeData
        ? new Set(typeData.pokemon.map((p) => p.pokemon.name))
        : null;
    const q = queryParam.toLowerCase();
    return allNames.filter((p) => {
      if (!isInScope(p.name)) return false;
      if (genParam === "variants" && !isRegionalVariant(p.name)) return false;
      const id = getIdFromUrl(p.url);
      if (id < genRange.from || id > genRange.to) return false;
      if (q && !p.name.includes(q)) return false;
      if (typeSet && !typeSet.has(p.name)) return false;
      return true;
    });
  }, [data, genParam, queryParam, typeFilter, typeData]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageItems = filtered.slice(
    safePage * PAGE_SIZE,
    (safePage + 1) * PAGE_SIZE,
  );

  return (
    <PageShell
      title="Pokédex Cobblemon"
      eyebrow="// LAB 02 · catálogo curado"
      description="Procure por nome, geração ou tipo. Clique em qualquer Pokémon para abrir stats, evolução e regras de spawn no mod."
      badge={
        <Badge variant="pixel">
          <span className="size-1 rounded-full bg-primary" />
          {filtered.length} resultados
        </Badge>
      }
    >
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-[1fr_auto] md:grid-cols-[1fr_220px_180px] gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
            <Input
              value={queryParam}
              onChange={(e) =>
                setParam({ q: e.target.value || null, page: null })
              }
              placeholder="// buscar por nome (char, pika…)"
              className="pl-9"
            />
          </div>
          <Select
            value={genParam}
            onValueChange={(v) =>
              setParam({ gen: v === "all" ? null : v, page: null })
            }
          >
            <SelectTrigger className="sm:col-span-2 md:col-span-1 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {GENERATIONS.map((g) => (
                <SelectItem key={g.value} value={g.value}>
                  {g.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <TypeCombobox
            value={typeFilter}
            onChange={(v) =>
              setParam({ type: v === "all" ? null : v, page: null })
            }
            className="sm:col-span-2 md:col-span-1"
          />
        </CardContent>
      </Card>

      {isLoading || (typeFilter !== "all" && typeFetching && !typeData) ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Array.from({ length: 12 }).map((_, i) => (
            <Card key={i} className="p-3 space-y-2">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {pageItems.map((p) => (
            <PokemonCard
              key={p.name}
              name={p.name}
              onClick={() => setParam({ p: p.name })}
            />
          ))}
          {pageItems.length === 0 && (
            <div className="col-span-full text-center text-sm text-muted-foreground py-12">
              Nenhum Pokémon nesta página.
            </div>
          )}
        </div>
      )}

      {filtered.length > 0 && (
        <div className="flex items-center justify-between sm:justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage === 0}
            onClick={() =>
              setParam({
                page:
                  safePage - 1 <= 0 ? null : String(Math.max(0, safePage - 1)),
              })
            }
          >
            <ChevronLeft className="size-4" />
            Anterior
          </Button>
          <span className="font-pixel text-[11px] uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
            Página {safePage + 1} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages - 1}
            onClick={() =>
              setParam({
                page: String(Math.min(totalPages - 1, safePage + 1)),
              })
            }
          >
            Próxima
            <ChevronRight className="size-4" />
          </Button>
        </div>
      )}

      <PokemonDetailDialog
        name={selected}
        onOpenChange={(open) => {
          if (!open) setParam({ p: null });
        }}
        onSelectPokemon={(n) => setParam({ p: n })}
      />
    </PageShell>
  );
}
