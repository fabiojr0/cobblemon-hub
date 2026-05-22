# Plano de Implementação — Cobblemon & Pokémon Trainer Hub

Spec original: `../cobble.md`
Local do projeto: `C:\Users\fabio\OneDrive\Documentos\GitHub\cobblemon-hub`

## Stack final

- **Next.js 16.2.6** (App Router, Turbopack por padrão, RSC)
- **React 19.2** + TypeScript 5
- **Tailwind CSS v4** (via `@tailwindcss/postcss`)
- **shadcn/ui** (componentes escritos manualmente para compat com Tailwind v4) + **Radix UI**
- **lucide-react** (ícones)
- **framer-motion** (animações)
- **TanStack Query v5** (cache client da PokéAPI e reads de teams)
- **Server Actions** (mutations de teams/team_members)
- **Zod** (validação Server Actions + rota IA)
- **Supabase** (`@supabase/ssr`) — auth por cookies + RLS
- **OpenRouter SDK** (`deepseek/deepseek-v3`) na rota `/api/recommend`
- **next-themes**, **sonner** (toasts), **react-markdown** + **remark-gfm**

## Estrutura de pastas

```
cobblemon-hub/
├── src/
│   ├── app/
│   │   ├── (auth)/login/page.tsx          # Fase 4
│   │   ├── (app)/
│   │   │   ├── layout.tsx                  # Sidebar + main wrapper
│   │   │   ├── page.tsx                    # Dashboard/home
│   │   │   ├── versus/page.tsx             # ✅ Ferramenta 1
│   │   │   ├── pokedex/page.tsx            # ✅ Ferramenta 2
│   │   │   ├── teams/page.tsx              # Ferramenta 3 (Fase 4-5)
│   │   │   └── settings/page.tsx           # Ferramenta 4 (Fase 6)
│   │   ├── api/recommend/route.ts          # OpenRouter → DeepSeek (Fase 5)
│   │   ├── layout.tsx                      # Providers, fontes, html base
│   │   └── globals.css                     # Tailwind v4 + tema dark + 18 vars de tipo
│   ├── components/
│   │   ├── ui/                             # ✅ shadcn (14 componentes)
│   │   ├── layout/                         # ✅ app-sidebar, page-shell
│   │   ├── versus/                         # ✅ type-badge, type-picker, type-matrix, effectiveness-result, pokemon-combobox
│   │   ├── pokedex/                        # ✅ pokemon-card, pokemon-detail-dialog, stats-bars, spawn-card, evolution-tree
│   │   ├── teams/                          # Fase 4-5: party-slot, team-analysis, ai-recommend-panel
│   │   ├── providers.tsx                   # ✅ QueryClient + TooltipProvider + Sonner
│   │   └── settings/                       # Fase 6
│   ├── lib/
│   │   ├── utils.ts                        # ✅ cn, formatPokemonName, capitalize
│   │   ├── types/effectiveness.ts          # ✅ matriz 18×18 + buckets
│   │   ├── pokeapi/{client,queries,types}  # ✅ fetch + react-query keys
│   │   ├── cobblemon/{spawns,evolutions}   # ✅ lê JSON estático curado
│   │   ├── supabase/{client,server,middleware}  # Fase 4
│   │   ├── ai/{prompt,openrouter}.ts       # Fase 5
│   │   └── mocks/{teams,seedAction}.ts     # Fase 6
│   ├── data/cobblemon/
│   │   ├── spawns.json                     # ✅ ~60 Pokémon iniciais
│   │   └── evolutions.json                 # ✅ overrides Cobblemon (Link Cable, pedras, etc)
│   └── proxy.ts                            # Fase 4 (renamed from middleware no Next 16)
├── supabase/schema.sql                     # Fase 4 (copy literal do cobble.md)
├── .env.local.example                      # ✅ template das envs
├── next.config.ts                          # ✅ remotePatterns para PokéAPI
└── README.md                               # ✅
```

---

## Fases de implementação

### ✅ Fase 1 — Scaffold + tema + layout

1. `create-next-app` com TS/Tailwind v4/App Router/`src/`
2. Componentes shadcn escritos manualmente (CLI ainda não 100% compatível com Tailwind v4):
   `button, card, badge, dialog, popover, select, tabs, tooltip, progress, input, separator, command, table, skeleton`
3. Tema dark forçado via classe `dark` no `<html>` + paleta OKLCH no `globals.css`
4. 18 CSS vars `--color-type-*` (uma para cada tipo Pokémon)
5. Utilities customizadas: `pixel-border`, `glow-primary`, `scrollbar-thin`
6. `Providers` (QueryClient + TooltipProvider + Sonner) no root layout

### ✅ Fase 2 — Sidebar + layout do app

1. `AppSidebar` com 4 rotas (Início, Versus, Pokédex, Times, Configurações)
2. Pill ativa animada com Framer Motion (`layoutId="active-pill"`)
3. Drawer responsivo no mobile (Menu/X)
4. `PageShell` reutilizável (title, description, badge, actions)
5. Route group `(app)` com layout próprio (sidebar + main)
6. Home dashboard com cards de cada ferramenta + status (Pronto/Em breve)

### ✅ Fase 3 — Versus (Ferramenta 1)

1. **`lib/types/effectiveness.ts`** — matriz 18×18 hardcoded (gen 6+),
   `defensiveMultipliers(types)`, `bucketOf(mult)`, `BUCKET_META` com tons coloridos
2. **`TypePicker`** — botões para os 18 tipos, máx 2 selecionados, com `TypeBadge`
3. **`PokemonCombobox`** — busca 1025 Pokémon da PokéAPI (cache 24h), filtro fuzzy
4. **`EffectivenessResult`** — 5 buckets visuais (0×, ¼×, ½×, 2×, 4×) com Framer Motion
5. **`TypeMatrix`** — tabela 18×18 com hover cruzado linha+coluna (`useState` no hover)
6. Página com `Tabs`: "Calculadora" + "Matriz 18×18"

### ✅ Fase 4 (dados) — Cobblemon JSON curado

1. **`spawns.json`** — 60+ Pokémon: starters Kanto/Johto/Hoenn + Pikachu/Eevee/Gengar/Snorlax/Mewtwo/Lapras/Dratini line/etc
   - Schema: `bucket, weight, context, biomes[], time?, note?`
2. **`evolutions.json`** — 15 overrides do mod:
   - Link Cable: Kadabra→Alakazam, Haunter→Gengar, Machoke→Machamp, Graveler→Golem, Boldore→Gigalith, Gurdurr→Conkeldurr, Onix→Steelix, Scyther→Scizor
   - Pedras: Eevee (8 evoluções), Pikachu, Vulpix, Growlithe, Gloom
   - Especiais: Slowpoke (King's Rock), Poliwhirl, Scyther→Kleavor (Black Augurite)
3. **`lib/cobblemon/spawns.ts`** — getter + labels + tons por bucket
4. **`lib/cobblemon/evolutions.ts`** — getter + `METHOD_DESCRIPTION` por método

### ✅ Fase 5 — Pokédex Cobblemon (Ferramenta 2)

1. Lista paginada (24 por página) com filtro por geração (I-IX) e tipo
2. Busca por substring no nome
3. **`PokemonCard`** — sprite, número, nome, tipos; gradiente sutil por tipo primário
4. **`PokemonDetailDialog`** — Modal shadcn com:
   - Header: sprite oficial + nome + tipos + geração + flavor text PT/EN
   - **`StatsBars`** — 6 stats em Progress horizontais coloridas + total
   - **`SpawnCard`** — bucket colorido, peso visual, biomas, contexto físico, horário
   - **`EvolutionTree`** — fluxograma com setas, mescla PokéAPI + overrides Cobblemon, mostra "Notas Cobblemon" no rodapé

---

## ⏳ Fase 6 — Supabase + Auth + Teams (Ferramenta 3, parte 1)

1. Criar projeto Supabase (manual pelo usuário) → rodar `supabase/schema.sql` (cópia literal do cobble.md):
   ```sql
   -- teams (id uuid PK, user_id uuid FK auth.users, name text, created_at)
   -- team_members (id bigint PK, team_id uuid FK CASCADE, pokemon_name text, slot_number int 1-6, unique(team_id, slot_number))
   -- RLS habilitado em ambas, policies por auth.uid()
   ```
2. `npm install @supabase/ssr @supabase/supabase-js`
3. **`lib/supabase/client.ts`** — `createBrowserClient` para Client Components
4. **`lib/supabase/server.ts`** — `createServerClient` lendo cookies
5. **`src/proxy.ts`** (Next 16 renomeou `middleware` para `proxy`) — refresh de sessão Supabase a cada request
6. **`/login` page** — Magic Link (UI mínima)
7. **Demo mode** — se `NEXT_PUBLIC_SUPABASE_URL` ausente → bypass de auth + usa mocks em localStorage
8. **`/teams` page**:
   - Grid de 6 slots (`PartySlot`) clicáveis → `Popover` com `Command` busca PokéAPI
   - Server Action `saveTeam(name, members[])` com transação `teams` + `team_members`
   - Lista de times salvos com delete (cascade)
9. **`TeamAnalysis`** — agrega tipos da party, soma vulnerabilidades, avisos
   ("3 fracos contra Água", "boa cobertura contra Aço")

## ⏳ Fase 7 — Estrategista IA (Ferramenta 3, parte 2)

1. **`app/api/recommend/route.ts`** (POST):
   - Recebe `{ teamMembers: PokemonSummary[6], enemy: { type, name?, role } }`
   - Valida com **Zod**
   - Monta prompt estruturado (`lib/ai/prompt.ts`) com stats + vulnerabilidades + biomas
   - Chama OpenRouter `deepseek/deepseek-v3` com streaming
   - Retorna markdown via `text/event-stream`
2. **`AIRecommendPanel`** — input do inimigo (gym leader, tipo, boss customizado) + botão "Analisar"
3. Animação "Análise Inteligente da Equipe" (Framer Motion + skeleton pulse) durante stream
4. Render via `react-markdown` + `remark-gfm`
5. Saída esperada da IA:
   - Ajustes de moveset por Pokémon atual
   - Qual abrir no combate
   - 1-2 sugestões de Pokémon selvagens substitutos (com biomas de spawn do mod)

## ⏳ Fase 8 — Configurações + Seed (Ferramenta 4)

1. Form em `Tabs`: `Supabase` (URL + anon key) | `OpenRouter` (API key)
2. Persistência em **localStorage** (com aviso de segurança) ou fallback `.env`
3. Indicador de status (verde/vermelho) por serviço
4. Botão **"Popular dados mock"** → Server Action insere 3 times de exemplo
5. Botão **"Limpar todos os times"** com confirmação

## ⏳ Fase 9 — Polish

- Loading states (Suspense + skeletons shadcn)
- Toasts (`sonner`) para save/delete/erros
- Empty states em cada ferramenta
- Responsividade mobile completa
- README com setup passo a passo final
- Vercel-ready (envs documentadas)

---

## Decisões arquiteturais

- **TanStack Query** cuida só de **reads do client** (PokéAPI, lista de times via hidratação).
  **Mutations** ficam em **Server Actions** + `revalidatePath`/`updateTag` —
  invalida cache do Query via `invalidateQueries` no `onSuccess`.
- **Demo mode** é flag derivada de `!!process.env.NEXT_PUBLIC_SUPABASE_URL` no server
  e `useDemoMode()` no client; toda chamada Supabase passa por wrapper que retorna mock se demo.
- **Matriz de tipos** hardcoded — única fonte de verdade para Versus *e* TeamAnalysis.
- **Cobblemon data** — JSON curado, não scraping. Começo pequeno (60 Pokémon),
  usuário pode expandir editando o JSON.
- **Sem testes automatizados** nesta entrega — não está no brief, foco em funcional.
- **Next 16 specifics**:
  - `params` agora é `Promise<...>` (síncrono removido)
  - `middleware` foi renomeado para `proxy` (será relevante na Fase 6)
  - Turbopack default em `dev` e `build`
  - `revalidateTag` requer 2º arg (`cacheLife` profile)
  - `next lint` removido; usar ESLint CLI direto

## Decisões de UX/UI

- **Dark mode forçado** (tema gamer/retro-moderno)
- **Tons OKLCH** em vez de hex — gradação mais natural
- **18 cores de tipo** como CSS vars consumidas via `style={{}}` ou `var(--color-type-fire)`
- **`pixel-border`** — sombra dupla inset+outline pra dar leve toque pixelado/retro
- **`glow-primary`** — outline + drop shadow colorido pra cards hover
- **Framer Motion** nos lugares certos: pill da sidebar (`layoutId`), barras de stat (delay escalonado),
  resultado de eficácia (slide+fade), cards do dashboard (hover lift)

## O que NÃO entra no escopo

- Sistema de battles real (só análise estratégica)
- Editor de movesets (IA sugere, mas não há persistência de moves no schema)
- Multiplayer/compartilhamento de times
- PWA/offline
- i18n completo (PT-BR hardcoded)

---

## Status atual (entrega Fases 1-3)

| Item                                | Status |
|-------------------------------------|--------|
| Scaffold Next.js 16 + Tailwind v4   | ✅     |
| 14 componentes shadcn               | ✅     |
| Tema dark gamer + 18 vars de tipo   | ✅     |
| Sidebar responsiva + dashboard      | ✅     |
| Versus: calculadora + matriz 18×18  | ✅     |
| PokéAPI client + React Query        | ✅     |
| Pokédex: lista, filtros, dialog     | ✅     |
| Stats bars + Spawn card + Evolution | ✅     |
| Dados Cobblemon curados (60 + 15)   | ✅     |
| `npx tsc --noEmit`                  | ✅ limpo |
| `npm run build`                     | ✅ limpo (4 rotas estáticas) |
| Smoke test (curl /, /versus, /pokedex) | ✅ 200 |

## Para rodar

```bash
cd cobblemon-hub
npm install   # já rodado
npm run dev
# abre http://localhost:3000
```

## Próximo passo

**Fase 6** (Supabase + auth + persistência de times) precisa de:

1. URL + anon key de um projeto Supabase (ou bypass via demo mode)
2. SQL do `cobble.md` rodado no SQL Editor do Supabase
3. Decidir se a auth será Magic Link (mais simples) ou email+senha
