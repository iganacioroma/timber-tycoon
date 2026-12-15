# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~49,201 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 668 nodes · 1537 edges · 31 communities (21 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 19 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a966500f`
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
- HUD.ts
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
- save.ts
- tr
- src/Game.ts
- Game
- src/balance.ts
- GameState.ts
- .updateLabels
- SoundImpl
- compilerOptions
- hud.ts
- Joystick
- pizza-empire/README.md

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 46 edges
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
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `storageCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (31 total, 10 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.07
Nodes (28): CHAIN_IDS, storageTier(), UPGRADE_IDS, CASH_SPOTS, CashPile, chipGeo, Feeder, FloatText (+20 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (50): beltLength(), shirtColor(), territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk() (+42 more)

### Community 2 - "Game"
Cohesion: 0.08
Nodes (8): axeDamage(), axeSwingSeconds(), harvesterSpeed(), treeHp(), chainTier(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.10
Nodes (13): MissionId, perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks() (+5 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (6): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "HUD.ts"
Cohesion: 0.16
Nodes (15): COMPANY_STAGES, companyStage(), PERK_IDS, saleGoal(), Lang, lang, listeners, onLangChange() (+7 more)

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
Cohesion: 0.18
Nodes (19): carryCapacity(), cartSpeed(), exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterInterval(), harvesterLoad() (+11 more)

### Community 18 - "HUD"
Cohesion: 0.10
Nodes (9): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render() (+1 more)

### Community 19 - "save.ts"
Cohesion: 0.28
Nodes (5): PadId, SAVE_KEY, game, Save, SaveData

### Community 20 - "tr"
Cohesion: 0.14
Nodes (7): plankValue(), sawValueMult(), storageCapacity(), truckModel(), toolName(), tr(), upgradeName()

### Community 21 - "src/Game.ts"
Cohesion: 0.10
Nodes (19): BOUNDS, Box2, CAM_OFFSET, checkerFloor(), Customer, Diner, EXIT, HAIRS (+11 more)

### Community 22 - "Game"
Cohesion: 0.06
Nodes (39): cityIncomeMult(), dist2(), Game, idxSeed(), moveTo(), randomHair(), randomShirt(), syncStack() (+31 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.09
Nodes (21): CAMERA, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER, COUNTER_AT, CUSTOMER, DINING (+13 more)

### Community 24 - "GameState.ts"
Cohesion: 0.13
Nodes (12): BALANCE, LookNeed, missionsFor(), todayKey(), ZONE_COUNT, zoneCost(), Bridge, CrazySDK (+4 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `Game`?**
  _High betweenness centrality (0.364) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06896551724137931 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `models.ts`, `config/balance.ts`, `HUD`, `tr`, `GameState.ts`, `.updateLabels`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06912280701754386 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `src/Game.ts`, `Joystick`?**
  _High betweenness centrality (0.077) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.0847457627118644 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._