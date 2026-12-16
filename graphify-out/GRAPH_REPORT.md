# Graph Report - timber-tycoon  (2026-12-16)

## Corpus Check
- 41 files · ~69,547 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: .glb 7, .zip 2, (none) 1)

## Summary
- 865 nodes · 2047 edges · 39 communities (26 shown, 13 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `63a49cbb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GameState.ts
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
- .moveCity
- src/Game.ts
- src/models.ts
- src/balance.ts
- config/balance.ts
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- CrazySDK.ts
- tr
- pizza-empire/README.md
- HUD
- Joystick
- crazy.ts
- CrazyImpl

## God Nodes (most connected - your core abstractions)
1. `Game` - 108 edges
2. `Game` - 93 edges
3. `box()` - 39 edges
4. `GameStateImpl` - 33 edges
5. `box()` - 31 edges
6. `shadowAll()` - 29 edges
7. `tr()` - 29 edges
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

## Communities (39 total, 13 thin omitted)

### Community 0 - "GameState.ts"
Cohesion: 0.17
Nodes (12): LookNeed, missionsFor(), perkCost(), perkInfo(), todayKey(), upgradeCost(), zeroLevels(), zeroPerks() (+4 more)

### Community 1 - "three/models.ts"
Cohesion: 0.09
Nodes (41): shirtColor(), chainTier(), mk(), box(), boxGeo, C, cyl(), logBodyGeo (+33 more)

### Community 2 - "Game"
Cohesion: 0.05
Nodes (24): axeDamage(), axeSwingSeconds(), carryCapacity(), harvesterLoad(), streakMult(), territoryInfo(), toolTier(), treeCount() (+16 more)

### Community 3 - "package.json"
Cohesion: 0.05
Nodes (31): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+23 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.11
Nodes (7): MissionId, PerkId, UpgradeId, GameStateImpl, MissionDone, SaveData, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.08
Nodes (3): fmtTime(), Game, sitPerson()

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
Cohesion: 0.07
Nodes (27): ActiveOrder, CASH_SPOTS, CashPile, chipGeo, Feeder, FloatText, GroundLog, HarvesterBot (+19 more)

### Community 18 - "HUD"
Cohesion: 0.09
Nodes (9): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render() (+1 more)

### Community 19 - "src/main.ts"
Cohesion: 0.26
Nodes (5): BALANCE, Bridge, GameState, Sound, Joystick

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (24): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+16 more)

### Community 22 - "src/models.ts"
Cohesion: 0.08
Nodes (57): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+49 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.04
Nodes (47): ALLEY, AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult() (+39 more)

### Community 24 - "config/balance.ts"
Cohesion: 0.13
Nodes (24): beltLength(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterInterval() (+16 more)

### Community 25 - "save.ts"
Cohesion: 0.17
Nodes (10): MUSIC, PadId, SAVE_KEY, Crazy, HudCallbacks, preload(), game, Save (+2 more)

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.12
Nodes (7): dist2(), idxSeed(), moveTo(), syncRaw(), syncStack(), animatePerson(), makePizzaBox()

### Community 29 - ".updateDiners"
Cohesion: 0.16
Nodes (8): cityIncomeMult(), patience(), walk(), randomHair(), randomShirt(), makeBubble(), makePatienceBar(), setPatience()

### Community 30 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

### Community 31 - "tr"
Cohesion: 0.20
Nodes (13): COMPANY_STAGES, companyStage(), PERK_IDS, saleGoal(), Lang, lang, listeners, onLangChange() (+5 more)

### Community 33 - "HUD"
Cohesion: 0.11
Nodes (4): render(), pick(), fmt(), HUD

## Knowledge Gaps
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `src/Game.ts`, `src/models.ts`, `three/models.ts`?**
  _High betweenness centrality (0.435) - this node is a cross-community bridge._
- **Should `three/models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09200603318250378 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `Joystick`, `.moveCity`, `src/Game.ts`, `src/models.ts`, `save.ts`, `.update`, `.updateDiners`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.054664080409098925 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/models.ts`, `three/Game.ts`, `HUD`, `src/main.ts`, `config/balance.ts`?**
  _High betweenness centrality (0.113) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.05094130675526024 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.11095305832147938 - nodes in this community are weakly interconnected._