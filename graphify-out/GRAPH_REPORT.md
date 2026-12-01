# Graph Report - timber-tycoon  (2026-12-01)

## Corpus Check
- 23 files · ~17,798 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 324 nodes · 680 edges · 16 communities (11 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 4 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `690ad9ec`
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
- start
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts

## God Nodes (most connected - your core abstractions)
1. `Game` - 48 edges
2. `SoundImpl` - 19 edges
3. `GameStateImpl` - 18 edges
4. `box()` - 18 edges
5. `tr()` - 13 edges
6. `UpgradeId` - 11 edges
7. `start()` - 11 edges
8. `CrazySDKImpl` - 11 edges
9. `effectText()` - 11 edges
10. `HUD` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `effectText()` --calls--> `axeDamage()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `truckCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `start()` --calls--> `tr()`  [EXTRACTED]
  src/main.ts → src/i18n.ts

## Import Cycles
- None detected.

## Communities (16 total, 5 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.07
Nodes (48): BALANCE, beltLength(), carryCapacity(), COMPANY_STAGES, companyStage(), harvesterInterval(), plankValue(), saleGoal() (+40 more)

### Community 1 - "models.ts"
Cohesion: 0.10
Nodes (34): territoryInfo(), treeCount(), treeHp(), truckTripSeconds(), worldSize(), disposeTree(), mergeStatic(), box() (+26 more)

### Community 2 - "Game"
Cohesion: 0.12
Nodes (7): axeDamage(), axeSwingSeconds(), truckCapacity(), truckModel(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.10
Nodes (21): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+13 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.20
Nodes (4): UpgradeId, freshSave(), GameStateImpl, SaveData

### Community 6 - "CrazySDKImpl"
Cohesion: 0.09
Nodes (7): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDK, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "start"
Cohesion: 0.13
Nodes (7): onLangChange(), setLang(), start(), rewardGold(), updateAdButton(), HUD, HUDHandlers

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
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `Game.ts`, `start`, `models.ts`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07163461538461538 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09898242368177614 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `Game.ts`?**
  _High betweenness centrality (0.088) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.12435897435897436 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10276679841897234 - nodes in this community are weakly interconnected._