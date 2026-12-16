# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 40 files · ~66,533 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 8 file(s) not represented in the graph (top: .glb 7, (none) 1)

## Summary
- 825 nodes · 1971 edges · 38 communities (26 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 29 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6442adb1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .updateChain
- three/models.ts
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
- src/main.ts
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
- config/balance.ts
- tr
- pizza-empire/README.md
- HUD
- .constructor

## God Nodes (most connected - your core abstractions)
1. `Game` - 102 edges
2. `Game` - 93 edges
3. `box()` - 35 edges
4. `GameStateImpl` - 33 edges
5. `box()` - 31 edges
6. `tr()` - 29 edges
7. `shadowAll()` - 26 edges
8. `cyl()` - 22 edges
9. `HUD` - 21 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (38 total, 12 thin omitted)

### Community 0 - ".updateChain"
Cohesion: 0.10
Nodes (17): exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterLoad(), paperCraftSeconds(), paperValueFrac(), plankValue() (+9 more)

### Community 1 - "three/models.ts"
Cohesion: 0.07
Nodes (48): territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk(), mergeStatic(), zoneLayout() (+40 more)

### Community 2 - "Game"
Cohesion: 0.08
Nodes (12): axeDamage(), axeSwingSeconds(), cartSpeed(), harvesterInterval(), harvesterSpeed(), sawProcessSeconds(), streakMult(), treeHp() (+4 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.13
Nodes (4): PerkId, UpgradeId, GameStateImpl, SaveData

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
Nodes (31): carryCapacity(), toolTier(), toolName(), upgradeName(), zoneName(), CASH_SPOTS, CashPile, chipGeo (+23 more)

### Community 18 - "HUD"
Cohesion: 0.15
Nodes (7): ActiveOrder, OrderOffer, HUD, open(), render(), open(), render()

### Community 19 - "src/main.ts"
Cohesion: 0.15
Nodes (10): BALANCE, start(), rewardGold(), updateAdButton(), Bridge, CrazySDK, fmt(), GameState (+2 more)

### Community 20 - "kenney.ts"
Cohesion: 0.11
Nodes (8): BUILDINGS, cache, FILES, get(), KenneyId, preload(), ready(), game

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (26): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+18 more)

### Community 22 - "src/models.ts"
Cohesion: 0.08
Nodes (54): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+46 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (44): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR, CONVEYOR_Y (+36 more)

### Community 24 - "HUD"
Cohesion: 0.16
Nodes (3): cityIncomeMult(), pick(), syncCarry()

### Community 25 - "save.ts"
Cohesion: 0.24
Nodes (7): MUSIC, PadId, SAVE_KEY, HudCallbacks, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.21
Nodes (7): dist2(), walk(), idxSeed(), moveTo(), syncStack(), animatePerson(), makePizzaBox()

### Community 29 - ".updateDiners"
Cohesion: 0.17
Nodes (6): patience(), randomHair(), randomShirt(), makeBubble(), makePatienceBar(), setPatience()

### Community 30 - "config/balance.ts"
Cohesion: 0.13
Nodes (22): beltLength(), CHAIN_IDS, COMPANY_STAGES, LookNeed, MissionId, missionsFor(), PERK_IDS, perkCost() (+14 more)

### Community 31 - "tr"
Cohesion: 0.24
Nodes (11): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+3 more)

### Community 33 - "HUD"
Cohesion: 0.13
Nodes (4): cityCostMult(), render(), fmt(), HUD

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/models.ts`, `three/Game.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.429) - this node is a cross-community bridge._
- **Should `.updateChain` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `.update`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `HUD`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06645569620253164 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `.updateChain`, `three/Game.ts`, `src/main.ts`, `three/models.ts`?**
  _High betweenness centrality (0.118) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.08038075092543628 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._