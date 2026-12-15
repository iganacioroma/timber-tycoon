# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~57,333 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 735 nodes · 1730 edges · 31 communities (21 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e471553f`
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
- missionsFor
- Joystick
- pizza-empire/README.md

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 76 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `box()` - 20 edges
7. `SoundImpl` - 20 edges
8. `effectText()` - 20 edges
9. `shadowAll()` - 18 edges
10. `HUD` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `lowWall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `syncRaw()` --calls--> `makeRawPizza()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (31 total, 10 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.07
Nodes (28): ActiveOrder, CASH_SPOTS, CashPile, chainTier(), chipGeo, Feeder, FloatText, GroundLog (+20 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.06
Nodes (24): axeDamage(), axeSwingSeconds(), furnitureValueMult(), harvesterLoad(), paperValueFrac(), plankValue(), shipCapacity(), storageCapacity() (+16 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.13
Nodes (6): PerkId, upgradeCost(), UpgradeId, GameStateImpl, SaveData, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.06
Nodes (13): cityIncomeMult(), dist2(), Game, patience(), walk(), idxSeed(), moveTo(), syncStack() (+5 more)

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
Cohesion: 0.11
Nodes (25): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), harvesterCount() (+17 more)

### Community 18 - "HUD"
Cohesion: 0.09
Nodes (9): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render() (+1 more)

### Community 19 - "HUD.ts"
Cohesion: 0.24
Nodes (10): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+2 more)

### Community 20 - "GameState.ts"
Cohesion: 0.15
Nodes (15): BALANCE, LookNeed, MissionId, perkCost(), perkInfo(), zeroLevels(), zeroPerks(), ZONE_COUNT (+7 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (27): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+19 more)

### Community 22 - "src/models.ts"
Cohesion: 0.09
Nodes (41): lowWall(), sign(), wall(), syncCarry(), box(), boxGeo, bubbleTex, C (+33 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.06
Nodes (32): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER (+24 more)

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (7): PadId, SAVE_KEY, HudCallbacks, game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.404) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07142857142857142 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `models.ts`, `config/balance.ts`, `HUD`, `GameState.ts`, `src/main.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `src/Game.ts`, `src/models.ts`, `Joystick`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.05728625822083766 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._