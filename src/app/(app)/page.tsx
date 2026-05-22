"use client";

import Link from "next/link";
import {
  Swords,
  BookOpen,
  Users,
  Database,
  ArrowUpRight,
  Sparkles,
  Sword,
  ShieldHalf,
} from "lucide-react";
import { motion } from "framer-motion";

const TOOLS = [
  {
    href: "/versus",
    icon: Swords,
    eyebrow: "Lab 01",
    title: "Versus",
    description:
      "Calcule eficácia defensiva para qualquer combinação de tipos. Matriz 18×18 com hover cruzado.",
    tone: "primary",
    accent: "oklch(0.77 0.18 55)",
  },
  {
    href: "/pokedex",
    icon: BookOpen,
    eyebrow: "Lab 02",
    title: "Pokédex",
    description:
      "Catálogo completo (Gen I–IX + variantes regionais). Stats, evolução e regras de spawn do mod.",
    tone: "accent",
    accent: "oklch(0.63 0.22 295)",
  },
  {
    href: "/pc",
    icon: Database,
    eyebrow: "Lab 03",
    title: "PC",
    description:
      "Caixa de Pokémon capturados. Evolua direto no card e use sua coleção no editor de times.",
    tone: "success",
    accent: "oklch(0.72 0.17 150)",
  },
  {
    href: "/teams",
    icon: Users,
    eyebrow: "Lab 04",
    title: "Times",
    description:
      "Monte party de 6, salve no navegador e revele vulnerabilidades coletivas + cobertura sugerida.",
    tone: "warning",
    accent: "oklch(0.84 0.17 85)",
  },
] as const;

const TICKER = [
  "// matchup ready",
  "★ 1025 espécies",
  "▰▰▰ matriz 18 × 18",
  "♦ stats base · evolução · spawn",
  "// editor de times offline-first",
  "★ análise coletiva",
  "▰ versão 0.1.0",
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-10 page-enter">
      <Hero />

      <section className="flex flex-col gap-4">
        <header className="flex items-end justify-between gap-3">
          <div>
            <div className="font-pixel text-[10px] uppercase tracking-[0.3em] text-primary mb-1">
              // 04 ferramentas
            </div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
              Console do treinador
            </h2>
          </div>
          <div className="hidden sm:block font-pixel text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            tudo local · sem login · sem backend
          </div>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {TOOLS.map((tool, i) => (
            <ToolCard key={tool.href} tool={tool} index={i} />
          ))}
        </div>
      </section>

      <StatStrip />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/40 pixel-border surface-grid">
      {/* Ambient glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 -left-16 size-72 rounded-full blur-3xl ambient-glow"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklch, var(--primary) 60%, transparent), transparent)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-24 -right-16 size-80 rounded-full blur-3xl ambient-glow"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in oklch, var(--accent) 60%, transparent), transparent)",
          animationDelay: "-4s",
        }}
      />

      <div className="relative z-10 p-6 sm:p-8 md:p-12 grid gap-6 md:grid-cols-[1.4fr_1fr] items-center">
        <div className="space-y-5">
          <div className="inline-flex items-center gap-2 clip-pixel-chip border border-primary/40 bg-primary/10 px-3 py-1.5">
            <Sparkles className="size-3 text-primary" />
            <span className="font-pixel text-[10px] uppercase tracking-[0.25em] text-primary">
              Trainer.console · v0.1
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[0.95] tracking-tight">
            <span className="block">Domine o mod</span>
            <span className="block bg-gradient-to-br from-primary via-primary to-accent bg-clip-text text-transparent">
              Cobblemon
            </span>
            <span className="font-pixel text-base md:text-lg uppercase tracking-[0.3em] text-muted-foreground mt-2 block">
              um console por treinador
            </span>
          </h1>

          <p className="text-sm md:text-base text-muted-foreground max-w-xl leading-relaxed">
            Quatro ferramentas afiadas para planejar batalhas no Minecraft:
            matchups de tipo, dex com regras de spawn, PC e construtor de times
            com análise de cobertura. Tudo no navegador.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/versus"
              className="group inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:translate-y-[-1px] glow-primary"
            >
              <Sword className="size-4" />
              Abrir Versus
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/pokedex"
              className="group inline-flex items-center gap-2 rounded-md border border-border/80 bg-card/60 backdrop-blur px-4 py-2.5 text-sm font-semibold transition-all hover:border-accent/60 hover:text-accent"
            >
              <ShieldHalf className="size-4" />
              Explorar Pokédex
            </Link>
          </div>
        </div>

        <div className="relative hidden md:flex items-center justify-center">
          <PixelPokeball />
        </div>
      </div>

      {/* Marquee ticker */}
      <div className="relative z-10 border-t border-border/60 bg-background/30 backdrop-blur-sm overflow-hidden">
        <div className="flex marquee-track whitespace-nowrap py-2.5">
          {[...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span
              key={i}
              className="font-pixel text-[11px] uppercase tracking-[0.2em] text-muted-foreground px-6 shrink-0"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function ToolCard({
  tool,
  index,
}: {
  tool: (typeof TOOLS)[number];
  index: number;
}) {
  const Icon = tool.icon;
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
    >
      <Link
        href={tool.href}
        className="group relative block overflow-hidden rounded-xl border border-border/60 bg-card/55 backdrop-blur-md pixel-border h-full transition-colors hover:border-foreground/30"
      >
        {/* Themed wash */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-50 group-hover:opacity-80 transition-opacity"
          style={{
            background: `radial-gradient(420px 220px at 0% 0%, color-mix(in oklch, ${tool.accent} 26%, transparent), transparent 65%)`,
          }}
        />
        {/* Pixel number watermark */}
        <div
          aria-hidden
          className="absolute -bottom-2 -right-3 font-pixel text-[120px] leading-none text-foreground/[0.04] select-none pointer-events-none"
        >
          0{index + 1}
        </div>

        <div className="relative z-10 p-5 sm:p-6 flex flex-col gap-4 h-full">
          <div className="flex items-start justify-between">
            <div
              className="relative size-12 rounded-lg grid place-items-center border"
              style={{
                background: `linear-gradient(140deg, color-mix(in oklch, ${tool.accent} 35%, transparent), color-mix(in oklch, ${tool.accent} 10%, transparent))`,
                borderColor: `color-mix(in oklch, ${tool.accent} 50%, transparent)`,
                boxShadow: `0 0 22px -8px ${tool.accent}`,
              }}
            >
              <Icon
                className="size-5"
                style={{ color: tool.accent }}
              />
            </div>
            <div className="flex flex-col items-end gap-1 text-right">
              <span
                className="font-pixel text-[10px] uppercase tracking-[0.25em]"
                style={{ color: tool.accent }}
              >
                {tool.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-pixel uppercase tracking-[0.2em] text-muted-foreground">
                <span className="size-1 rounded-full bg-success" /> pronto
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
              {tool.title}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {tool.description}
            </p>
          </div>

          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="text-xs text-muted-foreground font-pixel uppercase tracking-[0.2em]">
              {tool.href}
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold transition-colors group-hover:text-primary">
              Abrir
              <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function StatStrip() {
  const stats = [
    { value: "1025", label: "espécies indexadas" },
    { value: "18×18", label: "matriz de tipos" },
    { value: "60+", label: "spawns curados" },
    { value: "100%", label: "offline-first" },
  ];
  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 rounded-xl border border-border/60 bg-card/40 backdrop-blur p-3 sm:p-4 pixel-border">
      {stats.map((s, i) => (
        <div
          key={i}
          className="relative rounded-lg p-3 sm:p-4 border border-border/40 bg-background/30 overflow-hidden"
        >
          <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent tabular-nums">
            {s.value}
          </div>
          <div className="font-pixel text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-0.5">
            {s.label}
          </div>
          <div
            aria-hidden
            className="absolute -top-4 -right-4 size-12 rounded-full opacity-40 blur-xl"
            style={{
              background: `oklch(${0.65 + i * 0.04} 0.18 ${55 + i * 60})`,
            }}
          />
        </div>
      ))}
    </section>
  );
}

function PixelPokeball() {
  return (
    <div className="relative drift">
      <div
        className="relative size-48 lg:size-56 rounded-full overflow-hidden pixel-border"
        style={{
          background:
            "conic-gradient(from 270deg at 50% 50%, oklch(0.78 0.18 55) 0deg 180deg, oklch(0.97 0 0) 180deg 360deg)",
          boxShadow:
            "inset 0 0 0 6px oklch(0.18 0.02 275), 0 30px 60px -15px rgba(0,0,0,0.6), 0 0 80px -10px color-mix(in oklch, var(--primary) 50%, transparent)",
        }}
      >
        <div
          className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-3"
          style={{ background: "oklch(0.18 0.02 275)" }}
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 size-14 rounded-full bg-background border-[6px] border-foreground/85 grid place-items-center">
          <div className="size-5 rounded-full bg-foreground/70 shadow-[inset_0_-3px_0_rgba(0,0,0,0.4)]" />
        </div>
        {/* Sparkle dots */}
        <div className="absolute top-3 right-7 size-1.5 rounded-full bg-foreground/80 shadow-[0_0_8px_2px_color-mix(in_oklch,var(--primary)_60%,transparent)]" />
        <div className="absolute bottom-7 left-7 size-1 rounded-full bg-foreground/60" />
      </div>
      <div className="font-pixel text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center mt-3">
        ready · player one
      </div>
    </div>
  );
}
