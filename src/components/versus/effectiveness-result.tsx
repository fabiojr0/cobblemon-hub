"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Shield, Swords } from "lucide-react";
import {
  BUCKET_META,
  POKEMON_TYPES,
  bucketOf,
  defensiveMultipliers,
  type Bucket,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { TypeBadge } from "./type-badge";
import { cn } from "@/lib/utils";

const RESIST_BUCKETS: Bucket[] = ["0x", "0.25x", "0.5x"];
const WEAK_BUCKETS: Bucket[] = ["4x", "2x"];

export function EffectivenessResult({
  defenderTypes,
}: {
  defenderTypes: PokemonType[];
}) {
  const mults = React.useMemo(
    () =>
      defenderTypes.length
        ? defensiveMultipliers(defenderTypes)
        : ({} as Record<PokemonType, number>),
    [defenderTypes],
  );

  if (!defenderTypes.length) {
    return (
      <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
        Selecione 1 ou 2 tipos (ou busque um Pokémon) para ver a análise
        defensiva.
      </div>
    );
  }

  const grouped: Record<Bucket, PokemonType[]> = {
    "0x": [],
    "0.25x": [],
    "0.5x": [],
    "1x": [],
    "2x": [],
    "4x": [],
  };
  for (const t of POKEMON_TYPES) {
    grouped[bucketOf(mults[t])].push(t);
  }

  const resistCount =
    grouped["0x"].length + grouped["0.25x"].length + grouped["0.5x"].length;
  const weakCount = grouped["2x"].length + grouped["4x"].length;

  return (
    <motion.div
      key={defenderTypes.join("-")}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-4"
    >
      <Column
        title="Resistências"
        subtitle="Tipos que causam pouco ou nenhum dano"
        icon={Shield}
        accent="text-emerald-300"
        count={resistCount}
        buckets={RESIST_BUCKETS}
        grouped={grouped}
      />
      <Column
        title="Fraquezas"
        subtitle="Tipos que causam dano amplificado"
        icon={Swords}
        accent="text-rose-300"
        count={weakCount}
        buckets={WEAK_BUCKETS}
        grouped={grouped}
      />
    </motion.div>
  );
}

function Column({
  title,
  subtitle,
  icon: Icon,
  accent,
  count,
  buckets,
  grouped,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
  count: number;
  buckets: Bucket[];
  grouped: Record<Bucket, PokemonType[]>;
}) {
  return (
    <div className="rounded-lg border bg-card/40 backdrop-blur-sm overflow-hidden">
      <header className="flex items-center justify-between px-4 py-2.5 border-b bg-card/60">
        <div className="flex items-center gap-2">
          <Icon className={cn("size-4", accent)} />
          <h3 className={cn("text-sm font-semibold uppercase tracking-wider", accent)}>
            {title}
          </h3>
        </div>
        <span className="text-xs text-muted-foreground tabular-nums">
          {count} {count === 1 ? "tipo" : "tipos"}
        </span>
      </header>
      <p className="px-4 pt-2 text-[11px] text-muted-foreground">{subtitle}</p>
      <div className="p-3 space-y-2">
        {buckets.map((bucket) => {
          const meta = BUCKET_META[bucket];
          const types = grouped[bucket];
          if (types.length === 0) return null;
          return (
            <div
              key={bucket}
              className={cn("rounded-md border p-2.5", meta.tone)}
            >
              <div className="flex items-baseline justify-between mb-1.5">
                <div className="text-[11px] uppercase tracking-wider font-semibold">
                  {meta.label}
                </div>
                <div className="text-[10px] opacity-80 tabular-nums">
                  {bucket} · {types.length}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {types.map((t) => (
                  <TypeBadge key={t} type={t} size="sm" />
                ))}
              </div>
            </div>
          );
        })}
        {buckets.every((b) => grouped[b].length === 0) && (
          <div className="text-[11px] text-muted-foreground italic px-1 py-3 text-center">
            Nenhum tipo nesta categoria.
          </div>
        )}
      </div>
    </div>
  );
}
