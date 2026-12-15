# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~47,791 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 655 nodes · 1497 edges · 33 communities (21 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `660311c8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- config/balance.ts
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
- three/Game.ts
- HUD
- fmt
- Game
- src/Game.ts
- src/models.ts
- src/balance.ts
- GameState.ts
- HUD
- SoundImpl
- compilerOptions
- .updateCustomers
- syncStack
- .updateHelper
- Joystick
- pizza-empire/README.md

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 42 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `shadowAll()` - 18 edges
9. `HUD` - 17 edges
10. `mat()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `syncStack()` --calls--> `makePizzaBox()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (33 total, 12 thin omitted)

### Community 0 - "config/balance.ts"
Cohesion: 0.11
Nodes (26): carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), harvesterCount(), harvesterInterval() (+18 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (50): beltLength(), shirtColor(), territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk() (+42 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (12): axeDamage(), axeSwingSeconds(), furnitureValueMult(), paperValueFrac(), plankValue(), storageCapacity(), treeHp(), tr() (+4 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.14
Nodes (6): perkCost(), PerkId, perkInfo(), UpgradeId, GameStateImpl, SaveData

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "GameState.ts"
Cohesion: 0.16
Nodes (12): BALANCE, Lang, lang, listeners, onLangChange(), T, toolName(), upgradeName() (+4 more)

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
Cohesion: 0.21
Nodes (8): { chromium }, minutes, botStep(), { chromium }, fs, levelOf(), pickPurchase(), steer()

### Community 17 - "three/Game.ts"
Cohesion: 0.07
Nodes (29): ActiveOrder, CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText, GroundLog (+21 more)

### Community 18 - "HUD"
Cohesion: 0.09
Nodes (10): setLang(), start(), rewardGold(), updateAdButton(), HUD, open(), render(), open() (+2 more)

### Community 19 - "fmt"
Cohesion: 0.36
Nodes (5): companyStage(), saleGoal(), stageName(), territoryName(), fmt()

### Community 21 - "src/Game.ts"
Cohesion: 0.10
Nodes (19): BOUNDS, Box2, CAM_OFFSET, checkerFloor(), Customer, EXIT, HAIRS, Helper (+11 more)

### Community 22 - "src/models.ts"
Cohesion: 0.15
Nodes (26): randomHair(), randomShirt(), box(), boxGeo, C, cyl(), makeBuilding(), makeCounter() (+18 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.09
Nodes (22): CAMERA, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER, COUNTER_AT, CUSTOMER, EFFECTS (+14 more)

### Community 24 - "GameState.ts"
Cohesion: 0.13
Nodes (13): LookNeed, MissionId, missionsFor(), todayKey(), upgradeCost(), zeroLevels(), zeroPerks(), ZONE_COUNT (+5 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 30 - ".updateHelper"
Cohesion: 0.40
Nodes (4): dist2(), idxSeed(), moveTo(), animatePerson()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `src/Game.ts`, `src/models.ts`, `models.ts`?**
  _High betweenness centrality (0.353) - this node is a cross-community bridge._
- **Should `config/balance.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10591133004926108 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `config/balance.ts`, `models.ts`, `GameState.ts`, `three/Game.ts`, `HUD`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0673274094326726 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `src/Game.ts`, `src/models.ts`, `HUD`, `.updateCustomers`, `syncStack`, `.updateHelper`, `Joystick`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.07468354430379746 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._