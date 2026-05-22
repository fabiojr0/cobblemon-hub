"use client";

import * as React from "react";
import { pcStore } from "./store";

export function usePc() {
  const [names, setNames] = React.useState<string[]>([]);

  React.useEffect(() => {
    setNames(pcStore.list());
    return pcStore.subscribe(() => setNames(pcStore.list()));
  }, []);

  return {
    names,
    has: React.useCallback((n: string) => names.includes(n), [names]),
    add: pcStore.add.bind(pcStore),
    addMany: pcStore.addMany.bind(pcStore),
    remove: pcStore.remove.bind(pcStore),
    replace: pcStore.replace.bind(pcStore),
    toggle: pcStore.toggle.bind(pcStore),
    clear: pcStore.clear.bind(pcStore),
  };
}
