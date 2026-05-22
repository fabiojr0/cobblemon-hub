"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useAllPokemonNames } from "@/lib/pokeapi/queries";
import { formatPokemonName } from "@/lib/utils";

const SCOPE_FILTERS = (n: string): boolean => {
  if (n.endsWith("-mega") || n.includes("-mega-")) return false;
  if (n.endsWith("-gmax")) return false;
  if (n.endsWith("-totem")) return false;
  if (n.includes("-totem-")) return false;
  if (n.endsWith("-cap")) return false;
  if (n.endsWith("-starter")) return false;
  if (n.includes("-cosplay")) return false;
  if (n.includes("-cap-")) return false;
  return true;
};

export function AddPokemonPopover({
  excludeNames,
  onSelect,
  label = "Adicionar ao PC",
}: {
  excludeNames: Set<string>;
  onSelect: (name: string) => void;
  label?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const { data } = useAllPokemonNames();

  const items = React.useMemo(() => {
    const list = data?.results ?? [];
    return list.filter(
      (p) => SCOPE_FILTERS(p.name) && !excludeNames.has(p.name),
    );
  }, [data, excludeNames]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button>
          <Plus className="size-4" /> {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 w-72" align="end">
        <Command
          filter={(value, search) =>
            value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <CommandInput placeholder="Buscar Pokémon…" autoFocus />
          <CommandList>
            <CommandEmpty>Nenhum Pokémon encontrado.</CommandEmpty>
            {items.map((p) => (
              <CommandItem
                key={p.name}
                value={p.name}
                onSelect={(v) => {
                  onSelect(v);
                  // Mantém aberto para adicionar vários em sequência
                }}
              >
                {formatPokemonName(p.name)}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
