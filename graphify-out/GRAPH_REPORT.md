# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 41 files · ~71,476 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 13 file(s) not represented in the graph (top: .glb 7, .zip 5, (none) 1)

## Summary
- 873 nodes · 1977 edges · 40 communities (26 shown, 14 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `ace68f72`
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
- HUD
- src/main.ts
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
- .buildShop
- crazy.ts
- CrazyImpl

## God Nodes (most connected - your core abstractions)
1. `Game` - 112 edges
2. `Game` - 93 edges
3. `box()` - 34 edges
4. `GameStateImpl` - 33 edges
5. `box()` - 31 edges
6. `shadowAll()` - 31 edges
7. `tr()` - 29 edges
8. `cyl()` - 22 edges
9. `HUD` - 21 edges
10. `SoundImpl` - 20 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `render()` --calls--> `fmt()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts

## Import Cycles
- 3-file cycle: `pizza-empire/src/crazy.ts -> pizza-empire/src/sound.ts -> pizza-empire/src/save.ts -> pizza-empire/src/crazy.ts`
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (40 total, 14 thin omitted)

### Community 1 - "three/models.ts"
Cohesion: 0.06
Nodes (52): beltLength(), shirtColor(), storageTier(), territoryInfo(), treeCount(), truckModel(), truckTripSeconds(), worldSize() (+44 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (11): axeSwingSeconds(), plankValue(), storageCapacity(), streakMult(), treeHp(), tr(), zoneName(), fmt() (+3 more)

### Community 3 - "package.json"
Cohesion: 0.05
Nodes (31): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+23 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.11
Nodes (10): perkCost(), PerkId, perkInfo(), UpgradeId, zeroLevels(), zeroPerks(), zoneCost(), freshSave() (+2 more)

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
Nodes (10): BALANCE, LookNeed, MissionId, missionsFor(), todayKey(), upgradeCost(), ZONE_COUNT, CrazySDK (+2 more)

### Community 18 - "HUD"
Cohesion: 0.28
Nodes (4): open(), render(), open(), render()

### Community 19 - "src/main.ts"
Cohesion: 0.15
Nodes (6): start(), rewardGold(), updateAdButton(), Bridge, HUD, Joystick

### Community 20 - "sound.ts"
Cohesion: 0.40
Nodes (4): MUSIC, HudCallbacks, Save, Sound

### Community 21 - "src/Game.ts"
Cohesion: 0.07
Nodes (24): BOUNDS, Box2, CAM_OFFSET, Cashier, Customer, Diner, EXIT, HAIRS (+16 more)

### Community 22 - "src/models.ts"
Cohesion: 0.08
Nodes (57): box(), boxGeo, bubbleTex, C, cyl(), makeBelt(), makeBench(), makeBooth() (+49 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (47): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR (+39 more)

### Community 24 - "three/Game.ts"
Cohesion: 0.07
Nodes (51): axeDamage(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+43 more)

### Community 25 - "save.ts"
Cohesion: 0.24
Nodes (6): PadId, SAVE_KEY, Crazy, preload(), game, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.16
Nodes (5): dist2(), idxSeed(), moveTo(), syncRaw(), syncStack()

### Community 29 - ".updateDiners"
Cohesion: 0.15
Nodes (5): cityIncomeMult(), patience(), walk(), randomHair(), randomShirt()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 31 - "tr"
Cohesion: 0.12
Nodes (18): COMPANY_STAGES, companyStage(), PERK_IDS, saleGoal(), Lang, lang, listeners, onLangChange() (+10 more)

### Community 33 - ".buy"
Cohesion: 0.18
Nodes (3): cityCostMult(), render(), pick()

### Community 35 - "HUD"
Cohesion: 0.11
Nodes (3): fmtTime(), fmt(), HUD

## Knowledge Gaps
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `three/models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.436) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06458941901979877 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `.buy`, `HUD`, `.buildShop`, `src/Game.ts`, `save.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.182) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `three/models.ts`, `src/main.ts`?**
  _High betweenness centrality (0.112) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05094130675526024 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.1106612685560054 - nodes in this community are weakly interconnected._