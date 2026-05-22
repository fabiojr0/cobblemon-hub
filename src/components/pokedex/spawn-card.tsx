"use client";

import * as React from "react";
import {
  Sprout,
  Waves,
  Anchor,
  Bird,
  Moon,
  Sun,
  Sunset,
  CloudRain,
  CloudSun,
  Fish,
  Sailboat,
  Zap,
  ListChecks,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BUCKET_COLOR,
  BUCKET_LABEL,
  CONTEXT_LABEL,
  TIME_LABEL,
  getSpawnEntries,
  type SpawnContext,
  type SpawnEntry,
  type SpawnTime,
} from "@/lib/cobblemon/spawns";
import { cn } from "@/lib/utils";

const CONTEXT_ICON: Record<
  SpawnContext,
  React.ComponentType<{ className?: string }>
> = {
  grounded: Sprout,
  surface: Waves,
  submerged: Anchor,
  air: Bird,
  fishing: Fish,
  seafloor: Sailboat,
};

const TIME_ICON: Record<
  Exclude<SpawnTime, "any">,
  React.ComponentType<{ className?: string }>
> = {
  day: Sun,
  night: Moon,
  dusk: Sunset,
};

function entryShortLabel(info: SpawnEntry, idx: number): string {
  const parts: string[] = [`Entrada ${info.entry || idx + 1}`];
  if (info.bucket) parts.push(BUCKET_LABEL[info.bucket]);
  if (info.context) parts.push(CONTEXT_LABEL[info.context]);
  if (info.biomes.length) {
    const head = info.biomes.slice(0, 2).join(", ");
    parts.push(info.biomes.length > 2 ? `${head}…` : head);
  }
  return parts.join(" · ");
}

export function SpawnCard({ name }: { name: string }) {
  const entries = getSpawnEntries(name);
  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const [prevName, setPrevName] = React.useState(name);
  if (prevName !== name) {
    setPrevName(name);
    setSelectedIdx(0);
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
        Sem dados de spawn para este Pokémon no Cobblemon.
      </div>
    );
  }

  const safeIdx = Math.min(selectedIdx, entries.length - 1);
  const info = entries[safeIdx];
  const Icon = info.context ? CONTEXT_ICON[info.context] : null;
  const TimeIcon = info.time !== "any" ? TIME_ICON[info.time] : null;
  const maxWeight = entries.reduce((m, e) => Math.max(m, e.weight), 0);
  const weightPct =
    maxWeight > 0 ? Math.max(4, Math.round((info.weight / maxWeight) * 100)) : 0;

  return (
    <div className="space-y-2.5">
      {entries.length > 1 && (
        <Select
          value={String(safeIdx)}
          onValueChange={(v) => setSelectedIdx(Number(v))}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {entries.map((e, i) => (
              <SelectItem key={i} value={String(i)}>
                {entryShortLabel(e, i)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      <div className="rounded-lg border bg-card/60 p-3.5 space-y-2.5 pixel-border">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            {entries.length > 1 && (
              <span className="inline-flex items-center justify-center min-w-5 h-5 rounded-md border border-border/60 bg-muted/40 px-1 font-pixel text-[10px] uppercase tracking-wider text-muted-foreground">
                {info.entry || safeIdx + 1}/{entries.length}
              </span>
            )}
            {info.bucket && (
              <div
                className={cn(
                  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wider",
                  BUCKET_COLOR[info.bucket],
                )}
              >
                {BUCKET_LABEL[info.bucket]}
              </div>
            )}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            {info.context && Icon && (
              <span className="inline-flex items-center gap-1">
                <Icon className="size-3.5" />
                {CONTEXT_LABEL[info.context]}
              </span>
            )}
            {(info.levelMin > 0 || info.levelMax > 0) && (
              <span className="font-mono">
                Lv {info.levelMin}
                {info.levelMax !== info.levelMin && `–${info.levelMax}`}
              </span>
            )}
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

        {info.biomes.length > 0 && (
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
        )}

        {info.excludedBiomes.length > 0 && (
          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1.5">
              Biomas excluídos
            </div>
            <div className="flex flex-wrap gap-1">
              {info.excludedBiomes.map((b) => (
                <span
                  key={b}
                  className="px-2 py-0.5 rounded-md bg-destructive/10 text-destructive/90 text-[11px] font-mono border border-destructive/20"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {info.time !== "any" && TimeIcon && (
            <span className="inline-flex items-center gap-1">
              <TimeIcon className="size-3.5" />
              {TIME_LABEL[info.time]}
            </span>
          )}
          {info.weather === "rain" && (
            <span className="inline-flex items-center gap-1">
              <CloudRain className="size-3.5" />
              Chuva
            </span>
          )}
          {info.weather === "clear" && (
            <span className="inline-flex items-center gap-1">
              <CloudSun className="size-3.5" />
              Tempo limpo
            </span>
          )}
          {info.presets.length > 0 &&
            info.presets.some((p) => p && p !== "Natural") && (
              <span className="inline-flex items-center gap-1 italic">
                {info.presets.filter((p) => p && p !== "Natural").join(" · ")}
              </span>
            )}
        </div>

        {info.multipliers && (
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground/90">
            <Zap className="size-3.5 mt-0.5 shrink-0 text-warning" />
            <span className="font-mono break-all">{info.multipliers}</span>
          </div>
        )}

        {info.conditions && (
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground/90">
            <ListChecks className="size-3.5 mt-0.5 shrink-0" />
            <span className="font-mono break-all">{info.conditions}</span>
          </div>
        )}
      </div>
    </div>
  );
}
