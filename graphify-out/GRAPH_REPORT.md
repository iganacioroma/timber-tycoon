# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 41 files · ~72,122 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 14 file(s) not represented in the graph (top: .glb 7, .zip 6, (none) 1)

## Summary
- 881 nodes · 2082 edges · 42 communities (25 shown, 17 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `97d23bf0`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .constructor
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
- GameState.ts
- kenney.ts
- HUD
- sound.ts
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
- .buy
- HUD
- .moveCity
- Joystick
- .updateSmoke
- crazy.ts
- CrazyImpl

## God Nodes (most connected - your core abstractions)
1. `Game` - 113 edges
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
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `lowWall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (42 total, 17 thin omitted)

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.06
Nodes (21): axeDamage(), axeSwingSeconds(), carryCapacity(), harvesterLoad(), storageCapacity(), streakMult(), territoryInfo(), toolTier() (+13 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (25): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+17 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.11
Nodes (7): MissionId, PerkId, UpgradeId, GameStateImpl, MissionDone, SaveData, Pad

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

### Community 17 - "GameState.ts"
Cohesion: 0.16
Nodes (13): BALANCE, LookNeed, missionsFor(), perkCost(), perkInfo(), todayKey(), upgradeCost(), zeroLevels() (+5 more)

### Community 18 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 19 - "HUD"
Cohesion: 0.11
Nodes (11): start(), rewardGold(), updateAdButton(), fmt(), ActiveOrder, OrderOffer, HUD, open() (+3 more)

### Community 20 - "sound.ts"
Cohesion: 0.40
Nodes (4): MUSIC, HudCallbacks, Save, Sound

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (26): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+18 more)

### Community 22 - "src/models.ts"
Cohesion: 0.07
Nodes (65): lowWall(), sign(), wall(), syncRaw(), box(), boxGeo, bubbleTex, C (+57 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (49): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult() (+41 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.06
Nodes (53): beltLength(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+45 more)

### Community 25 - "save.ts"
Cohesion: 0.24
Nodes (6): PadId, SAVE_KEY, Crazy, preload(), game, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.14
Nodes (7): dist2(), idxSeed(), moveTo(), syncStack(), animatePerson(), makePizzaBox(), setProgress()

### Community 29 - ".updateDiners"
Cohesion: 0.18
Nodes (5): cityIncomeMult(), patience(), walk(), setPatience(), sitPerson()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.10
Nodes (8): Bridge, CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD, GameState, Sound, Joystick

### Community 31 - "tr"
Cohesion: 0.24
Nodes (10): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+2 more)

### Community 33 - ".buy"
Cohesion: 0.20
Nodes (4): render(), pick(), fmt(), makeFrame()

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/models.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`, `three/Game.ts`?**
  _High betweenness centrality (0.437) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `.buy`, `HUD`, `.moveCity`, `Joystick`, `.updateSmoke`, `src/Game.ts`, `src/models.ts`, `save.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.161) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.05695970695970696 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `three/models.ts`, `HUD`, `CrazySDK.ts`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.082010582010582 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.11095305832147938 - nodes in this community are weakly interconnected._