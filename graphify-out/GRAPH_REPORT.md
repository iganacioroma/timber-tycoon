# Graph Report - timber-tycoon  (2026-12-14)

## Corpus Check
- 25 files · ~41,488 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 512 nodes · 1217 edges · 25 communities (14 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `02a3d0f5`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Game.ts
- models.ts
- .updatePlayer
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- Game
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- playtest.cjs
- .dust
- tr
- .applyUpgrades
- .build
- .update
- .constructor
- .updateTrucks
- .depositAt

## God Nodes (most connected - your core abstractions)
1. `Game` - 101 edges
2. `GameStateImpl` - 40 edges
3. `tr()` - 34 edges
4. `box()` - 31 edges
5. `HUD` - 21 edges
6. `effectText()` - 20 edges
7. `SoundImpl` - 20 edges
8. `shadowAll()` - 18 edges
9. `start()` - 17 edges
10. `fmt()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `axeDamage()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `cartSpeed()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `sawMouths()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `truckCount()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (25 total, 11 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.05
Nodes (53): carryCapacity(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterInterval(), harvesterLoad() (+45 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - ".updatePlayer"
Cohesion: 0.22
Nodes (4): axeDamage(), axeSwingSeconds(), cartSpeed(), dist2D()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.07
Nodes (15): MissionId, perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks() (+7 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.06
Nodes (10): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD, DeviceType, deviceType() (+2 more)

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.22
Nodes (8): 🎮 CrazyGames (versión aparte, con anuncios), 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), Las 6 mejoras (se compran en el piso y se ven en el mapa), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

### Community 14 - "deploy.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

### Community 16 - "playtest.cjs"
Cohesion: 0.31
Nodes (6): botStep(), { chromium }, fs, levelOf(), pickPurchase(), steer()

### Community 18 - "tr"
Cohesion: 0.07
Nodes (34): BALANCE, companyStage(), LookNeed, plankValue(), saleGoal(), Lang, lang, listeners (+26 more)

### Community 19 - ".applyUpgrades"
Cohesion: 0.17
Nodes (7): beltLength(), harvesterCount(), sawMouths(), storageTier(), truckCount(), truckTripSeconds(), toolName()

### Community 20 - ".build"
Cohesion: 0.22
Nodes (6): treeCount(), worldSize(), disposeTree(), mergeStatic(), zoneLayout(), makeArrow()

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `Game.ts`, `models.ts`, `.updatePlayer`, `CrazySDKImpl`, `.dust`, `tr`, `.applyUpgrades`, `.build`, `.update`, `.updateTrucks`, `.depositAt`?**
  _High betweenness centrality (0.200) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05336538461538461 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09084556254367575 - nodes in this community are weakly interconnected._
- **Why does `GameStateImpl` connect `GameStateImpl` to `Game.ts`, `tr`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09333333333333334 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.07256894049346879 - nodes in this community are weakly interconnected._