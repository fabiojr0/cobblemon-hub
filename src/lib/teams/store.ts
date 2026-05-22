"use client";

import type { Team, TeamInput } from "./types";

const KEY = "cobblemon-hub:teams";

function read(): Team[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Team[]) : [];
  } catch {
    return [];
  }
}

function write(teams: Team[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(teams));
  window.dispatchEvent(new Event("cobblemon-hub:teams-changed"));
}

export const teamsStore = {
  list(): Team[] {
    return read().sort((a, b) =>
      a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : 0,
    );
  },
  create(input: TeamInput): Team {
    const teams = read();
    const team: Team = {
      id: crypto.randomUUID(),
      name: input.name,
      created_at: new Date().toISOString(),
      members: input.members,
    };
    write([team, ...teams]);
    return team;
  },
  update(id: string, input: TeamInput): Team | null {
    const teams = read();
    const idx = teams.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    teams[idx] = { ...teams[idx], name: input.name, members: input.members };
    write(teams);
    return teams[idx];
  },
  remove(id: string) {
    write(read().filter((t) => t.id !== id));
  },
  clear() {
    write([]);
  },
  seed() {
    const samples: TeamInput[] = [
      {
        name: "Time Inicial Kanto",
        members: [
          { pokemon_name: "charizard", slot_number: 1 },
          { pokemon_name: "blastoise", slot_number: 2 },
          { pokemon_name: "venusaur", slot_number: 3 },
          { pokemon_name: "pikachu", slot_number: 4 },
          { pokemon_name: "snorlax", slot_number: 5 },
          { pokemon_name: "lapras", slot_number: 6 },
        ],
      },
      {
        name: "Time Sombrio",
        members: [
          { pokemon_name: "gengar", slot_number: 1 },
          { pokemon_name: "umbreon", slot_number: 2 },
          { pokemon_name: "tyranitar", slot_number: 3 },
          { pokemon_name: "gardevoir", slot_number: 4 },
          { pokemon_name: "weavile", slot_number: 5 },
          { pokemon_name: "dragapult", slot_number: 6 },
        ],
      },
    ];
    for (const s of samples) {
      this.create(s);
    }
  },
  subscribe(cb: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener("cobblemon-hub:teams-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("cobblemon-hub:teams-changed", handler);
      window.removeEventListener("storage", handler);
    };
  },
};
