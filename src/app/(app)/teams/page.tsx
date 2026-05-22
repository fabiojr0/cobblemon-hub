"use client";

import * as React from "react";
import { Loader2, Plus, Save, Trash2, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { PageShell } from "@/components/layout/page-shell";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PartySlot } from "@/components/teams/party-slot";
import { TeamAnalysis } from "@/components/teams/team-analysis";
import { useTeams } from "@/lib/teams/use-teams";
import type { Team, TeamMember } from "@/lib/teams/types";
import { formatPokemonName, cn } from "@/lib/utils";

const SLOTS = [1, 2, 3, 4, 5, 6];

export default function TeamsPage() {
  const { teams, isLoading, save, remove } = useTeams();
  const [editing, setEditing] = React.useState<Team | null>(null);
  const [name, setName] = React.useState("");
  const [slots, setSlots] = React.useState<(string | null)[]>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [saving, setSaving] = React.useState(false);

  const loadTeam = React.useCallback((t: Team | null) => {
    setEditing(t);
    setName(t?.name ?? "");
    const next: (string | null)[] = [null, null, null, null, null, null];
    for (const m of t?.members ?? []) {
      next[m.slot_number - 1] = m.pokemon_name;
    }
    setSlots(next);
  }, []);

  const newTeam = React.useCallback(() => loadTeam(null), [loadTeam]);

  async function onSave() {
    const members: TeamMember[] = slots
      .map((p, i) => ({ pokemon_name: p ?? "", slot_number: i + 1 }))
      .filter((m) => m.pokemon_name);
    if (!name.trim()) {
      toast.error("Dê um nome ao time.");
      return;
    }
    if (members.length === 0) {
      toast.error("Adicione pelo menos 1 Pokémon.");
      return;
    }
    setSaving(true);
    try {
      const saved = await save({ name: name.trim(), members }, editing?.id);
      toast.success(editing ? "Time atualizado" : "Time salvo");
      if (saved) loadTeam(saved);
    } catch (e) {
      toast.error("Falha ao salvar", {
        description: e instanceof Error ? e.message : "Erro desconhecido",
      });
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(t: Team) {
    if (!confirm(`Excluir o time "${t.name}"?`)) return;
    try {
      await remove(t.id);
      if (editing?.id === t.id) newTeam();
      toast.success("Time excluído");
    } catch (e) {
      toast.error("Falha ao excluir", {
        description: e instanceof Error ? e.message : "Erro desconhecido",
      });
    }
  }

  return (
    <PageShell
      title="Meus times"
      eyebrow="// LAB 04 · análise de cobertura"
      description="Monte uma party de até 6 Pokémon e analise vulnerabilidades coletivas."
      badge={
        <Badge variant="pixel">
          <span className="size-1 rounded-full bg-primary" />
          Salvo no navegador
        </Badge>
      }
      actions={
        <Button variant="outline" size="sm" onClick={newTeam}>
          <Plus className="size-4" /> Novo time
        </Button>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                {editing ? `Editando: ${editing.name}` : "Novo time"}
              </CardTitle>
              <CardDescription>
                Clique em um slot para escolher um Pokémon. O nome é livre.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="// nome do time"
                  maxLength={60}
                />
                <Button onClick={onSave} disabled={saving} className="sm:w-auto">
                  {saving ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Save className="size-4" />
                  )}
                  Salvar
                </Button>
              </div>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {SLOTS.map((s) => (
                  <PartySlot
                    key={s}
                    slot={s}
                    pokemonName={slots[s - 1]}
                    onChange={(n) =>
                      setSlots((prev) => {
                        const next = [...prev];
                        next[s - 1] = n;
                        return next;
                      })
                    }
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          <TeamAnalysis slots={slots} />
        </div>

        <aside className="space-y-3 lg:sticky lg:top-6 lg:self-start">
          <header className="flex items-center gap-2 font-pixel text-[10px] uppercase tracking-[0.25em] text-primary">
            <Users className="size-3.5" /> Times salvos
          </header>
          {isLoading ? (
            <div className="rounded-md border border-border/60 bg-card/50 backdrop-blur p-4 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin inline mr-1" />
              Carregando…
            </div>
          ) : teams.length === 0 ? (
            <div className="rounded-md border border-dashed border-border/60 bg-card/30 backdrop-blur p-5 text-xs text-muted-foreground text-center">
              Nenhum time salvo ainda.
            </div>
          ) : (
            <ul className="space-y-2 max-h-[420px] overflow-y-auto scrollbar-thin pr-1">
              <AnimatePresence initial={false}>
                {teams.map((t) => {
                  const active = editing?.id === t.id;
                  return (
                    <motion.li
                      key={t.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                    >
                      <div
                        className={cn(
                          "rounded-md border bg-card/50 backdrop-blur p-2.5 transition-colors",
                          active
                            ? "border-primary/60 bg-primary/10 shadow-[0_0_18px_-8px_var(--primary)]"
                            : "border-border/60 hover:border-foreground/30",
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => loadTeam(t)}
                          className="block w-full text-left"
                        >
                          <div className="text-sm font-medium truncate flex items-center gap-1.5">
                            {active && (
                              <span className="size-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--primary)]" />
                            )}
                            {t.name}
                          </div>
                          <div className="text-[10px] font-pixel uppercase tracking-wider text-muted-foreground mt-0.5">
                            {t.members.length}/6 slots
                          </div>
                          <div className="text-[10px] text-muted-foreground/80 truncate mt-1">
                            {t.members
                              .map((m) => formatPokemonName(m.pokemon_name))
                              .join(" · ") || "vazio"}
                          </div>
                        </button>
                        <div className="flex justify-end pt-1.5">
                          <button
                            type="button"
                            onClick={() => onDelete(t)}
                            className="text-[10px] inline-flex items-center gap-1 text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="size-3" /> excluir
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          )}
          <Separator />
          <div className="text-[10px] text-muted-foreground leading-relaxed">
            Os times ficam salvos no{" "}
            <code className="font-pixel text-foreground/80">localStorage</code>{" "}
            deste navegador. Limpar dados do site apaga todos os times.
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
