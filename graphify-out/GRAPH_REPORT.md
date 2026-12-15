# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~51,583 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 688 nodes · 1582 edges · 32 communities (23 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d06ef261`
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
- src/main.ts
- save.ts
- SoundImpl
- compilerOptions
- plankValue
- hud.ts
- Joystick
- pizza-empire/README.md

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 55 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `shadowAll()` - 18 edges
9. `HUD` - 17 edges
10. `mat()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `syncStack()` --calls--> `makePizzaBox()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (32 total, 9 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.07
Nodes (26): CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText, GroundLog, HarvesterBot (+18 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (41): mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo, makeArrow() (+33 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (13): axeDamage(), axeSwingSeconds(), storageCapacity(), territoryInfo(), treeHp(), tr(), zoneName(), disposeTree() (+5 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.12
Nodes (5): PerkId, UpgradeId, GameStateImpl, SaveData, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.07
Nodes (16): cityCostMult(), cityIncomeMult(), dist2(), Game, idxSeed(), lerpAngle(), moveTo(), randomHair() (+8 more)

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
Cohesion: 0.09
Nodes (30): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), harvesterCount() (+22 more)

### Community 18 - "HUD"
Cohesion: 0.09
Nodes (10): setLang(), start(), rewardGold(), updateAdButton(), HUD, open(), render(), open() (+2 more)

### Community 19 - "HUD.ts"
Cohesion: 0.17
Nodes (14): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), stageName(), T (+6 more)

### Community 20 - "GameState.ts"
Cohesion: 0.14
Nodes (15): LookNeed, MissionId, missionsFor(), perkCost(), perkInfo(), todayKey(), upgradeCost(), zeroLevels() (+7 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.11
Nodes (18): BOUNDS, Box2, CAM_OFFSET, Cashier, Customer, Diner, EXIT, HAIRS (+10 more)

### Community 22 - "src/models.ts"
Cohesion: 0.12
Nodes (30): checkerFloor(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+22 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.08
Nodes (24): CAMERA, CASHIER, CITIES, CITY_MULT_STEP, COUNTER, COUNTER_AT, CUSTOMER, DINING (+16 more)

### Community 24 - "src/main.ts"
Cohesion: 0.26
Nodes (5): BALANCE, Bridge, GameState, Sound, Joystick

### Community 25 - "save.ts"
Cohesion: 0.28
Nodes (5): PadId, SAVE_KEY, game, Save, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - "plankValue"
Cohesion: 0.33
Nodes (4): furnitureValueMult(), paperValueFrac(), plankValue(), sawValueMult()

## Knowledge Gaps
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.379) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `models.ts`, `config/balance.ts`, `HUD`, `src/main.ts`, `plankValue`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09220779220779221 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `src/Game.ts`, `src/models.ts`, `Joystick`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.06593406593406594 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._