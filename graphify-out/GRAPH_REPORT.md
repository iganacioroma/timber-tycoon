# Graph Report - timber-tycoon  (2026-12-02)

## Corpus Check
- 24 files · ~37,782 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 479 nodes · 1144 edges · 21 communities (15 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `11e01db0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- balance.ts
- models.ts
- Game
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- GameState.ts
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- playtest.cjs
- Game.ts
- HUD
- HUD.ts
- missionsFor

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `GameStateImpl` - 33 edges
3. `box()` - 31 edges
4. `tr()` - 29 edges
5. `effectText()` - 20 edges
6. `SoundImpl` - 20 edges
7. `shadowAll()` - 18 edges
8. `HUD` - 17 edges
9. `mat()` - 17 edges
10. `cyl()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `carryCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `storageCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `render()` --calls--> `perkInfo()`  [EXTRACTED]
  src/ui/HUD.ts → src/config/balance.ts
- `effectText()` --calls--> `truckCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (21 total, 6 thin omitted)

### Community 0 - "balance.ts"
Cohesion: 0.10
Nodes (27): axeDamage(), beltLength(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+19 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (48): territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk(), mergeStatic(), zoneLayout() (+40 more)

### Community 2 - "Game"
Cohesion: 0.08
Nodes (10): axeSwingSeconds(), storageCapacity(), treeHp(), truckCapacity(), truckModel(), tr(), zoneName(), dist2D() (+2 more)

### Community 3 - "package.json"
Cohesion: 0.10
Nodes (22): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.11
Nodes (9): PerkId, upgradeCost(), UpgradeId, zeroLevels(), zeroPerks(), freshSave(), GameStateImpl, SaveData (+1 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "GameState.ts"
Cohesion: 0.14
Nodes (16): BALANCE, COMPANY_STAGES, LookNeed, MissionId, perkCost(), perkInfo(), saleGoal(), ZONE_COUNT (+8 more)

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

### Community 17 - "Game.ts"
Cohesion: 0.07
Nodes (28): carryCapacity(), toolTier(), CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText (+20 more)

### Community 18 - "HUD"
Cohesion: 0.08
Nodes (12): setLang(), start(), rewardGold(), updateAdButton(), ActiveOrder, OrderOffer, HUD, open() (+4 more)

### Community 19 - "HUD.ts"
Cohesion: 0.17
Nodes (11): companyStage(), Lang, lang, listeners, onLangChange(), stageName(), T, territoryName() (+3 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `balance.ts`, `models.ts`, `GameState.ts`, `Game.ts`, `HUD`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Should `balance.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10338680926916222 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07027027027027027 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `GameState.ts`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.07811921510551648 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09782608695652174 - nodes in this community are weakly interconnected._