# Graph Report - timber-tycoon  (2026-12-21)

## Corpus Check
- 44 files · ~83,586 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 46 file(s) not represented in the graph (top: .glb 26, .zip 19, (none) 1)
- WARNING: 46 of 100 files seen (46%) have no supported extractor and are missing from this graph entirely. It may look complete while representing only part of the codebase.

## Summary
- 1013 nodes · 2259 edges · 53 communities (34 shown, 19 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2fa781cb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- kenmini.ts
- three/models.ts
- .updatePlayer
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
- Game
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
- dist2
- .updateDiners
- HUD.ts
- .build
- pizza-empire/README.md
- HUD
- HUD
- kaykit.ts
- .constructor
- config/balance.ts
- crazy.ts
- CrazyImpl
- .buildShop
- .constructor
- CrazySDK.ts
- .updatePlayer
- .welcomeBack
- ramp
- .saleSummaryHTML
- .navPath
- three
- PadMesh
- .spawnBoss

## God Nodes (most connected - your core abstractions)
1. `Game` - 134 edges
2. `Game` - 93 edges
3. `box()` - 51 edges
4. `shadowAll()` - 47 edges
5. `cyl()` - 41 edges
6. `GameStateImpl` - 33 edges
7. `box()` - 31 edges
8. `tr()` - 29 edges
9. `HUD` - 25 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `makePerson()` --calls--> `ready()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `makePerson()` --calls--> `make()`  [EXTRACTED]
  pizza-empire/src/models.ts → pizza-empire/src/kenmini.ts
- `put()` --calls--> `get()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/kaykit.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts

## Import Cycles
- 2-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 2-file cycle: `pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kenmini.ts`
- 3-file cycle: `pizza-empire/src/kaykit.ts -> pizza-empire/src/kenmini.ts -> pizza-empire/src/models.ts -> pizza-empire/src/kaykit.ts`
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (53 total, 19 thin omitted)

### Community 0 - "kenmini.ts"
Cohesion: 0.07
Nodes (8): clips, CUSTOMERS, FILES, make(), models, ready(), Rig, texCache

### Community 1 - "three/models.ts"
Cohesion: 0.13
Nodes (35): box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo, makeBlade(), makeContainer() (+27 more)

### Community 2 - ".updatePlayer"
Cohesion: 0.15
Nodes (4): axeSwingSeconds(), streakMult(), dist2D(), makeLog()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name, private, scripts (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.08
Nodes (20): BALANCE, LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), todayKey() (+12 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.07
Nodes (6): Game, put(), add(), fence(), toFloatGeo(), get()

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

### Community 17 - "Game"
Cohesion: 0.13
Nodes (4): truckModel(), tr(), fmt(), Game

### Community 18 - "kenney.ts"
Cohesion: 0.14
Nodes (5): BUILDINGS, cache, FILES, KenneyId, ready()

### Community 19 - "HUD"
Cohesion: 0.13
Nodes (8): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render()

### Community 20 - ".applyUpgrades"
Cohesion: 0.24
Nodes (6): truckTripSeconds(), disposeTree(), mk(), makeBelt(), makePost(), makeTruck()

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, Customer, Diner, EXIT, HAIRS (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.05
Nodes (92): get(), has(), addCondiments(), box(), boxGeo, bubbleTex, C, cyl() (+84 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.03
Nodes (64): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_LOOK, CITY_LOTS (+56 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.05
Nodes (37): beltLength(), CHAIN_IDS, exportBonus(), harvesterSpeed(), shirtColor(), storageTier(), treeCount(), UPGRADE_IDS (+29 more)

### Community 25 - "save.ts"
Cohesion: 0.27
Nodes (6): PadId, SAVE_KEY, Crazy, game, Save, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - "dist2"
Cohesion: 0.15
Nodes (4): dist2(), idxSeed(), moveTo(), syncRaw()

### Community 29 - ".updateDiners"
Cohesion: 0.12
Nodes (6): patience(), walk(), pick(), randomHair(), randomShirt(), syncStack()

### Community 30 - "HUD.ts"
Cohesion: 0.14
Nodes (14): COMPANY_STAGES, PERK_IDS, Lang, lang, listeners, onLangChange(), setLang(), T (+6 more)

### Community 31 - ".build"
Cohesion: 0.15
Nodes (4): zoneName(), mergeStatic(), zoneLayout(), makeArrow()

### Community 37 - "kaykit.ts"
Cohesion: 0.22
Nodes (3): cache, mats, TEX

### Community 39 - "config/balance.ts"
Cohesion: 0.14
Nodes (22): axeDamage(), carryCapacity(), cartSpeed(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterInterval(), harvesterLoad() (+14 more)

### Community 40 - "crazy.ts"
Cohesion: 0.13
Nodes (5): MUSIC, CGSdk, IS_CRAZYGAMES_BUILD, HudCallbacks, Sound

### Community 42 - ".buildShop"
Cohesion: 0.25
Nodes (4): checkerFloor(), add(), wall(), tileFloor()

### Community 44 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

### Community 47 - "ramp"
Cohesion: 0.60
Nodes (6): preload(), loadGLB(), paletteTex(), preload(), preload(), ramp()

### Community 48 - ".saleSummaryHTML"
Cohesion: 0.47
Nodes (4): companyStage(), saleGoal(), stageName(), territoryName()

### Community 50 - "three"
Cohesion: 0.67
Nodes (3): dependencies, three@^0.170.0, three

## Knowledge Gaps
- **19 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `three` to `kenmini.ts`, `three/models.ts`, `package.json`, `kaykit.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.427) - this node is a cross-community bridge._
- **Should `kenmini.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `HUD`, `.buildShop`, `.constructor`, `.updatePlayer`, `.welcomeBack`, `.navPath`, `src/Game.ts`, `save.ts`, `dist2`, `.updateDiners`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `.updatePlayer`, `config/balance.ts`, `HUD`, `.applyUpgrades`, `.spawnBoss`, `three/Game.ts`, `HUD.ts`, `.build`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `.updatePlayer` be split into smaller, more focused modules?**
  _Cohesion score 0.1477832512315271 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._