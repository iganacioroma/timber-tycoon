# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~47,091 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 645 nodes · 1468 edges · 33 communities (23 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 17 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `08b4c6a0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- tr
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
- i18n.ts
- src/Game.ts
- Game
- src/models.ts
- src/balance.ts
- HUD
- CrazySDK.ts
- SoundImpl
- compilerOptions
- .constructor
- .buy
- fmt
- Joystick
- pizza-empire/README.md

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 38 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `shadowAll()` - 18 edges
9. `mat()` - 17 edges
10. `HUD` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `syncStack()` --calls--> `makePizzaBox()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `render()` --calls--> `perkInfo()`  [EXTRACTED]
  src/ui/HUD.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (33 total, 10 thin omitted)

### Community 0 - "tr"
Cohesion: 0.22
Nodes (7): companyStage(), plankValue(), saleGoal(), sawValueMult(), stageName(), territoryName(), tr()

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (50): beltLength(), shirtColor(), storageTier(), treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk() (+42 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (11): axeSwingSeconds(), harvesterSpeed(), territoryInfo(), treeHp(), truckModel(), toolName(), upgradeName(), zoneName() (+3 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.09
Nodes (14): MissionId, perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks() (+6 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "GameState.ts"
Cohesion: 0.19
Nodes (11): BALANCE, COMPANY_STAGES, LookNeed, PERK_IDS, ZONE_COUNT, Bridge, CrazySDK, GameState (+3 more)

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
Cohesion: 0.06
Nodes (54): axeDamage(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+46 more)

### Community 18 - "HUD"
Cohesion: 0.19
Nodes (5): HUD, open(), render(), open(), render()

### Community 19 - "i18n.ts"
Cohesion: 0.25
Nodes (6): Lang, lang, listeners, onLangChange(), setLang(), T

### Community 20 - "src/Game.ts"
Cohesion: 0.09
Nodes (22): PadId, SAVE_KEY, BOUNDS, Box2, CAM_OFFSET, checkerFloor(), Customer, EXIT (+14 more)

### Community 21 - "Game"
Cohesion: 0.14
Nodes (7): dist2(), Game, idxSeed(), lerpAngle(), moveTo(), syncStack(), animatePerson()

### Community 22 - "src/models.ts"
Cohesion: 0.17
Nodes (23): randomHair(), randomShirt(), box(), boxGeo, C, cyl(), makeBuilding(), makeCounter() (+15 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.11
Nodes (17): CAMERA, CITIES, CITY_MULT_STEP, COUNTER, COUNTER_AT, CUSTOMER, EFFECTS, FIRST_MINUTE (+9 more)

### Community 24 - "HUD"
Cohesion: 0.19
Nodes (3): cityCostMult(), fmt(), HUD

### Community 25 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 30 - "fmt"
Cohesion: 0.32
Nodes (4): start(), rewardGold(), updateAdButton(), fmt()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `src/Game.ts`, `src/models.ts`, `models.ts`?**
  _High betweenness centrality (0.344) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06526806526806526 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `tr`, `models.ts`, `GameState.ts`, `three/Game.ts`, `fmt`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.07394366197183098 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `src/Game.ts`, `src/models.ts`, `HUD`, `.buy`, `Joystick`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._