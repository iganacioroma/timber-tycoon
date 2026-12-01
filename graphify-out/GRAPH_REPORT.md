# Graph Report - timber-tycoon  (2026-12-01)

## Corpus Check
- 21 files · ~16,466 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 302 nodes · 618 edges · 15 communities (11 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `edc8ea8d`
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

## God Nodes (most connected - your core abstractions)
1. `Game` - 48 edges
2. `SoundImpl` - 19 edges
3. `box()` - 18 edges
4. `GameStateImpl` - 17 edges
5. `CrazySDKImpl` - 11 edges
6. `UpgradeId` - 10 edges
7. `effectText()` - 10 edges
8. `mat()` - 10 edges
9. `shadowAll()` - 10 edges
10. `HUD` - 10 edges

## Surprising Connections (you probably didn't know these)
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `axeDamage()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts
- `effectText()` --calls--> `carryCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- None detected.

## Communities (15 total, 4 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.10
Nodes (33): beltLength(), carryCapacity(), harvesterInterval(), plankValue(), sawMouths(), sawProcessSeconds(), sawValueMult(), storageCapacity() (+25 more)

### Community 1 - "models.ts"
Cohesion: 0.11
Nodes (32): treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mergeStatic(), box(), boxGeo, C (+24 more)

### Community 2 - "Game"
Cohesion: 0.13
Nodes (5): axeDamage(), axeSwingSeconds(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.11
Nodes (20): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+12 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.24
Nodes (3): UpgradeId, freshSave(), GameStateImpl

### Community 6 - "CrazySDKImpl"
Cohesion: 0.19
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "HUD.ts"
Cohesion: 0.07
Nodes (18): BALANCE, COMPANY_STAGES, companyStage(), saleGoal(), upgradeCost(), start(), Bridge, CGAdCallbacks (+10 more)

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.22
Nodes (8): 🎮 CrazyGames, 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), Las 6 mejoras (se compran en el piso y se ven en el mapa), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

### Community 14 - "deploy.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

## Knowledge Gaps
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `HUD.ts`, `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.165) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10782241014799154 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `HUD.ts`?**
  _High betweenness centrality (0.094) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.13076923076923078 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10822510822510822 - nodes in this community are weakly interconnected._