"use client";

import * as React from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpDown,
  CloudRain,
  Heart,
  Link2,
  MapPin,
  Sparkles,
  Swords,
  Venus,
  Zap,
} from "lucide-react";
import {
  useAllPokemonNames,
  useEvolutionChain,
  useSpecies,
} from "@/lib/pokeapi/queries";
import {
  getCobblemonEvolution,
  METHOD_DESCRIPTION,
  type EvolutionMethod,
} from "@/lib/cobblemon/evolutions";
import { formatPokemonName, cn } from "@/lib/utils";
import type { EvolutionChainNode, EvolutionDetail } from "@/lib/pokeapi/types";

type IconCmp = React.ComponentType<{ className?: string }>;

function methodIcon(m: EvolutionMethod): IconCmp {
  switch (m) {
    case "stone":
      return Sparkles;
    case "link_cable":
    case "metal_coat_link":
    case "kings_rock_link":
      return Link2;
    case "friendship_day":
    case "friendship_night":
      return Heart;
    case "fairy_move":
      return Swords;
    case "black_augurite":
      return Sparkles;
    default:
      return Zap;
  }
}

const TIME_PT: Record<string, string> = {
  day: "dia",
  night: "noite",
  dusk: "entardecer",
  dawn: "amanhecer",
};

function genderLabel(g: number | null): string | null {
  if (g === 1) return "fêmea";
  if (g === 2) return "macho";
  return null;
}

function stonePT(item: string): string {
  // "fire-stone" → "Pedra Fogo"
  const map: Record<string, string> = {
    "fire-stone": "Pedra Fogo",
    "water-stone": "Pedra Água",
    "thunder-stone": "Pedra Trovão",
    "leaf-stone": "Pedra Folha",
    "ice-stone": "Pedra Gelo",
    "moon-stone": "Pedra Lua",
    "sun-stone": "Pedra Solar",
    "shiny-stone": "Pedra Brilhante",
    "dusk-stone": "Pedra Anoitecer",
    "dawn-stone": "Pedra Amanhecer",
    "oval-stone": "Pedra Oval",
    "black-augurite": "Black Augurite",
    "razor-claw": "Razor Claw",
    "razor-fang": "Razor Fang",
    "kings-rock": "King's Rock",
    "metal-coat": "Metal Coat",
    "deep-sea-tooth": "Deep Sea Tooth",
    "deep-sea-scale": "Deep Sea Scale",
    "dragon-scale": "Dragon Scale",
    "up-grade": "Up-Grade",
    "dubious-disc": "Dubious Disc",
    "protector": "Protector",
    "electirizer": "Electirizer",
    "magmarizer": "Magmarizer",
    "reaper-cloth": "Reaper Cloth",
    "prism-scale": "Prism Scale",
    "sachet": "Sachet",
    "whipped-dream": "Whipped Dream",
    "tart-apple": "Tart Apple",
    "sweet-apple": "Sweet Apple",
    "cracked-pot": "Cracked Pot",
    "chipped-pot": "Chipped Pot",
    "galarica-cuff": "Galarica Cuff",
    "galarica-wreath": "Galarica Wreath",
    "auspicious-armor": "Auspicious Armor",
    "malicious-armor": "Malicious Armor",
    "scroll-of-darkness": "Scroll of Darkness",
    "scroll-of-waters": "Scroll of Waters",
    "peat-block": "Peat Block",
    "linking-cord": "Linking Cord",
    "syrupy-apple": "Syrupy Apple",
  };
  return map[item] ?? formatPokemonName(item);
}

/** Constrói uma descrição completa do método de evolução. */
function describeRawDetail(d: EvolutionDetail): string {
  const trigger = d.trigger.name;
  const parts: string[] = [];

  // Base por trigger
  switch (trigger) {
    case "use-item":
      if (d.item) parts.push(stonePT(d.item.name));
      else parts.push("Usar item");
      break;
    case "trade":
      if (d.held_item) {
        parts.push(`Troca segurando ${stonePT(d.held_item.name)}`);
      } else if (d.trade_species) {
        parts.push(
          `Trocar por ${formatPokemonName(d.trade_species.name)}`,
        );
      } else {
        parts.push("Troca (Link Cable no Cobblemon)");
      }
      break;
    case "shed":
      parts.push("Slot vazio na party + Pokébola extra (Shedinja)");
      break;
    case "three-critical-hits":
      parts.push("3 acertos críticos em uma batalha");
      break;
    case "take-damage":
      parts.push("Sofrer dano sem desmaiar");
      break;
    case "spin":
      parts.push("Girar com Sweet/Sour/Salty/Bitter/Spicy Apple");
      break;
    case "tower-of-darkness":
      parts.push("Treinar na Torre da Escuridão");
      break;
    case "tower-of-waters":
      parts.push("Treinar na Torre das Águas");
      break;
    case "agile-style-move":
      parts.push("Usar move Ágil 20×");
      break;
    case "strong-style-move":
      parts.push("Usar move Forte 20×");
      break;
    case "recoil-damage":
      parts.push("Sofrer 294+ de dano de recuo");
      break;
    case "level-up":
    default:
      if (d.min_level) {
        parts.push(`Nível ${d.min_level}`);
      } else if (d.min_happiness) {
        parts.push(`Felicidade ≥ ${d.min_happiness}`);
      } else if (d.min_affection) {
        parts.push(`Afeição ≥ ${d.min_affection}`);
      } else if (d.min_beauty) {
        parts.push(`Beleza ≥ ${d.min_beauty}`);
      } else if (d.held_item) {
        parts.push(`Subir nível segurando ${stonePT(d.held_item.name)}`);
      } else if (d.known_move) {
        parts.push(`Subir nível conhecendo ${formatPokemonName(d.known_move.name)}`);
      } else {
        parts.push("Subir de nível");
      }
      break;
  }

  // Modificadores (combinam com a base)
  if (trigger === "level-up") {
    if (d.min_happiness && d.min_level) {
      parts.push(`amizade ≥ ${d.min_happiness}`);
    }
    if (d.known_move && !parts[0].includes(formatPokemonName(d.known_move.name))) {
      parts.push(`com ${formatPokemonName(d.known_move.name)}`);
    }
    if (d.known_move_type) {
      parts.push(`com move ${formatPokemonName(d.known_move_type.name)}`);
    }
    if (d.held_item && !parts[0].toLowerCase().includes("segurando")) {
      parts.push(`segurando ${stonePT(d.held_item.name)}`);
    }
    if (d.location) {
      parts.push(`em ${formatPokemonName(d.location.name)}`);
    }
    if (d.needs_overworld_rain) {
      parts.push("chovendo");
    }
    if (d.turn_upside_down) {
      parts.push("com o aparelho virado");
    }
    if (d.relative_physical_stats === 1) parts.push("Atk > Def");
    if (d.relative_physical_stats === -1) parts.push("Def > Atk");
    if (d.relative_physical_stats === 0) parts.push("Atk = Def");
    if (d.party_species) {
      parts.push(`com ${formatPokemonName(d.party_species.name)} na party`);
    }
    if (d.party_type) {
      parts.push(`com tipo ${formatPokemonName(d.party_type.name)} na party`);
    }
  }

  if (d.time_of_day && TIME_PT[d.time_of_day]) {
    parts.push(`(${TIME_PT[d.time_of_day]})`);
  }

  const gender = genderLabel(d.gender);
  if (gender) parts.push(`(${gender})`);

  return parts.join(" + ").replace(/\+ \(/g, "(");
}

function iconForDetail(d: EvolutionDetail): IconCmp {
  const t = d.trigger.name;
  if (t === "use-item") return Sparkles;
  if (t === "trade") return Link2;
  if (d.min_happiness || d.min_affection || d.min_beauty) return Heart;
  if (d.known_move || d.known_move_type) return Swords;
  if (d.location) return MapPin;
  if (d.needs_overworld_rain) return CloudRain;
  if (d.turn_upside_down) return ArrowUpDown;
  if (d.gender) return Venus;
  if (d.held_item) return Sparkles;
  return Zap;
}

interface NodeRender {
  name: string;
  spriteId: number;
  edgeLabel?: string;
  edgeIcon?: React.ComponentType<{ className?: string }>;
  children: NodeRender[];
}

const REGION_SUFFIXES = ["alola", "galar", "hisui", "paldea"] as const;
type RegionSuffix = (typeof REGION_SUFFIXES)[number];

function regionSuffix(name: string): RegionSuffix | null {
  for (const s of REGION_SUFFIXES) {
    if (name.endsWith(`-${s}`)) return s;
  }
  return null;
}

function buildTree(
  node: EvolutionChainNode,
  parentEdge:
    | { label: string; icon: React.ComponentType<{ className?: string }> }
    | undefined,
  ctx: {
    suffix: RegionSuffix | null;
    nameToId: Map<string, number>;
  },
): NodeRender {
  const baseId = Number(node.species.url.split("/").filter(Boolean).pop());
  const baseName = node.species.name;

  let displayName = baseName;
  let spriteId = baseId;
  if (ctx.suffix) {
    const variant = `${baseName}-${ctx.suffix}`;
    const variantId = ctx.nameToId.get(variant);
    if (variantId) {
      displayName = variant;
      spriteId = variantId;
    }
  }

  return {
    name: displayName,
    spriteId,
    edgeLabel: parentEdge?.label,
    edgeIcon: parentEdge?.icon,
    children: node.evolves_to.map((child) => {
      const detail = child.evolution_details[0];

      // Cobblemon override toma precedência (baseado no nome base)
      const cobbOverride = getCobblemonEvolution(baseName);
      let label = detail ? describeRawDetail(detail) : "?";
      let icon: IconCmp = detail ? iconForDetail(detail) : methodIcon("level");

      if (cobbOverride) {
        if (cobbOverride.evolves_to_multi) {
          const match = cobbOverride.evolves_to_multi.find(
            (e) => e.to === child.species.name,
          );
          if (match) {
            label = match.label;
            icon = methodIcon(match.method);
          }
        } else if (
          cobbOverride.evolves_to === child.species.name &&
          cobbOverride.label
        ) {
          label = cobbOverride.label;
          if (cobbOverride.method) icon = methodIcon(cobbOverride.method);
        }
      }

      return buildTree(child, { label, icon }, ctx);
    }),
  };
}

function NodeView({
  node,
  currentName,
  onSelect,
}: {
  node: NodeRender;
  currentName: string;
  onSelect?: (name: string) => void;
}) {
  const sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${node.spriteId}.png`;
  const isCurrent = node.name === currentName;
  const clickable = Boolean(onSelect) && !isCurrent;
  const Wrapper = clickable ? "button" : "div";
  return (
    <div className="flex items-center gap-2 md:gap-3">
      <Wrapper
        type={clickable ? "button" : undefined}
        onClick={clickable ? () => onSelect?.(node.name) : undefined}
        className={cn(
          "flex flex-col items-center gap-1 min-w-[80px] rounded-lg p-1 -m-1 transition-all text-left",
          clickable &&
            "cursor-pointer hover:bg-primary/10 hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          isCurrent && "ring-1 ring-primary/60 bg-primary/5",
        )}
        aria-label={clickable ? `Ver ${formatPokemonName(node.name)}` : undefined}
      >
        <div className="size-16 grid place-items-center rounded-lg bg-muted/40 border pixel-border">
          <Image
            src={sprite}
            alt={node.name}
            width={56}
            height={56}
            className="pixelated"
            unoptimized
          />
        </div>
        <div
          className={cn(
            "text-xs font-medium text-center",
            isCurrent && "text-primary",
          )}
        >
          {formatPokemonName(node.name)}
        </div>
      </Wrapper>

      {node.children.length > 0 && (
        <div className="flex flex-col gap-3">
          {node.children.map((child) => {
            const Icon = child.edgeIcon ?? ArrowRight;
            return (
              <div key={child.name} className="flex items-center gap-2 md:gap-3">
                <div className="flex flex-col items-center text-[10px] text-muted-foreground min-w-[80px]">
                  <Icon className="size-3.5 text-primary" />
                  <span className="text-center px-1">{child.edgeLabel}</span>
                  <ArrowRight className="size-3 opacity-50" />
                </div>
                <NodeView
                  node={child}
                  currentName={currentName}
                  onSelect={onSelect}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EvolutionTree({
  speciesName,
  speciesUrl,
  onSelect,
}: {
  speciesName: string;
  speciesUrl?: string;
  onSelect?: (name: string) => void;
}) {
  const { data: species } = useSpecies(speciesUrl ?? speciesName);
  const { data: chain, isLoading } = useEvolutionChain(
    species?.evolution_chain.url ?? null,
  );
  const { data: allNames } = useAllPokemonNames();

  const nameToId = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const r of allNames?.results ?? []) {
      const id = Number(r.url.split("/").filter(Boolean).pop());
      if (id) m.set(r.name, id);
    }
    return m;
  }, [allNames]);

  if (isLoading || !chain) {
    return (
      <div className="text-xs text-muted-foreground">
        Carregando linha evolutiva…
      </div>
    );
  }

  const suffix = regionSuffix(speciesName);
  const tree = buildTree(chain.chain, undefined, { suffix, nameToId });

  const hasEvolution = tree.children.length > 0;

  return (
    <div className="space-y-3">
      <div className="overflow-auto scrollbar-thin">
        <div className="inline-block min-w-full p-2">
          <NodeView node={tree} currentName={speciesName} onSelect={onSelect} />
        </div>
      </div>

      {!hasEvolution && (
        <div className="text-xs text-muted-foreground italic">
          Este Pokémon não evolui.
        </div>
      )}

      <CobblemonOverrideHints chain={chain.chain} />
    </div>
  );
}

function CobblemonOverrideHints({ chain }: { chain: EvolutionChainNode }) {
  const overrides: { from: string; method: EvolutionMethod }[] = [];
  function walk(node: EvolutionChainNode) {
    const o = getCobblemonEvolution(node.species.name);
    if (o) {
      if (o.evolves_to_multi) {
        for (const e of o.evolves_to_multi) {
          overrides.push({ from: node.species.name, method: e.method });
        }
      } else if (o.method) {
        overrides.push({ from: node.species.name, method: o.method });
      }
    }
    node.evolves_to.forEach(walk);
  }
  walk(chain);

  if (overrides.length === 0) return null;

  const unique = Array.from(new Set(overrides.map((o) => o.method)));

  return (
    <div className="rounded-md border border-primary/30 bg-primary/5 p-3 space-y-1.5">
      <div className="text-[10px] uppercase tracking-wider font-semibold text-primary">
        Notas Cobblemon
      </div>
      <ul className="text-xs text-foreground/80 space-y-1">
        {unique.map((m) => (
          <li key={m} className={cn("flex gap-2")}>
            <span className="text-primary">•</span>
            {METHOD_DESCRIPTION[m]}
          </li>
        ))}
      </ul>
    </div>
  );
}
