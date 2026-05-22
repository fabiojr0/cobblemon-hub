"use client";

import * as React from "react";
import { ChevronsUpDown, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useAllPokemonNames } from "@/lib/pokeapi/queries";
import { formatPokemonName, cn } from "@/lib/utils";

export function PokemonCombobox({
  value,
  onSelect,
  placeholder = "Buscar Pokémon…",
  className,
}: {
  value: string | null;
  onSelect: (name: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const { data, isLoading } = useAllPokemonNames();
  const items = React.useMemo(() => {
    const all = data?.results ?? [];
    // Exclui formas que não fazem parte do escopo do Cobblemon
    // (mega, gigantamax, totem, cap pikachu, starter, costumes, builds totem).
    return all.filter((p) => {
      const n = p.name;
      if (n.endsWith("-mega") || n.includes("-mega-")) return false;
      if (n.endsWith("-gmax")) return false;
      if (n.endsWith("-totem")) return false;
      if (n.endsWith("-starter")) return false;
      if (n.endsWith("-cap")) return false;
      if (n.includes("-cosplay")) return false;
      if (n.includes("-rock-star")) return false;
      if (n.includes("-belle")) return false;
      if (n.includes("-pop-star")) return false;
      if (n.includes("-phd")) return false;
      if (n.includes("-libre")) return false;
      if (n.includes("-original-cap")) return false;
      if (n.includes("-hoenn-cap")) return false;
      if (n.includes("-sinnoh-cap")) return false;
      if (n.includes("-unova-cap")) return false;
      if (n.includes("-kalos-cap")) return false;
      if (n.includes("-alola-cap")) return false;
      if (n.includes("-partner-cap")) return false;
      if (n.includes("-world-cap")) return false;
      return true;
    });
  }, [data]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-normal", className)}
        >
          {value ? formatPokemonName(value) : placeholder}
          {isLoading ? (
            <Loader2 className="size-4 animate-spin opacity-70" />
          ) : (
            <ChevronsUpDown className="size-4 opacity-50" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command
          filter={(value, search) =>
            value.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>Nenhum Pokémon encontrado.</CommandEmpty>
            <CommandGroup>
              {items.map((p) => (
                <CommandItem
                  key={p.name}
                  value={p.name}
                  onSelect={(v) => {
                    onSelect(v);
                    setOpen(false);
                  }}
                >
                  {formatPokemonName(p.name)}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
