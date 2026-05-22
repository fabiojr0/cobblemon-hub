"use client";

import * as React from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { TypeBadge } from "./type-badge";
import { TYPE_COLOR } from "@/lib/types/colors";
import {
  bestSprite,
  useAbility,
  usePokemonDetail,
} from "@/lib/pokeapi/queries";
import { formatPokemonName } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function PokemonPreview({ name }: { name: string }) {
  const { data: poke } = usePokemonDetail(name);
  if (!poke) return null;

  const sprite = bestSprite(poke);
  const primary = poke.types[0]?.type.name ?? "normal";

  return (
    <div
      className="rounded-lg border bg-card/40 p-3 flex gap-3 items-start"
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, ${TYPE_COLOR[primary]} 14%, transparent), transparent 70%)`,
      }}
    >
      <div className="size-20 shrink-0 grid place-items-center rounded-md bg-background/40 border pixel-border">
        {sprite && (
          <Image
            src={sprite}
            alt={poke.name}
            width={72}
            height={72}
            className="object-contain drop-shadow"
            unoptimized
          />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-semibold text-sm leading-tight">
            {formatPokemonName(poke.name)}
          </span>
          <span className="text-[10px] font-mono text-muted-foreground">
            #{String(poke.id).padStart(3, "0")}
          </span>
        </div>
        <div className="flex flex-wrap gap-1">
          {poke.types.map((t) => (
            <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
          ))}
        </div>
        <AbilityList abilities={poke.abilities} />
      </div>
    </div>
  );
}

function AbilityList({
  abilities,
}: {
  abilities: {
    ability: { name: string; url: string };
    is_hidden: boolean;
    slot: number;
  }[];
}) {
  if (!abilities.length) return null;
  return (
    <div className="pt-1">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
        Habilidades
      </div>
      <div className="flex flex-wrap gap-1.5">
        {abilities.map((a) => (
          <AbilityChip
            key={`${a.ability.name}-${a.slot}`}
            name={a.ability.name}
            url={a.ability.url}
            hidden={a.is_hidden}
          />
        ))}
      </div>
    </div>
  );
}

function AbilityChip({
  name,
  url,
  hidden,
}: {
  name: string;
  url: string;
  hidden: boolean;
}) {
  const { data } = useAbility(url);

  const localized = React.useMemo(() => {
    if (!data) return null;
    const pt = data.names.find(
      (n) => n.language.name === "pt-br" || n.language.name === "pt",
    );
    const en = data.names.find((n) => n.language.name === "en");
    return pt?.name ?? en?.name ?? null;
  }, [data]);

  const description = React.useMemo(() => {
    if (!data) return null;
    const pt = data.flavor_text_entries.find(
      (e) => e.language.name === "pt-br" || e.language.name === "pt",
    );
    const en = data.effect_entries.find((e) => e.language.name === "en");
    return pt?.flavor_text ?? en?.short_effect ?? null;
  }, [data]);

  const label = localized ?? formatPokemonName(name);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={
            "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] cursor-help " +
            (hidden
              ? "border-amber-400/50 bg-amber-500/10 text-amber-200"
              : "border-border/60 bg-muted/40 text-foreground/85")
          }
        >
          {hidden && <Sparkles className="size-3" aria-hidden />}
          {label}
          {hidden && (
            <span className="text-[9px] uppercase tracking-wider opacity-80">
              oculta
            </span>
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">
        {description ?? "Carregando descrição…"}
      </TooltipContent>
    </Tooltip>
  );
}
