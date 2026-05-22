"use client";

import * as React from "react";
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
import { useAllPokemonNames } from "@/lib/pokeapi/queries";
import {
  POKEMON_TYPES,
  TYPE_LABEL_PT,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { usePokemonDetail } from "@/lib/pokeapi/queries";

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

export default function PokedexPage() {
  const { data, isLoading } = useAllPokemonNames();
  const [query, setQuery] = React.useState("");
  const [gen, setGen] = React.useState("all");
  const [typeFilter, setTypeFilter] = React.useState<"all" | PokemonType>(
    "all",
  );
  const [page, setPage] = React.useState(0);
  const [selected, setSelected] = React.useState<string | null>(null);

  const allNames = data?.results ?? [];

  const filtered = React.useMemo(() => {
    const genRange = GENERATIONS.find((g) => g.value === gen) ?? GENERATIONS[0];
    return allNames.filter((p) => {
      if (!isInScope(p.name)) return false;
      if (gen === "variants" && !isRegionalVariant(p.name)) return false;
      const id = getIdFromUrl(p.url);
      if (id < genRange.from || id > genRange.to) return false;
      if (query && !p.name.includes(query.toLowerCase())) return false;
      return true;
    });
  }, [allNames, gen, query]);

  React.useEffect(() => {
    setPage(0);
  }, [query, gen, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="// buscar por nome (char, pika…)"
              className="pl-9"
            />
          </div>
          <Select value={gen} onValueChange={setGen}>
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
          <Select
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v as "all" | PokemonType)}
          >
            <SelectTrigger className="sm:col-span-2 md:col-span-1 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              {POKEMON_TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {TYPE_LABEL_PT[t]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {isLoading ? (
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
        <PokemonGrid
          names={pageItems.map((p) => p.name)}
          typeFilter={typeFilter}
          onSelect={setSelected}
        />
      )}

      {filtered.length > 0 && (
        <div className="flex items-center justify-between sm:justify-center gap-3">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            <ChevronLeft className="size-4" />
            Anterior
          </Button>
          <span className="font-pixel text-[11px] uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
            Página {page + 1} de {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          >
            Próxima
            <ChevronRight className="size-4" />
          </Button>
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

function PokemonGrid({
  names,
  typeFilter,
  onSelect,
}: {
  names: string[];
  typeFilter: "all" | PokemonType;
  onSelect: (name: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {names.map((n) => (
        <FilteredCard
          key={n}
          name={n}
          typeFilter={typeFilter}
          onClick={() => onSelect(n)}
        />
      ))}
      {names.length === 0 && (
        <div className="col-span-full text-center text-sm text-muted-foreground py-12">
          Nenhum Pokémon nesta página.
        </div>
      )}
    </div>
  );
}

function FilteredCard({
  name,
  typeFilter,
  onClick,
}: {
  name: string;
  typeFilter: "all" | PokemonType;
  onClick: () => void;
}) {
  const { data } = usePokemonDetail(name);

  if (typeFilter !== "all" && data) {
    const hasType = data.types.some((t) => t.type.name === typeFilter);
    if (!hasType) return null;
  }

  return <PokemonCard name={name} onClick={onClick} />;
}
