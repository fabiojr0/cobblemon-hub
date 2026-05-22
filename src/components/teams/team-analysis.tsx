"use client";

import * as React from "react";
import { ShieldCheck, ShieldAlert, AlertTriangle, Sparkles } from "lucide-react";
import {
  POKEMON_TYPES,
  defensiveMultipliers,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { TypeBadge } from "@/components/versus/type-badge";
import { usePokemonDetail } from "@/lib/pokeapi/queries";
import { cn } from "@/lib/utils";

const SLOT_INDICES = [0, 1, 2, 3, 4, 5] as const;

export function TeamAnalysis({ slots }: { slots: (string | null)[] }) {
  // Sempre chama exatamente 6 hooks — fixos pela ordem dos slots.
  const padded: (string | null)[] = [
    slots[0] ?? null,
    slots[1] ?? null,
    slots[2] ?? null,
    slots[3] ?? null,
    slots[4] ?? null,
    slots[5] ?? null,
  ];
  const queries = SLOT_INDICES.map((i) => usePokemonDetail(padded[i]));

  const filled = queries.filter((q) => q.data);
  const memberCount = filled.length;
  const partyTypes: PokemonType[][] = filled.map(
    (q) => q.data!.types.map((t) => t.type.name),
  );

  const summary = React.useMemo(
    () => analyse(partyTypes),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(partyTypes)],
  );

  if (memberCount === 0) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
        Adicione Pokémon ao time para ver a análise de cobertura.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card
          icon={ShieldAlert}
          title="Vulnerabilidades coletivas"
          accent="text-rose-300"
          subtitle="Tipos atacantes que penetram em 2+ membros do time"
        >
          {summary.collectiveWeaknesses.length === 0 ? (
            <Empty>Nenhuma fraqueza compartilhada.</Empty>
          ) : (
            <div className="space-y-1.5">
              {summary.collectiveWeaknesses.map((w) => (
                <Row key={w.type}>
                  <TypeBadge type={w.type} size="sm" />
                  <span className="text-xs text-rose-200/90 ml-auto">
                    {w.count}/{memberCount} sofrem
                  </span>
                </Row>
              ))}
            </div>
          )}
        </Card>

        <Card
          icon={ShieldCheck}
          title="Boas resistências"
          accent="text-emerald-300"
          subtitle="Tipos atacantes que todo o time resiste ou imuniza"
        >
          {summary.collectiveResists.length === 0 ? (
            <Empty>Nenhuma resistência compartilhada.</Empty>
          ) : (
            <div className="space-y-1.5">
              {summary.collectiveResists.map((r) => (
                <Row key={r.type}>
                  <TypeBadge type={r.type} size="sm" />
                  <span className="text-xs text-emerald-200/90 ml-auto">
                    {r.count}/{memberCount} resistem
                  </span>
                </Row>
              ))}
            </div>
          )}
        </Card>
      </div>

      {summary.warnings.length > 0 && (
        <div className="rounded-lg border border-amber-400/40 bg-amber-500/10 p-3 space-y-2">
          <div className="flex items-center gap-2 text-amber-200 text-xs uppercase tracking-wider font-semibold">
            <AlertTriangle className="size-4" /> Avisos
          </div>
          <ul className="text-xs text-amber-100/90 space-y-1">
            {summary.warnings.map((w, i) => (
              <li key={i} className="flex gap-2">
                <span className="opacity-80">•</span>
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary.uncoveredOffense.length > 0 && (
        <div className="rounded-lg border border-sky-400/30 bg-sky-500/5 p-3 space-y-2">
          <div className="flex items-center gap-2 text-sky-300 text-xs uppercase tracking-wider font-semibold">
            <Sparkles className="size-4" /> Cobertura ofensiva sugerida
          </div>
          <div className="text-xs text-muted-foreground">
            Considere ter STAB contra:{" "}
            <span className="inline-flex flex-wrap gap-1 align-middle">
              {summary.uncoveredOffense.map((t) => (
                <TypeBadge key={t} type={t} size="sm" />
              ))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Card({
  icon: Icon,
  title,
  subtitle,
  accent,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card/40 overflow-hidden">
      <header className="flex items-center gap-2 px-3 py-2 border-b bg-card/60">
        <Icon className={cn("size-4", accent)} />
        <h3 className={cn("text-xs font-semibold uppercase tracking-wider", accent)}>
          {title}
        </h3>
      </header>
      <p className="px-3 pt-2 text-[10px] text-muted-foreground">{subtitle}</p>
      <div className="p-3">{children}</div>
    </div>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex items-center gap-2">{children}</div>;
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-xs text-muted-foreground italic">{children}</div>;
}

interface AnalysisSummary {
  collectiveWeaknesses: { type: PokemonType; count: number }[];
  collectiveResists: { type: PokemonType; count: number }[];
  warnings: string[];
  uncoveredOffense: PokemonType[];
}

function analyse(partyTypes: PokemonType[][]): AnalysisSummary {
  const memberCount = partyTypes.length;
  const weakCount: Record<string, number> = {};
  const resistCount: Record<string, number> = {};

  for (const types of partyTypes) {
    const mults = defensiveMultipliers(types);
    for (const att of POKEMON_TYPES) {
      const m = mults[att];
      if (m >= 2) weakCount[att] = (weakCount[att] ?? 0) + 1;
      if (m < 1) resistCount[att] = (resistCount[att] ?? 0) + 1;
    }
  }

  const collectiveWeaknesses = POKEMON_TYPES.filter(
    (t) => (weakCount[t] ?? 0) >= 2,
  )
    .map((t) => ({ type: t, count: weakCount[t]! }))
    .sort((a, b) => b.count - a.count);

  const collectiveResists =
    memberCount === 0
      ? []
      : POKEMON_TYPES.filter((t) => (resistCount[t] ?? 0) === memberCount)
          .map((t) => ({ type: t, count: resistCount[t]! }))
          .sort((a, b) => b.count - a.count);

  const warnings: string[] = [];
  for (const w of collectiveWeaknesses.slice(0, 3)) {
    warnings.push(
      `${w.count} dos ${memberCount} Pokémon sofrem 2× ou mais de ${labelOf(w.type)}.`,
    );
  }
  if (memberCount < 6) {
    warnings.push(`Time incompleto: ${memberCount}/6 slots preenchidos.`);
  }

  // Cobertura ofensiva: prioriza tipos que SAEM como STAB do time, mas só sugere quando NENHUM membro tem aquele tipo.
  const ownTypes = new Set<PokemonType>(partyTypes.flat());
  const uncoveredOffense: PokemonType[] = [];
  for (const t of POKEMON_TYPES) {
    if (!ownTypes.has(t)) uncoveredOffense.push(t);
  }
  return {
    collectiveWeaknesses,
    collectiveResists,
    warnings,
    uncoveredOffense: uncoveredOffense.slice(0, 6),
  };
}

function labelOf(t: PokemonType): string {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
