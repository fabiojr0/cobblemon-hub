"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Card } from "@/components/ui/card";
import { TypeBadge } from "@/components/versus/type-badge";
import { TYPE_COLOR } from "@/lib/types/colors";
import { bestSprite, usePokemonDetail } from "@/lib/pokeapi/queries";
import { formatPokemonName, cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { EvolveButton } from "./evolve-button";

export function PcCard({
  name,
  onRemove,
  onClick,
  onEvolve,
}: {
  name: string;
  onRemove?: () => void;
  onClick?: () => void;
  onEvolve?: (to: string) => void;
}) {
  const { data, isLoading } = usePokemonDetail(name);

  if (isLoading || !data) {
    return (
      <Card className="p-3 space-y-2">
        <Skeleton className="aspect-square w-full" />
        <Skeleton className="h-3 w-2/3" />
      </Card>
    );
  }

  const sprite = bestSprite(data);
  const primary = data.types[0]?.type.name ?? "normal";
  const accent = TYPE_COLOR[primary];

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      className="relative"
    >
      <Card
        onClick={onClick}
        className={cn(
          "relative overflow-hidden p-3 group transition-colors",
          onClick && "cursor-pointer hover:border-foreground/30",
        )}
        style={{
          background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${accent} 22%, transparent), transparent 65%)`,
        }}
      >
        <div
          aria-hidden
          className="absolute -bottom-3 -right-2 font-pixel text-[60px] leading-none text-foreground/[0.06] select-none pointer-events-none tabular-nums"
        >
          {String(data.id).padStart(3, "0")}
        </div>
        <div className="relative aspect-square grid place-items-center mb-2">
          {sprite && (
            <Image
              src={sprite}
              alt={data.name}
              fill
              sizes="(max-width: 768px) 30vw, 200px"
              className="object-contain drop-shadow-md transition-transform group-hover:scale-110 group-hover:-translate-y-0.5"
              unoptimized
            />
          )}
          <span className="absolute top-0 right-0 font-pixel text-[10px] text-muted-foreground/90 bg-background/60 backdrop-blur px-1.5 py-0.5 rounded">
            #{String(data.id).padStart(3, "0")}
          </span>
        </div>
        <div className="relative space-y-1.5">
          <div className="font-medium text-sm leading-tight truncate">
            {formatPokemonName(data.name)}
          </div>
          <div className="flex gap-1 flex-wrap">
            {data.types.map((t) => (
              <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
            ))}
          </div>
          {onEvolve && (
            <div className="pt-1" onClick={(e) => e.stopPropagation()}>
              <EvolveButton
                name={data.name}
                onEvolve={onEvolve}
                className="w-full"
              />
            </div>
          )}
        </div>
      </Card>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remover ${formatPokemonName(data.name)} do PC`}
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="absolute -top-2 -right-2 size-6 grid place-items-center rounded-full bg-background border border-border/60 hover:bg-destructive hover:text-destructive-foreground hover:border-destructive transition-colors z-10"
        >
          <X className="size-3" />
        </button>
      )}
    </motion.div>
  );
}
