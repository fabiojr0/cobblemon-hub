"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Swords,
  BookOpen,
  Users,
  Sparkles,
  Database,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  {
    href: "/",
    label: "Início",
    icon: Sparkles,
    description: "Visão geral",
    short: "Hub",
  },
  {
    href: "/versus",
    label: "Versus",
    icon: Swords,
    description: "Matchups de tipo",
    short: "Versus",
  },
  {
    href: "/pokedex",
    label: "Pokédex",
    icon: BookOpen,
    description: "Catálogo Cobblemon",
    short: "Dex",
  },
  {
    href: "/pc",
    label: "PC",
    icon: Database,
    description: "Sua caixa de Pokémon",
    short: "PC",
  },
  {
    href: "/teams",
    label: "Times",
    icon: Users,
    description: "Editor + análise",
    short: "Times",
  },
] as const;

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex sticky top-0 h-screen w-72 shrink-0 flex-col border-r border-border/60 bg-card/40 backdrop-blur-xl relative overflow-hidden">
      {/* Ambient inner glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(420px 280px at -10% 0%, color-mix(in oklch, var(--primary) 22%, transparent), transparent 65%), radial-gradient(420px 360px at 110% 110%, color-mix(in oklch, var(--accent) 18%, transparent), transparent 60%)",
        }}
      />

      <div className="relative flex flex-col h-full p-5 z-10">
        <Link href="/" className="group block">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="font-pixel text-[15px] uppercase tracking-widest leading-none text-foreground/95">
                Cobblemon
              </div>
              <div className="font-display text-xs text-muted-foreground tracking-wide mt-0.5">
                Trainer Console
              </div>
            </div>
          </div>
        </Link>

        <div className="mt-8 mb-3 flex items-center gap-2 text-[10px] font-pixel uppercase tracking-[0.2em] text-muted-foreground">
          <span className="size-1 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]" />
          Menu principal
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors group",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active-pill"
                    className="absolute inset-0 rounded-md bg-gradient-to-r from-primary/20 via-primary/10 to-accent/15 border border-primary/40 shadow-[inset_0_1px_0_color-mix(in_oklch,var(--primary)_30%,transparent)]"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 size-8 grid place-items-center rounded-md border transition-colors",
                    active
                      ? "border-primary/60 bg-primary/15 text-primary shadow-[0_0_12px_-2px_var(--primary)]"
                      : "border-border/60 bg-muted/40 group-hover:border-primary/40 group-hover:text-primary",
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="flex-1 relative z-10 leading-tight">
                  <div className="font-medium">{item.label}</div>
                  <div className="text-[10px] font-pixel uppercase tracking-[0.2em] text-muted-foreground">
                    {item.description}
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>

        
      </div>
    </aside>
  );
}

/* ---------- Mobile bottom tab bar ---------- */

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal"
      className="md:hidden fixed bottom-3 left-3 right-3 z-40"
    >
      <div className="relative flex items-stretch justify-between gap-1 rounded-2xl border border-border/60 bg-card/85 backdrop-blur-xl p-1.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)] pixel-border">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl text-[10px] font-medium transition-colors min-h-[48px]",
                active
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.div
                  layoutId="mobile-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-[0_6px_18px_-6px_var(--primary)]"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 28,
                  }}
                />
              )}
              <Icon className="size-5 relative z-10" />
              <span className="relative z-10 font-pixel uppercase tracking-wider text-[10px]">
                {item.short}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------- Sticky brand bar (mobile only) ---------- */

export function MobileTopBar() {
  return (
    <header className="md:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 border-b border-border/50 bg-background/70 backdrop-blur-xl">
      <Link href="/" className="flex items-center gap-2.5">
        <BrandMark small />
        <div className="leading-none">
          <div className="font-pixel text-[12px] uppercase tracking-widest text-foreground">
            Cobblemon
          </div>
          <div className="text-[10px] text-muted-foreground tracking-wide mt-0.5">
            Trainer Console
          </div>
        </div>
      </Link>
      <span className="inline-flex items-center gap-1.5 text-[10px] font-pixel uppercase tracking-[0.2em] text-primary border border-primary/40 bg-primary/10 px-2 py-1 rounded-md">
        <span className="size-1 rounded-full bg-primary animate-pulse" />
        Online
      </span>
    </header>
  );
}

/* ---------- Brand mark (the little C/pokeball glyph) ---------- */

function BrandMark({ small = false }: { small?: boolean }) {
  return (
    <div
      className={cn(
        "relative grid place-items-center rounded-lg overflow-hidden pixel-border",
        small ? "size-8" : "size-10",
      )}
      style={{
        background:
          "linear-gradient(155deg, oklch(0.78 0.18 55) 0%, oklch(0.78 0.18 55) 48%, oklch(0.22 0.02 275) 48%, oklch(0.22 0.02 275) 52%, oklch(0.95 0 0) 52%)",
      }}
    >
      <div
        className={cn(
          "absolute rounded-full bg-background border-2 border-foreground/80",
          small ? "size-2" : "size-2.5",
        )}
      />
    </div>
  );
}
