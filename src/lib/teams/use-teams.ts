"use client";

import * as React from "react";
import { teamsStore } from "./store";
import type { Team, TeamInput } from "./types";

export interface UseTeamsApi {
  teams: Team[];
  isLoading: boolean;
  refresh: () => void;
  save: (input: TeamInput, id?: string) => Team;
  remove: (id: string) => void;
}

export function useTeams(): UseTeamsApi {
  const [teams, setTeams] = React.useState<Team[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  const refresh = React.useCallback(() => {
    setTeams(teamsStore.list());
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    refresh();
    return teamsStore.subscribe(() => setTeams(teamsStore.list()));
  }, [refresh]);

  const save = React.useCallback<UseTeamsApi["save"]>((input, id) => {
    const t = id ? teamsStore.update(id, input) : teamsStore.create(input);
    if (!t) throw new Error("Time não encontrado");
    return t;
  }, []);

  const remove = React.useCallback<UseTeamsApi["remove"]>((id) => {
    teamsStore.remove(id);
  }, []);

  return { teams, isLoading, refresh, save, remove };
}
