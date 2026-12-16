# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 41 files · ~68,883 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .glb 7, (none) 1, .zip 1)

## Summary
- 862 nodes · 2036 edges · 42 communities (29 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `92a97b3c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- .applyUpgrades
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
- three/Game.ts
- HUD
- src/main.ts
- kenney.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- Game
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- CrazySDK.ts
- tr
- pizza-empire/README.md
- HUD
- start
- Joystick
- .buy
- .constructor
- crazy.ts
- CrazyImpl

## God Nodes (most connected - your core abstractions)
1. `Game` - 107 edges
2. `Game` - 93 edges
3. `box()` - 38 edges
4. `GameStateImpl` - 33 edges
5. `box()` - 31 edges
6. `tr()` - 29 edges
7. `shadowAll()` - 28 edges
8. `cyl()` - 23 edges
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

## Communities (42 total, 13 thin omitted)

### Community 0 - ".applyUpgrades"
Cohesion: 0.13
Nodes (10): territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), toolName(), upgradeName(), zoneName(), disposeTree() (+2 more)

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.13
Nodes (8): axeDamage(), axeSwingSeconds(), harvesterInterval(), harvesterSpeed(), treeHp(), tr(), chainTier(), dist2D()

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (25): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+17 more)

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
Cohesion: 0.09
Nodes (3): Game, lerpAngle(), syncCarry()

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
Nodes (48): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+40 more)

### Community 18 - "HUD"
Cohesion: 0.17
Nodes (6): OrderOffer, HUD, open(), render(), open(), render()

### Community 19 - "src/main.ts"
Cohesion: 0.29
Nodes (4): Bridge, GameState, Sound, Joystick

### Community 20 - "kenney.ts"
Cohesion: 0.13
Nodes (6): BUILDINGS, cache, FILES, get(), KenneyId, ready()

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.08
Nodes (57): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+49 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (46): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR (+38 more)

### Community 24 - "Game"
Cohesion: 0.10
Nodes (5): storageCapacity(), truckCapacity(), truckModel(), Game, makeLog()

### Community 25 - "save.ts"
Cohesion: 0.17
Nodes (10): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, preload(), game, Save (+2 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.15
Nodes (8): dist2(), idxSeed(), moveTo(), syncRaw(), syncStack(), animatePerson(), makePizzaBox(), setProgress()

### Community 29 - ".updateDiners"
Cohesion: 0.13
Nodes (7): cityIncomeMult(), patience(), walk(), randomHair(), randomShirt(), setPatience(), sitPerson()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

### Community 31 - "tr"
Cohesion: 0.18
Nodes (14): COMPANY_STAGES, companyStage(), PERK_IDS, plankValue(), saleGoal(), sawValueMult(), Lang, lang (+6 more)

### Community 33 - "HUD"
Cohesion: 0.11
Nodes (3): fmtTime(), fmt(), HUD

### Community 35 - "start"
Cohesion: 0.32
Nodes (4): start(), rewardGold(), updateAdButton(), fmt()

### Community 38 - ".buy"
Cohesion: 0.21
Nodes (3): cityCostMult(), render(), pick()

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/models.ts`, `three/Game.ts`, `kenney.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.435) - this node is a cross-community bridge._
- **Should `.applyUpgrades` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `Joystick`, `.buy`, `src/Game.ts`, `src/models.ts`, `save.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.155) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `.applyUpgrades`, `three/models.ts`, `Game`, `start`, `three/Game.ts`, `src/main.ts`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.13174603174603175 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.082010582010582 - nodes in this community are weakly interconnected._