# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~54,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 720 nodes · 1676 edges · 38 communities (26 shown, 12 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `dab251fa`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- three/Game.ts
- models.ts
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
- .constructor
- HUD
- i18n.ts
- CrazySDK.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- src/main.ts
- save.ts
- SoundImpl
- compilerOptions
- start
- hud.ts
- GameState.ts
- Joystick
- pizza-empire/README.md
- .updateChain
- .updatePlayer
- tr
- fmt
- .updatePads

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 69 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `shadowAll()` - 18 edges
9. `HUD` - 17 edges
10. `mat()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `syncCarry()` --calls--> `makeRawPizza()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `syncRaw()` --calls--> `makeRawPizza()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (38 total, 12 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.06
Nodes (44): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, harvesterCount(), harvesterInterval(), harvesterLoad(), harvesterSpeed() (+36 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (46): treeCount(), truckTripSeconds(), worldSize(), disposeTree(), mk(), mergeStatic(), zoneLayout(), box() (+38 more)

### Community 2 - "Game"
Cohesion: 0.11
Nodes (6): sawProcessSeconds(), territoryInfo(), treeHp(), Game, makeLog(), makePlank()

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.09
Nodes (14): MissionId, perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks() (+6 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.06
Nodes (17): cityIncomeMult(), dist2(), Game, idxSeed(), moveTo(), randomHair(), randomShirt(), syncCarry() (+9 more)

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

### Community 18 - "HUD"
Cohesion: 0.16
Nodes (7): ActiveOrder, OrderOffer, HUD, open(), render(), open(), render()

### Community 19 - "i18n.ts"
Cohesion: 0.25
Nodes (6): Lang, lang, listeners, onLangChange(), setLang(), T

### Community 20 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (25): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+17 more)

### Community 22 - "src/models.ts"
Cohesion: 0.11
Nodes (34): sign(), wall(), box(), boxGeo, bubbleTex, C, cyl(), makeBuilding() (+26 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.07
Nodes (29): AWARDS, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER, COUNTER_AT (+21 more)

### Community 25 - "save.ts"
Cohesion: 0.28
Nodes (5): PadId, SAVE_KEY, game, Save, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - "start"
Cohesion: 0.33
Nodes (3): start(), rewardGold(), updateAdButton()

### Community 30 - "GameState.ts"
Cohesion: 0.22
Nodes (11): BALANCE, COMPANY_STAGES, LookNeed, missionsFor(), PERK_IDS, saleGoal(), todayKey(), CrazySDK (+3 more)

### Community 33 - ".updateChain"
Cohesion: 0.12
Nodes (11): exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), paperCraftSeconds(), paperValueFrac(), plankValue(), sawValueMult(), shipTripSeconds() (+3 more)

### Community 34 - ".updatePlayer"
Cohesion: 0.25
Nodes (4): axeDamage(), axeSwingSeconds(), chainTier(), dist2D()

### Community 36 - "fmt"
Cohesion: 0.53
Nodes (4): companyStage(), stageName(), territoryName(), fmt()

### Community 37 - ".updatePads"
Cohesion: 0.40
Nodes (3): toolName(), upgradeName(), zoneName()

## Knowledge Gaps
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.397) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06274509803921569 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `.updateChain`, `models.ts`, `.updatePlayer`, `tr`, `.updatePads`, `src/main.ts`, `start`, `GameState.ts`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07382039573820395 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `src/Game.ts`, `src/models.ts`, `Joystick`?**
  _High betweenness centrality (0.115) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.11182795698924732 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._