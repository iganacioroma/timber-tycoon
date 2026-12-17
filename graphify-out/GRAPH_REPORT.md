# Graph Report - timber-tycoon  (2026-12-17)

## Corpus Check
- 44 files · ~82,180 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 42 file(s) not represented in the graph (top: .glb 26, .zip 15, (none) 1)
- WARNING: 42 of 96 files seen (44%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1003 nodes · 2377 edges · 48 communities (31 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5ca593d6`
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
- fmt
- kenney.ts
- HUD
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
- CrazySDK.ts
- HUD.ts
- pizza-empire/README.md
- HUD
- HUD
- kaykit.ts
- .constructor
- config/balance.ts
- crazy.ts
- CrazyImpl
- pizza-empire/src/main.ts
- Game
- three
- .updatePlayer
- Joystick
- .navPath

## God Nodes (most connected - your core abstractions)
1. `Game` - 132 edges
2. `Game` - 93 edges
3. `box()` - 60 edges
4. `shadowAll()` - 47 edges
5. `cyl()` - 41 edges
6. `GameStateImpl` - 33 edges
7. `box()` - 31 edges
8. `tr()` - 29 edges
9. `HUD` - 25 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `makePerson()` --calls--> `make()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makePerson()` --calls--> `ready()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makeTable()` --calls--> `has()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kaykit.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts

## Import Cycles
- 2-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 2-file cycle: `pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kenmini.ts`
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (48 total, 17 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.07
Nodes (8): clips, CUSTOMERS, FILES, make(), models, ready(), Rig, texCache

### Community 1 - "three/models.ts"
Cohesion: 0.07
Nodes (47): shirtColor(), territoryInfo(), treeCount(), worldSize(), chainTier(), mk(), mergeStatic(), zoneLayout() (+39 more)

### Community 2 - "Game"
Cohesion: 0.13
Nodes (7): axeDamage(), axeSwingSeconds(), harvesterInterval(), harvesterSpeed(), streakMult(), treeHp(), dist2D()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name, private, scripts (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.13
Nodes (8): PerkId, upgradeCost(), UpgradeId, zeroLevels(), zeroPerks(), freshSave(), GameStateImpl, SaveData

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

### Community 17 - "fmt"
Cohesion: 0.16
Nodes (6): plankValue(), truckCapacity(), truckModel(), fmt(), ActiveOrder, OrderOffer

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - "HUD"
Cohesion: 0.13
Nodes (8): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render()

### Community 20 - ".applyUpgrades"
Cohesion: 0.16
Nodes (9): beltLength(), storageTier(), toolTier(), truckTripSeconds(), toolName(), tr(), upgradeName(), zoneName() (+1 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (26): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+18 more)

### Community 22 - "src/models.ts"
Cohesion: 0.05
Nodes (94): lowWall(), put(), add(), wall(), sign(), wall(), toFloatGeo(), get() (+86 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.03
Nodes (63): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_LOOK, CITY_LOTS (+55 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.06
Nodes (45): carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterLoad() (+37 more)

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (8): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.13
Nodes (7): dist2(), idxSeed(), moveTo(), animatePerson(), setPlateStack(), setProgress(), smokeMaterial()

### Community 29 - ".updateDiners"
Cohesion: 0.16
Nodes (3): patience(), walk(), setPatience()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.10
Nodes (8): Bridge, CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD, GameState, Sound, Joystick

### Community 31 - "HUD.ts"
Cohesion: 0.22
Nodes (10): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+2 more)

### Community 35 - "HUD"
Cohesion: 0.18
Nodes (4): cityCostMult(), cityIncomeMult(), render(), pick()

### Community 37 - "kaykit.ts"
Cohesion: 0.20
Nodes (4): cache, has(), mats, TEX

### Community 39 - "config/balance.ts"
Cohesion: 0.14
Nodes (15): BALANCE, COMPANY_STAGES, LookNeed, MissionId, missionsFor(), PERK_IDS, perkCost(), perkInfo() (+7 more)

### Community 42 - "pizza-empire/src/main.ts"
Cohesion: 0.33
Nodes (8): tileFloor(), preload(), loadGLB(), paletteTex(), preload(), preload(), game, ramp()

### Community 44 - "three"
Cohesion: 0.67
Nodes (3): dependencies, three@^0.170.0, three

### Community 45 - ".updatePlayer"
Cohesion: 0.14
Nodes (6): syncCarry(), syncRaw(), syncStack(), makePizzaBox(), makePlatePizza(), makeRawPizza()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `three` to `kenmini.ts`, `three/models.ts`, `package.json`, `kaykit.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.428) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `pizza-empire/src/main.ts`, `.updatePlayer`, `Joystick`, `.navPath`, `src/Game.ts`, `src/models.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.196) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07390873015873016 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `Game`, `fmt`, `HUD`, `.applyUpgrades`, `three/Game.ts`, `CrazySDK.ts`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.1265597147950089 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._