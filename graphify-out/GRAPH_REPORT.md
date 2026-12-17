# Graph Report - timber-tycoon  (2026-12-17)

## Corpus Check
- 44 files · ~80,064 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 41 file(s) not represented in the graph (top: .glb 26, .zip 14, (none) 1)
- WARNING: 41 of 95 files seen (43%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 993 nodes · 2336 edges · 51 communities (33 shown, 18 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8f17b35a`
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
- tr
- kenney.ts
- HUD
- .build
- src/Game.ts
- src/models.ts
- src/balance.ts
- three/Game.ts
- save.ts
- SoundImpl
- compilerOptions
- dist2
- .updateDiners
- CrazySDK.ts
- HUD.ts
- pizza-empire/README.md
- HUD
- HUD
- kaykit.ts
- .constructor
- src/main.ts
- crazy.ts
- CrazyImpl
- pizza-empire/src/main.ts
- .updateTrucks
- .updatePlayer
- .updatePlayer
- makeTruck
- Joystick
- start
- .navPath
- .mergeStatic

## God Nodes (most connected - your core abstractions)
1. `Game` - 127 edges
2. `Game` - 93 edges
3. `box()` - 59 edges
4. `shadowAll()` - 46 edges
5. `cyl()` - 38 edges
6. `GameStateImpl` - 33 edges
7. `box()` - 31 edges
8. `tr()` - 29 edges
9. `HUD` - 24 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `makePerson()` --calls--> `make()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makePerson()` --calls--> `ready()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makeTable()` --calls--> `has()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kaykit.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts

## Import Cycles
- 2-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 2-file cycle: `pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kenmini.ts`
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (51 total, 18 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.07
Nodes (8): clips, CUSTOMERS, FILES, make(), models, ready(), Rig, texCache

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (41): shirtColor(), chainTier(), mk(), box(), boxGeo, C, cyl(), logBodyGeo (+33 more)

### Community 2 - "Game"
Cohesion: 0.12
Nodes (6): harvesterInterval(), harvesterSpeed(), sawProcessSeconds(), treeHp(), dist2D(), Game

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name, private, scripts (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.08
Nodes (19): LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), todayKey(), upgradeCost() (+11 more)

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
Cohesion: 0.17
Nodes (9): { chromium }, minutes, { chromium }, botStep(), { chromium }, fs, levelOf(), pickPurchase() (+1 more)

### Community 17 - "tr"
Cohesion: 0.15
Nodes (8): harvesterLoad(), plankValue(), sawValueMult(), tr(), zoneName(), fmt(), ActiveOrder, OrderOffer

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - "HUD"
Cohesion: 0.20
Nodes (5): HUD, open(), render(), open(), render()

### Community 20 - ".build"
Cohesion: 0.16
Nodes (7): territoryInfo(), treeCount(), worldSize(), disposeTree(), mergeStatic(), zoneLayout(), makeArrow()

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (25): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+17 more)

### Community 22 - "src/models.ts"
Cohesion: 0.06
Nodes (93): lowWall(), put(), add(), wall(), sign(), wall(), syncRaw(), get() (+85 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.03
Nodes (62): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_LOOK, CITY_LOTS (+54 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.07
Nodes (44): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+36 more)

### Community 25 - "save.ts"
Cohesion: 0.32
Nodes (5): MUSIC, PadId, SAVE_KEY, Save, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 29 - ".updateDiners"
Cohesion: 0.20
Nodes (7): cityIncomeMult(), patience(), walk(), moveTo(), pick(), animatePerson(), setPatience()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 31 - "HUD.ts"
Cohesion: 0.16
Nodes (14): COMPANY_STAGES, companyStage(), PERK_IDS, saleGoal(), Lang, lang, listeners, onLangChange() (+6 more)

### Community 33 - "HUD"
Cohesion: 0.10
Nodes (5): fmtTime(), fmt(), HUD, HudCallbacks, Sound

### Community 35 - "HUD"
Cohesion: 0.16
Nodes (3): cityCostMult(), render(), makeFrame()

### Community 37 - "kaykit.ts"
Cohesion: 0.15
Nodes (7): dependencies, three@^0.170.0, cache, has(), mats, TEX, three

### Community 39 - "src/main.ts"
Cohesion: 0.23
Nodes (6): BALANCE, Bridge, CrazySDK, GameState, Sound, Joystick

### Community 42 - "pizza-empire/src/main.ts"
Cohesion: 0.29
Nodes (9): Crazy, tileFloor(), preload(), loadGLB(), paletteTex(), preload(), preload(), game (+1 more)

### Community 43 - ".updateTrucks"
Cohesion: 0.22
Nodes (3): storageCapacity(), truckCapacity(), truckModel()

### Community 44 - ".updatePlayer"
Cohesion: 0.20
Nodes (4): axeDamage(), axeSwingSeconds(), streakMult(), makeLog()

### Community 45 - ".updatePlayer"
Cohesion: 0.09
Nodes (6): lerpAngle(), syncCarry(), syncStack(), makePizzaBox(), setProgress(), smokeMaterial()

### Community 48 - "start"
Cohesion: 0.33
Nodes (3): start(), rewardGold(), updateAdButton()

## Knowledge Gaps
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `kaykit.ts` to `kenmini.ts`, `three/models.ts`, `package.json`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.437) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `pizza-empire/src/main.ts`, `.updatePlayer`, `Joystick`, `.navPath`, `.mergeStatic`, `src/Game.ts`, `src/models.ts`, `dist2`, `.updateDiners`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0899854862119013 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `src/main.ts`, `.updateTrucks`, `.updatePlayer`, `makeTruck`, `start`, `tr`, `.build`, `three/Game.ts`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.11740890688259109 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._