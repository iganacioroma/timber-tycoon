# Graph Report - timber-tycoon  (2026-12-02)

## Corpus Check
- 23 files · ~25,126 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 389 nodes · 886 edges · 17 communities (11 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1b7a6040`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Game.ts
- models.ts
- Game
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- HUD.ts
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- PadMesh

## God Nodes (most connected - your core abstractions)
1. `Game` - 67 edges
2. `box()` - 27 edges
3. `GameStateImpl` - 20 edges
4. `SoundImpl` - 20 edges
5. `effectText()` - 18 edges
6. `tr()` - 16 edges
7. `shadowAll()` - 16 edges
8. `mat()` - 14 edges
9. `cyl()` - 13 edges
10. `CrazySDKImpl` - 13 edges

## Surprising Connections (you probably didn't know these)
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `start()` --calls--> `tr()`  [EXTRACTED]
  src/main.ts → src/i18n.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts
- `freshSave()` --calls--> `zeroLevels()`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (17 total, 6 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.06
Nodes (54): axeDamage(), beltLength(), carryCapacity(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterInterval() (+46 more)

### Community 1 - "models.ts"
Cohesion: 0.08
Nodes (42): treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk(), mergeStatic(), zoneLayout(), box() (+34 more)

### Community 2 - "Game"
Cohesion: 0.12
Nodes (5): axeSwingSeconds(), truckModel(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.10
Nodes (21): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+13 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.17
Nodes (6): UpgradeId, zeroLevels(), zoneCost(), freshSave(), GameStateImpl, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "HUD.ts"
Cohesion: 0.05
Nodes (30): BALANCE, COMPANY_STAGES, companyStage(), saleGoal(), upgradeCost(), ZONE_COUNT, Lang, lang (+22 more)

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.22
Nodes (8): 🎮 CrazyGames (versión aparte, con anuncios), 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), Las 6 mejoras (se compran en el piso y se ven en el mapa), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

### Community 14 - "deploy.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `HUD.ts`, `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.177) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06398730830248546 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08432539682539683 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `HUD.ts`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.11818181818181818 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10276679841897234 - nodes in this community are weakly interconnected._