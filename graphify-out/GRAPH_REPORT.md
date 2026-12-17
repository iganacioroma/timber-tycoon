# Graph Report - timber-tycoon  (2026-12-17)

## Corpus Check
- 44 files · ~74,634 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 38 file(s) not represented in the graph (top: .glb 26, .zip 11, (none) 1)
- WARNING: 38 of 92 files seen (41%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 935 nodes · 2176 edges · 48 communities (34 shown, 14 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6580952f`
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
- .applyUpgrades
- kenney.ts
- HUD
- src/main.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- three/Game.ts
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- CrazySDK.ts
- tr
- pizza-empire/README.md
- HUD
- HUD
- kaykit.ts
- .constructor
- three
- crazy.ts
- CrazyImpl
- pizza-empire/src/main.ts
- .updateTrucks
- .updateOrder
- start
- fmt
- Joystick

## God Nodes (most connected - your core abstractions)
1. `Game` - 114 edges
2. `Game` - 93 edges
3. `box()` - 42 edges
4. `GameStateImpl` - 33 edges
5. `shadowAll()` - 31 edges
6. `box()` - 31 edges
7. `tr()` - 29 edges
8. `cyl()` - 24 edges
9. `HUD` - 21 edges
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

## Communities (48 total, 14 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.07
Nodes (8): clips, CUSTOMERS, FILES, make(), models, ready(), Rig, texCache

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), chainTier(), mk(), box(), boxGeo, C, cyl(), logBodyGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.12
Nodes (6): axeDamage(), axeSwingSeconds(), treeHp(), tr(), dist2D(), Game

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name, private, scripts (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.08
Nodes (20): LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), saleGoal(), todayKey() (+12 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.08
Nodes (3): Game, setProgress(), smokeMaterial()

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

### Community 17 - ".applyUpgrades"
Cohesion: 0.12
Nodes (11): territoryInfo(), toolTier(), treeCount(), truckTripSeconds(), worldSize(), toolName(), upgradeName(), disposeTree() (+3 more)

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - "HUD"
Cohesion: 0.16
Nodes (7): ActiveOrder, OrderOffer, HUD, open(), render(), open(), render()

### Community 20 - "src/main.ts"
Cohesion: 0.33
Nodes (3): BALANCE, Bridge, Joystick

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.06
Nodes (72): lowWall(), put(), sign(), wall(), syncRaw(), toFloatGeo(), get(), addCondiments() (+64 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (50): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR (+42 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.06
Nodes (49): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+41 more)

### Community 25 - "save.ts"
Cohesion: 0.18
Nodes (9): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, game, Save, SaveData (+1 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.12
Nodes (7): dist2(), idxSeed(), lerpAngle(), moveTo(), syncStack(), animatePerson(), makePizzaBox()

### Community 29 - ".updateDiners"
Cohesion: 0.14
Nodes (7): cityIncomeMult(), patience(), walk(), randomHair(), randomShirt(), setPatience(), sitPerson()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

### Community 31 - "tr"
Cohesion: 0.21
Nodes (10): COMPANY_STAGES, PERK_IDS, Lang, lang, listeners, onLangChange(), setLang(), T (+2 more)

### Community 33 - "HUD"
Cohesion: 0.14
Nodes (3): fmtTime(), fmt(), HUD

### Community 35 - "HUD"
Cohesion: 0.15
Nodes (4): cityCostMult(), render(), pick(), syncCarry()

### Community 37 - "kaykit.ts"
Cohesion: 0.20
Nodes (4): cache, has(), mats, TEX

### Community 39 - "three"
Cohesion: 0.67
Nodes (3): dependencies, three@^0.170.0, three

### Community 42 - "pizza-empire/src/main.ts"
Cohesion: 0.60
Nodes (6): preload(), loadGLB(), paletteTex(), preload(), preload(), ramp()

### Community 43 - ".updateTrucks"
Cohesion: 0.18
Nodes (5): plankValue(), sawValueMult(), storageCapacity(), truckCapacity(), truckModel()

### Community 45 - "start"
Cohesion: 0.33
Nodes (3): start(), rewardGold(), updateAdButton()

### Community 46 - "fmt"
Cohesion: 0.53
Nodes (4): companyStage(), stageName(), territoryName(), fmt()

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `three` to `kenmini.ts`, `three/models.ts`, `package.json`, `kaykit.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.438) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `Joystick`, `src/Game.ts`, `src/models.ts`, `save.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0899854862119013 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `.updateTrucks`, `.updateOrder`, `start`, `.applyUpgrades`, `src/main.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.11884057971014493 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._