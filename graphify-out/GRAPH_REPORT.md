# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 40 files · ~64,346 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .glb 7, (none) 1)

## Summary
- 811 nodes · 1932 edges · 37 communities (23 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `12a3cdcc`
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
- Game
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
- HUD.ts
- kenney.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- HUD
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- Joystick
- pizza-empire/README.md
- HUD
- GameState.ts

## God Nodes (most connected - your core abstractions)
1. `Game` - 100 edges
2. `Game` - 93 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `box()` - 31 edges
6. `tr()` - 29 edges
7. `shadowAll()` - 24 edges
8. `cyl()` - 22 edges
9. `HUD` - 20 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `lowWall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (37 total, 14 thin omitted)

### Community 0 - "config/balance.ts"
Cohesion: 0.11
Nodes (28): axeDamage(), beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds() (+20 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.06
Nodes (18): axeSwingSeconds(), storageCapacity(), streakMult(), territoryInfo(), toolTier(), treeHp(), truckModel(), truckTripSeconds() (+10 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.12
Nodes (8): perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, GameStateImpl, SaveData, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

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
Cohesion: 0.21
Nodes (8): { chromium }, minutes, botStep(), { chromium }, fs, levelOf(), pickPurchase(), steer()

### Community 17 - "three/Game.ts"
Cohesion: 0.07
Nodes (28): ActiveOrder, CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText, GroundLog (+20 more)

### Community 18 - "HUD"
Cohesion: 0.09
Nodes (9): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render() (+1 more)

### Community 19 - "HUD.ts"
Cohesion: 0.13
Nodes (18): BALANCE, companyStage(), plankValue(), saleGoal(), sawValueMult(), Lang, lang, listeners (+10 more)

### Community 20 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (25): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+17 more)

### Community 22 - "src/models.ts"
Cohesion: 0.09
Nodes (50): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+42 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (44): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult(), CONVEYOR (+36 more)

### Community 25 - "save.ts"
Cohesion: 0.19
Nodes (8): PadId, SAVE_KEY, HudCallbacks, preload(), game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.15
Nodes (7): dist2(), walk(), idxSeed(), moveTo(), syncStack(), animatePerson(), makePizzaBox()

### Community 29 - ".updateDiners"
Cohesion: 0.19
Nodes (8): cityIncomeMult(), patience(), pick(), randomHair(), randomShirt(), makeBubble(), makePatienceBar(), setPatience()

### Community 35 - "GameState.ts"
Cohesion: 0.15
Nodes (12): LookNeed, MissionId, missionsFor(), todayKey(), zeroLevels(), zeroPerks(), ZONE_COUNT, zoneCost() (+4 more)

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `models.ts`, `three/Game.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.427) - this node is a cross-community bridge._
- **Should `config/balance.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11494252873563218 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `src/Game.ts`, `src/models.ts`, `HUD`, `save.ts`, `.update`, `.updateDiners`, `.viaPartition`, `Joystick`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `config/balance.ts`, `models.ts`, `three/Game.ts`, `HUD`, `HUD.ts`?**
  _High betweenness centrality (0.120) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.059211803533294506 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._