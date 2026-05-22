"use client";

const KEY = "cobblemon-hub:pc";
const EVENT = "cobblemon-hub:pc-changed";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? (parsed as string[]).filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function write(names: string[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(names));
  window.dispatchEvent(new Event(EVENT));
}

export const pcStore = {
  list(): string[] {
    // unique + sorted
    return Array.from(new Set(read())).sort((a, b) => a.localeCompare(b));
  },
  has(name: string): boolean {
    return read().includes(name);
  },
  add(name: string) {
    const cur = read();
    if (cur.includes(name)) return;
    write([...cur, name]);
  },
  addMany(names: string[]) {
    const cur = new Set(read());
    for (const n of names) cur.add(n);
    write(Array.from(cur));
  },
  remove(name: string) {
    write(read().filter((n) => n !== name));
  },
  /** Troca todas as ocorrências de `from` por `to` (mantém posição). */
  replace(from: string, to: string) {
    const cur = read();
    const idx = cur.indexOf(from);
    if (idx === -1) {
      // Não tem o original — apenas garante o destino.
      if (!cur.includes(to)) write([...cur, to]);
      return;
    }
    const next = [...cur];
    next[idx] = to;
    // Remove duplicatas mantendo o primeiro encontrado.
    write(Array.from(new Set(next)));
  },
  clear() {
    write([]);
  },
  toggle(name: string): boolean {
    if (this.has(name)) {
      this.remove(name);
      return false;
    }
    this.add(name);
    return true;
  },
  subscribe(cb: () => void): () => void {
    if (typeof window === "undefined") return () => {};
    const handler = () => cb();
    window.addEventListener(EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  },
};
