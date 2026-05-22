"use client";

import { Sprout, Waves, Anchor, Bird, Moon, Sun, Clock } from "lucide-react";
import {
  BUCKET_COLOR,
  BUCKET_LABEL,
  CONTEXT_LABEL,
  getSpawnInfo,
  type SpawnContext,
} from "@/lib/cobblemon/spawns";
import { cn } from "@/lib/utils";

const CONTEXT_ICON: Record<SpawnContext, React.ComponentType<{ className?: string }>> = {
  grounded: Sprout,
  surface: Waves,
  submerged: Anchor,
  air: Bird,
};

export function SpawnCard({ name }: { name: string }) {
  const info = getSpawnInfo(name);
  if (!info) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Sem dados de spawn curados para este Pokémon ainda. Adicione em
        <code className="mx-1 px-1 rounded bg-muted">data/cobblemon/spawns.json</code>.
      </div>
    );
  }

  const Icon = CONTEXT_ICON[info.context];
  const weightPct = Math.min(100, info.weight);

  return (
    <div className="rounded-lg border bg-card/60 p-4 space-y-3 pixel-border">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div
          className={cn(
            "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wider",
            BUCKET_COLOR[info.bucket],
          )}
        >
          {BUCKET_LABEL[info.bucket]}
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon className="size-3.5" />
          {CONTEXT_LABEL[info.context]}
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
          <span>Peso de spawn</span>
          <span className="font-mono">{info.weight}</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary via-accent to-primary"
            style={{ width: `${weightPct}%` }}
          />
        </div>
      </div>

      <div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
          Biomas
        </div>
        <div className="flex flex-wrap gap-1">
          {info.biomes.map((b) => (
            <span
              key={b}
              className="px-2 py-0.5 rounded-md bg-muted/60 text-[11px] font-mono"
            >
              {b}
            </span>
          ))}
        </div>
      </div>

      {info.time && info.time !== "any" && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {info.time === "day" ? (
            <Sun className="size-3.5" />
          ) : (
            <Moon className="size-3.5" />
          )}
          Aparece {info.time === "day" ? "durante o dia" : "à noite"}
        </div>
      )}

      {info.note && (
        <div className="flex items-start gap-1.5 text-xs text-muted-foreground/90 italic">
          <Clock className="size-3.5 mt-0.5 shrink-0" />
          {info.note}
        </div>
      )}
    </div>
  );
}
