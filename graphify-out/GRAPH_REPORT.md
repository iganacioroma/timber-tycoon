# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~60,863 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 764 nodes · 1810 edges · 34 communities (23 shown, 11 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 24 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c68852ab`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- three/Game.ts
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
- config/balance.ts
- HUD
- HUD.ts
- GameState.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- HUD
- save.ts
- SoundImpl
- compilerOptions
- .updateWindow
- .updateDiners
- .newCar
- Joystick
- pizza-empire/README.md
- .constructor

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 89 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `box()` - 24 edges
7. `SoundImpl` - 20 edges
8. `effectText()` - 20 edges
9. `HUD` - 18 edges
10. `shadowAll()` - 18 edges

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

## Communities (34 total, 11 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.07
Nodes (26): CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText, GroundLog, HarvesterBot (+18 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (47): treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk(), mergeStatic(), zoneLayout(), box() (+39 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (10): axeSwingSeconds(), streakMult(), territoryInfo(), treeHp(), truckModel(), tr(), zoneName(), dist2D() (+2 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.09
Nodes (15): MissionId, perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks() (+7 more)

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

### Community 17 - "config/balance.ts"
Cohesion: 0.10
Nodes (31): axeDamage(), beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds() (+23 more)

### Community 18 - "HUD"
Cohesion: 0.13
Nodes (9): start(), rewardGold(), updateAdButton(), fmt(), ActiveOrder, OrderOffer, HUD, open() (+1 more)

### Community 19 - "HUD.ts"
Cohesion: 0.21
Nodes (11): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), stageName(), T (+3 more)

### Community 20 - "GameState.ts"
Cohesion: 0.13
Nodes (12): BALANCE, LookNeed, missionsFor(), todayKey(), ZONE_COUNT, zoneCost(), Bridge, CrazySDK (+4 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.10
Nodes (39): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+31 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.05
Nodes (38): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR, CONVEYOR_Y (+30 more)

### Community 24 - "HUD"
Cohesion: 0.13
Nodes (5): cityCostMult(), cityIncomeMult(), render(), fmt(), HUD

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (7): PadId, SAVE_KEY, HudCallbacks, game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".updateWindow"
Cohesion: 0.16
Nodes (10): dist2(), idxSeed(), moveTo(), syncCarry(), syncRaw(), syncStack(), animatePerson(), makePizzaBox() (+2 more)

### Community 29 - ".updateDiners"
Cohesion: 0.15
Nodes (7): patience(), walk(), randomHair(), randomShirt(), makeBubble(), makePatienceBar(), setPatience()

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.416) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `src/Game.ts`, `src/models.ts`, `HUD`, `save.ts`, `.updateWindow`, `.updateDiners`, `.newCar`, `Joystick`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07229832572298325 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `models.ts`, `config/balance.ts`, `HUD`, `GameState.ts`?**
  _High betweenness centrality (0.126) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.0748462064251538 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._