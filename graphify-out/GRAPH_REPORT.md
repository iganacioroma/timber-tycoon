# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~61,701 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 774 nodes · 1763 edges · 41 communities (23 shown, 18 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bb83d88f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .applyUpgrades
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
- src/main.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- HUD
- save.ts
- SoundImpl
- compilerOptions
- .updateWindow
- .updateDiners
- CrazySDK.ts
- Joystick
- pizza-empire/README.md
- HUD
- .constructor
- .updatePads
- .buildShop
- .looksModal
- .applyLook
- PadMesh

## God Nodes (most connected - your core abstractions)
1. `Game` - 94 edges
2. `Game` - 93 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `HUD` - 19 edges
9. `shadowAll()` - 18 edges
10. `box()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `render()` --calls--> `fmt()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (41 total, 18 thin omitted)

### Community 0 - ".applyUpgrades"
Cohesion: 0.14
Nodes (8): territoryInfo(), truckTripSeconds(), disposeTree(), mergeStatic(), zoneLayout(), makeArrow(), makeMountain(), makeTruck()

### Community 1 - "models.ts"
Cohesion: 0.12
Nodes (36): mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo, makeBelt() (+28 more)

### Community 2 - "Game"
Cohesion: 0.10
Nodes (8): axeDamage(), axeSwingSeconds(), treeHp(), tr(), chainTier(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.08
Nodes (20): BALANCE, LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), todayKey() (+12 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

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
Cohesion: 0.06
Nodes (58): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, companyStage(), exportBonus(), furnitureCraftSeconds(), furnitureValueMult() (+50 more)

### Community 18 - "HUD"
Cohesion: 0.13
Nodes (9): start(), rewardGold(), updateAdButton(), fmt(), ActiveOrder, OrderOffer, HUD, open() (+1 more)

### Community 19 - "HUD.ts"
Cohesion: 0.16
Nodes (14): COMPANY_STAGES, PERK_IDS, Lang, lang, listeners, onLangChange(), setLang(), stageName() (+6 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, Customer, Diner, EXIT, HAIRS (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.09
Nodes (36): box(), boxGeo, bubbleTex, C, cyl(), makeBelt(), makeBuilding(), makeBush() (+28 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.05
Nodes (40): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR, CONVEYOR_Y (+32 more)

### Community 24 - "HUD"
Cohesion: 0.13
Nodes (5): cityCostMult(), cityIncomeMult(), render(), pick(), syncCarry()

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (7): PadId, SAVE_KEY, HudCallbacks, game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".updateWindow"
Cohesion: 0.14
Nodes (4): dist2(), idxSeed(), lerpAngle(), syncStack()

### Community 29 - ".updateDiners"
Cohesion: 0.16
Nodes (5): patience(), walk(), moveTo(), randomHair(), randomShirt()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `src/Game.ts`, `src/models.ts`, `models.ts`?**
  _High betweenness centrality (0.419) - this node is a cross-community bridge._
- **Should `.applyUpgrades` be split into smaller, more focused modules?**
  _Cohesion score 0.14461538461538462 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `.buildShop`, `.viaPartition`, `src/Game.ts`, `HUD`, `save.ts`, `.updateWindow`, `.updateDiners`, `Joystick`?**
  _High betweenness centrality (0.164) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.11818181818181818 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `.applyUpgrades`, `models.ts`, `.updatePads`, `.applyLook`, `three/Game.ts`, `HUD`, `src/main.ts`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.09962406015037593 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._