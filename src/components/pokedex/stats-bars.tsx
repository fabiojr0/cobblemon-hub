"use client";

import * as React from "react";
import { motion } from "framer-motion";
import type { PokeStat } from "@/lib/pokeapi/types";
import { Progress } from "@/components/ui/progress";

const STAT_LABEL: Record<string, string> = {
  hp: "HP",
  attack: "Ataque",
  defense: "Defesa",
  "special-attack": "Atq Esp",
  "special-defense": "Def Esp",
  speed: "Velocidade",
};

function statColor(name: string) {
  switch (name) {
    case "hp":
      return "bg-emerald-500";
    case "attack":
      return "bg-red-500";
    case "defense":
      return "bg-amber-500";
    case "special-attack":
      return "bg-violet-500";
    case "special-defense":
      return "bg-teal-500";
    case "speed":
      return "bg-sky-500";
    default:
      return "bg-primary";
  }
}

export function StatsBars({ stats }: { stats: PokeStat[] }) {
  const total = stats.reduce((s, x) => s + x.base_stat, 0);
  return (
    <div className="space-y-2.5">
      {stats.map((s, i) => {
        const value = Math.min(100, (s.base_stat / 255) * 100);
        return (
          <motion.div
            key={s.stat.name}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="grid grid-cols-[90px_1fr_40px] items-center gap-3"
          >
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              {STAT_LABEL[s.stat.name] ?? s.stat.name}
            </span>
            <Progress value={value} indicatorClassName={statColor(s.stat.name)} />
            <span className="text-xs font-mono tabular-nums text-right">
              {s.base_stat}
            </span>
          </motion.div>
        );
      })}
      <div className="grid grid-cols-[90px_1fr_40px] items-center gap-3 pt-2 border-t">
        <span className="text-xs uppercase tracking-wider font-semibold">
          Total
        </span>
        <span />
        <span className="text-xs font-mono tabular-nums text-right font-semibold">
          {total}
        </span>
      </div>
    </div>
  );
}
