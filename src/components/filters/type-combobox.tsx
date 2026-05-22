"use client";

import * as React from "react";
import { ChevronsUpDown, X } from "lucide-react";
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
import { TypeBadge } from "@/components/versus/type-badge";
import {
  POKEMON_TYPES,
  TYPE_LABEL_PT,
  type PokemonType,
} from "@/lib/types/effectiveness";
import { cn } from "@/lib/utils";

type Value = "all" | PokemonType;

export function TypeCombobox({
  value,
  onChange,
  placeholder = "Filtrar por tipo…",
  allLabel = "Todos os tipos",
  className,
}: {
  value: Value;
  onChange: (next: Value) => void;
  placeholder?: string;
  allLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-normal", className)}
        >
          <span className="flex items-center gap-2 min-w-0">
            {value === "all" ? (
              <span className="text-muted-foreground">{allLabel}</span>
            ) : (
              <TypeBadge type={value} size="sm" />
            )}
          </span>
          <span className="flex items-center gap-1">
            {value !== "all" && (
              <span
                role="button"
                tabIndex={0}
                aria-label="Limpar filtro de tipo"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange("all");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    onChange("all");
                  }
                }}
                className="text-muted-foreground hover:text-destructive rounded-sm focus:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <X className="size-3.5" />
              </span>
            )}
            <ChevronsUpDown className="size-4 opacity-50" />
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command
          filter={(v, search) =>
            v.toLowerCase().includes(search.toLowerCase()) ? 1 : 0
          }
        >
          <CommandInput placeholder={placeholder} />
          <CommandList>
            <CommandEmpty>Nenhum tipo encontrado.</CommandEmpty>
            <CommandGroup>
              <CommandItem
                value={`all ${allLabel}`}
                onSelect={() => {
                  onChange("all");
                  setOpen(false);
                }}
              >
                <span className="text-muted-foreground">{allLabel}</span>
              </CommandItem>
              {POKEMON_TYPES.map((t) => (
                <CommandItem
                  key={t}
                  value={`${t} ${TYPE_LABEL_PT[t]}`}
                  onSelect={() => {
                    onChange(t);
                    setOpen(false);
                  }}
                >
                  <TypeBadge type={t} size="sm" />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
