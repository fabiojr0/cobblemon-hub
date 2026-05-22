# Cobblemon & Pokémon Trainer Hub

Dashboard de ferramentas para treinadores do mod **Cobblemon** (Minecraft).
Tudo roda no navegador — sem backend, sem login, sem chave de API.

| Ferramenta | O que faz |
| --- | --- |
| **Versus** (`/versus`) | Calculadora de eficácia defensiva + matriz 18×18 interativa. |
| **Pokédex** (`/pokedex`) | Catálogo completo (Gen I–IX + variantes regionais), stats, evolução, regras de spawn no mod. |
| **PC** (`/pc`) | Caixa de Pokémon do jogador. Botão **Evoluir** que respeita métodos múltiplos (Eevee, Tyrogue, etc). |
| **Times** (`/teams`) | Monte uma party de 6, salve no navegador, veja vulnerabilidades coletivas e cobertura ofensiva. |

## Stack

- **Next.js 16.2** (App Router, Turbopack)
- **React 19.2** + TypeScript 5
- **Tailwind CSS v4** + shadcn/ui (manual, compat. Tailwind v4) + Radix UI
- **TanStack Query v5** (cache da PokéAPI, 10–60 min)
- **Framer Motion** (transições)
- **lucide-react** (ícones)
- **sonner** (toasts)

Sem banco de dados, sem auth. Todo o estado vive em `localStorage`.

## Rodar local

```bash
npm install
npm run dev
```

Abra <http://localhost:3000>. Pronto.

## Persistência

| O que | Onde |
| --- | --- |
| Times salvos | `localStorage` chave `cobblemon-hub:teams` |
| PC (Pokémon do jogador) | `localStorage` chave `cobblemon-hub:pc` |
| Cache PokéAPI | em memória (React Query) — limpa ao recarregar |

Limpar dados do site no navegador apaga tudo. Para backup/migração entre
navegadores, exporte o localStorage manualmente (DevTools → Application).

## Dados Cobblemon curados

- `src/data/cobblemon/spawns.json` — biomas e raridade dos Pokémon iniciais
  do mod. Schema: `bucket, weight, context, biomes[], time?, note?`. Edite
  livremente para expandir.
- `src/data/cobblemon/evolutions.json` — overrides do mod (Link Cable,
  Black Augurite, pedras exclusivas etc).
- `src/data/type-colors.json` — fonte única das 18 cores de tipo.

## Estrutura do projeto

```
src/
├── app/
│   ├── (app)/                  # Layout com sidebar
│   │   ├── page.tsx            # Dashboard
│   │   ├── versus/             # Calculadora + matriz
│   │   ├── pokedex/            # Lista + dialog detalhe
│   │   ├── pc/                 # Caixa de Pokémon
│   │   └── teams/              # Editor + análise
│   ├── layout.tsx              # Providers + fontes
│   └── globals.css             # Tailwind v4 + tema dark
├── components/
│   ├── ui/                     # shadcn (14 componentes)
│   ├── layout/                 # sidebar, page-shell
│   ├── versus/                 # type-badge, type-picker, matrix, preview
│   ├── pokedex/                # cards, dialog, evolução, stats, spawn
│   ├── pc/                     # pc-card, add-popover, evolve-button
│   └── teams/                  # party-slot, team-analysis
├── data/
│   ├── cobblemon/              # JSON curado (spawns + evoluções)
│   └── type-colors.json        # Cores dos 18 tipos
└── lib/
    ├── pokeapi/                # Client + queries + tipos + chain helpers
    ├── cobblemon/              # Getters do JSON curado
    ├── types/effectiveness.ts  # Matriz 18×18 + buckets
    ├── types/colors.ts         # Mapa tipado das cores
    ├── pc/                     # Store + hook + evoluções
    └── teams/                  # Store + hook + tipos
```

## Deploy (Vercel)

1. **Importe o repo** em <https://vercel.com/new>.
2. Build defaults do Next 16 funcionam — sem ajustes.
3. Nenhuma variável de ambiente necessária.
4. Deploy. Pronto.

## Decisões arquiteturais

- **TanStack Query** cuida só de reads do client (PokéAPI). Sem mutations
  server-side: tudo via store local + `localStorage` + eventos `storage`
  para sincronizar entre abas.
- **Matriz de tipos hardcoded** — única fonte de verdade para Versus
  *e* análise de times.
- **Cobblemon data** — JSON curado, não scraping. Comece pequeno
  (~60 Pokémon, ~15 overrides) e expanda editando.
- **Variantes regionais** (Alolan, Galarian, Hisuian, Paldean) detectadas
  por sufixo (`-alola`, `-galar`, etc) e mapeadas para os IDs corretos
  (10000+) tanto na evolução quanto nos sprites.
- **Next 16 specifics**:
  - `params` é `Promise<...>`.
  - Turbopack default em `dev`/`build`.
  - `next lint` removido → use `eslint` CLI direto.

## Roadmap

- [x] Calculadora Versus + matriz interativa
- [x] Pokédex com variantes regionais e detalhe completo
- [x] PC com evolução in-place (single + multi-evolução)
- [x] Editor de times + análise de cobertura coletiva
- [ ] Export/import de times e PC (JSON)
- [ ] Mais Pokémon no JSON curado de spawns
- [ ] Sugestão de moveset (level-up + TM)
- [ ] Modo "treinador" — track de XP/feliciade simulado
