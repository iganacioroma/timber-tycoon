# Graph Report - timber-tycoon  (2026-12-17)

## Corpus Check
- 43 files · ~73,750 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 35 file(s) not represented in the graph (top: .glb 26, .zip 8, (none) 1)
- WARNING: 35 of 83 files seen (42%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 922 nodes · 2140 edges · 45 communities (30 shown, 15 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `158aba57`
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
- .updateChain
- kenney.ts
- .applyUpgrades
- .build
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
- Joystick
- .updateLabels
- crazy.ts
- CrazyImpl
- pizza-empire/src/main.ts
- .welcomeBack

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
- `makePerson()` --calls--> `ready()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makePerson()` --calls--> `make()`  [EXTRACTED]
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
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (45 total, 15 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.08
Nodes (7): clips, CUSTOMERS, FILES, make(), models, ready(), Rig

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (41): chainTier(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+33 more)

### Community 2 - "Game"
Cohesion: 0.10
Nodes (7): axeDamage(), axeSwingSeconds(), cartSpeed(), tr(), dist2D(), Game, makeLog()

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
Cohesion: 0.21
Nodes (8): { chromium }, minutes, botStep(), { chromium }, fs, levelOf(), pickPurchase(), steer()

### Community 17 - ".updateChain"
Cohesion: 0.15
Nodes (12): exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), paperCraftSeconds(), paperValueFrac(), sawProcessSeconds(), shipCapacity(), shipTripSeconds() (+4 more)

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - ".applyUpgrades"
Cohesion: 0.13
Nodes (10): beltLength(), carryCapacity(), harvesterCount(), sawMouths(), storageTier(), toolTier(), truckCount(), truckTripSeconds() (+2 more)

### Community 20 - ".build"
Cohesion: 0.16
Nodes (8): territoryInfo(), treeCount(), treeHp(), worldSize(), disposeTree(), mergeStatic(), zoneLayout(), makeArrow()

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (25): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+17 more)

### Community 22 - "src/models.ts"
Cohesion: 0.06
Nodes (71): lowWall(), put(), sign(), wall(), syncRaw(), get(), box(), boxGeo (+63 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (50): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR (+42 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.06
Nodes (31): CHAIN_IDS, shirtColor(), UPGRADE_IDS, ZONE_COUNT, ActiveOrder, CASH_SPOTS, CashPile, chipGeo (+23 more)

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (8): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.13
Nodes (6): dist2(), idxSeed(), lerpAngle(), syncCarry(), syncStack(), makePizzaBox()

### Community 29 - ".updateDiners"
Cohesion: 0.15
Nodes (5): patience(), walk(), moveTo(), animatePerson(), setPatience()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.05
Nodes (16): start(), rewardGold(), updateAdButton(), Bridge, CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD (+8 more)

### Community 31 - "tr"
Cohesion: 0.17
Nodes (17): BALANCE, COMPANY_STAGES, companyStage(), PERK_IDS, plankValue(), saleGoal(), sawValueMult(), TERRITORIES (+9 more)

### Community 35 - "HUD"
Cohesion: 0.20
Nodes (3): render(), pick(), fmt()

### Community 37 - "kaykit.ts"
Cohesion: 0.20
Nodes (6): dependencies, three@^0.170.0, cache, has(), mats, three

### Community 39 - ".updateLabels"
Cohesion: 0.22
Nodes (5): harvesterInterval(), harvesterLoad(), harvesterSpeed(), streakMult(), zoneName()

### Community 42 - "pizza-empire/src/main.ts"
Cohesion: 0.38
Nodes (5): preload(), preload(), preload(), game, ramp()

## Knowledge Gaps
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `kaykit.ts` to `kenmini.ts`, `three/models.ts`, `package.json`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.442) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `Joystick`, `pizza-empire/src/main.ts`, `.welcomeBack`, `.viaPartition`, `src/Game.ts`, `src/models.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08821548821548822 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `.updateLabels`, `.updateChain`, `.applyUpgrades`, `.build`, `three/Game.ts`, `CrazySDK.ts`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.10272536687631027 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._