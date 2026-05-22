"use client";

import * as React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { TypeBadge } from "@/components/versus/type-badge";
import { TYPE_COLOR } from "@/lib/types/colors";
import { usePokemonDetail } from "@/lib/pokeapi/queries";
import { bestSprite } from "@/lib/pokeapi/queries";
import { formatPokemonName } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export function PokemonCard({
  name,
  onClick,
}: {
  name: string;
  onClick?: () => void;
}) {
  const { data, isLoading } = usePokemonDetail(name);

  if (isLoading) {
    return (
      <Card className="p-3 space-y-2">
        <Skeleton className="aspect-square w-full" />
        <Skeleton className="h-3 w-2/3" />
        <Skeleton className="h-3 w-1/2" />
      </Card>
    );
  }

  if (!data) return null;
  const sprite = bestSprite(data);
  const primary = data.types[0]?.type.name ?? "normal";
  const accent =
    TYPE_COLOR[primary as keyof typeof TYPE_COLOR] ?? TYPE_COLOR.normal;

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
    >
      <Card
        onClick={onClick}
        className="relative cursor-pointer overflow-hidden p-3 group hover:border-foreground/30 transition-colors"
        style={{
          background: `radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, ${accent} 28%, transparent), transparent 60%)`,
        }}
      >
        <div
          aria-hidden
          className="absolute -bottom-3 -right-2 font-pixel text-[68px] leading-none text-foreground/[0.06] select-none pointer-events-none tabular-nums"
        >
          {String(data.id).padStart(3, "0")}
        </div>
        <div className="relative aspect-square grid place-items-center mb-2">
          {sprite ? (
            <Image
              src={sprite}
              alt={data.name}
              fill
              sizes="(max-width: 768px) 30vw, 200px"
              className="object-contain drop-shadow-md transition-transform group-hover:scale-110 group-hover:-translate-y-0.5"
              unoptimized
            />
          ) : null}
          <span className="absolute top-0 right-0 font-pixel text-[10px] text-muted-foreground/90 bg-background/60 backdrop-blur px-1.5 py-0.5 rounded">
            #{String(data.id).padStart(3, "0")}
          </span>
        </div>
        <div className="relative space-y-1">
          <div className="font-medium text-sm leading-tight truncate">
            {formatPokemonName(data.name)}
          </div>
          <div className="flex gap-1 flex-wrap">
            {data.types.map((t) => (
              <TypeBadge key={t.type.name} type={t.type.name} size="sm" />
            ))}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
