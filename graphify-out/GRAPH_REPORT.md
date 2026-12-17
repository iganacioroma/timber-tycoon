# Graph Report - timber-tycoon  (2026-12-17)

## Corpus Check
- 44 files · ~83,467 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 43 file(s) not represented in the graph (top: .glb 26, .zip 16, (none) 1)
- WARNING: 43 of 97 files seen (44%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1011 nodes · 2399 edges · 53 communities (37 shown, 16 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `02639739`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- kenmini.ts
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
- .updateTrucks
- kenney.ts
- tr
- .applyUpgrades
- src/Game.ts
- src/models.ts
- src/balance.ts
- three/Game.ts
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- src/main.ts
- .build
- pizza-empire/README.md
- HUD
- HUD
- kaykit.ts
- .constructor
- config/balance.ts
- crazy.ts
- CrazyImpl
- box
- .constructor
- cyl
- .updatePlayer
- shadowAll
- scripts
- .buildPatio
- .navPath
- .buildDecor
- makeSign
- .spawnBoss

## God Nodes (most connected - your core abstractions)
1. `Game` - 134 edges
2. `Game` - 93 edges
3. `box()` - 63 edges
4. `shadowAll()` - 47 edges
5. `cyl()` - 43 edges
6. `GameStateImpl` - 33 edges
7. `box()` - 31 edges
8. `tr()` - 29 edges
9. `HUD` - 25 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `makePerson()` --calls--> `make()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makePerson()` --calls--> `ready()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makeTable()` --calls--> `has()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kaykit.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts

## Import Cycles
- 2-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 2-file cycle: `pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kenmini.ts`
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (53 total, 16 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.07
Nodes (8): clips, CUSTOMERS, FILES, make(), models, ready(), Rig, texCache

### Community 1 - "three/models.ts"
Cohesion: 0.08
Nodes (43): mk(), mergeStatic(), zoneLayout(), box(), boxGeo, C, cyl(), logBodyGeo (+35 more)

### Community 2 - "Game"
Cohesion: 0.09
Nodes (5): axeSwingSeconds(), chainTier(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.14
Nodes (15): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+7 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.12
Nodes (5): PerkId, UpgradeId, GameStateImpl, SaveData, Pad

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
Cohesion: 0.17
Nodes (9): { chromium }, minutes, { chromium }, botStep(), { chromium }, fs, levelOf(), pickPurchase() (+1 more)

### Community 17 - ".updateTrucks"
Cohesion: 0.19
Nodes (5): plankValue(), sawValueMult(), storageCapacity(), truckCapacity(), truckModel()

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - "tr"
Cohesion: 0.11
Nodes (18): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+10 more)

### Community 20 - ".applyUpgrades"
Cohesion: 0.13
Nodes (12): beltLength(), carryCapacity(), harvesterCount(), sawMouths(), storageTier(), toolTier(), truckCount(), truckTripSeconds() (+4 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.06
Nodes (27): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+19 more)

### Community 22 - "src/models.ts"
Cohesion: 0.10
Nodes (18): boxGeo, bubbleTex, C, KAY_CARS, makeBubble(), makePatienceBar(), makeProgressBar(), makeStation() (+10 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.03
Nodes (64): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_LOOK, CITY_LOTS (+56 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.06
Nodes (39): axeDamage(), cartSpeed(), exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterInterval(), harvesterLoad(), paperCraftSeconds() (+31 more)

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (8): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.13
Nodes (6): dist2(), idxSeed(), animatePerson(), makePlatePizza(), setPlateStack(), setProgress()

### Community 29 - ".updateDiners"
Cohesion: 0.18
Nodes (5): cityIncomeMult(), patience(), walk(), moveTo(), setPatience()

### Community 30 - "src/main.ts"
Cohesion: 0.16
Nodes (9): start(), rewardGold(), updateAdButton(), Bridge, CrazySDK, fmt(), GameState, Sound (+1 more)

### Community 31 - ".build"
Cohesion: 0.11
Nodes (12): toFloatGeo(), makeBar(), makeDirtyPlate(), makeDoughMachine(), makeDropZone(), makeFrame(), makePendant(), makeRail() (+4 more)

### Community 33 - "HUD"
Cohesion: 0.12
Nodes (3): fmtTime(), fmt(), HUD

### Community 35 - "HUD"
Cohesion: 0.20
Nodes (3): cityCostMult(), render(), pick()

### Community 37 - "kaykit.ts"
Cohesion: 0.15
Nodes (12): tileFloor(), cache, has(), mats, preload(), TEX, loadGLB(), paletteTex() (+4 more)

### Community 39 - "config/balance.ts"
Cohesion: 0.12
Nodes (24): BALANCE, CHAIN_IDS, COMPANY_STAGES, harvesterSpeed(), LookNeed, MissionId, missionsFor(), PERK_IDS (+16 more)

### Community 42 - "box"
Cohesion: 0.17
Nodes (18): lowWall(), add(), wall(), sign(), wall(), box(), makeBelt(), makeBush() (+10 more)

### Community 44 - "cyl"
Cohesion: 0.21
Nodes (13): cyl(), makeCar(), makeCherry(), makeHat(), makeOven(), makePerson(), makeProduct(), makeRawPizza() (+5 more)

### Community 45 - ".updatePlayer"
Cohesion: 0.14
Nodes (3): syncRaw(), syncStack(), makePizzaBox()

### Community 46 - "shadowAll"
Cohesion: 0.21
Nodes (14): addCondiments(), kay(), makeBench(), makeBin(), makeBooth(), makeFountain(), makeLamp(), makePlanter() (+6 more)

### Community 47 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, build:crazygames, build:pizza, build:pizza:crazygames, build:single, dev, playtest (+2 more)

### Community 48 - ".buildPatio"
Cohesion: 0.22
Nodes (8): add(), fence(), makeEiffel(), makeFlowerPot(), makeLantern(), makePalm(), makeParasol(), makeStringLights()

### Community 50 - ".buildDecor"
Cohesion: 0.20
Nodes (8): put(), get(), makeCoatRack(), makeDirtyPlates(), makeMenuBoard(), makePrepTable(), makeSidewalkBoard(), makeWC()

### Community 51 - "makeSign"
Cohesion: 0.29
Nodes (9): makeBuilding(), makeBusStop(), makeFoodTruck(), makeNeighbor(), makeNeighborLow(), wall(), makeNeighborRear(), makeRoof() (+1 more)

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `kenmini.ts`, `three/models.ts`, `kaykit.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `kaykit.ts`, `box`, `.constructor`, `cyl`, `.updatePlayer`, `.buildPatio`, `.navPath`, `.buildDecor`, `makeSign`, `src/Game.ts`, `src/models.ts`, `.update`, `.updateDiners`, `.build`?**
  _High betweenness centrality (0.204) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07782898105478751 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `.updateTrucks`, `.spawnBoss`, `.applyUpgrades`, `three/Game.ts`, `src/main.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.09480519480519481 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.13725490196078433 - nodes in this community are weakly interconnected._