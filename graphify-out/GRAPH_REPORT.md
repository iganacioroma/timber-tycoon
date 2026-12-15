# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~53,490 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 704 nodes · 1639 edges · 33 communities (23 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b74a0f9f`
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
- HUD.ts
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

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 63 edges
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
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (33 total, 10 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.06
Nodes (55): axeDamage(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult() (+47 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (48): beltLength(), shirtColor(), storageTier(), treeCount(), truckTripSeconds(), worldSize(), chainTier(), mk() (+40 more)

### Community 2 - "Game"
Cohesion: 0.07
Nodes (13): axeSwingSeconds(), streakMult(), territoryInfo(), treeHp(), truckModel(), tr(), zoneName(), disposeTree() (+5 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.10
Nodes (10): PerkId, upgradeCost(), UpgradeId, zeroLevels(), zeroPerks(), zoneCost(), freshSave(), GameStateImpl (+2 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.06
Nodes (16): cityIncomeMult(), dist2(), Game, idxSeed(), moveTo(), randomHair(), randomShirt(), syncStack() (+8 more)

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

### Community 19 - "HUD.ts"
Cohesion: 0.18
Nodes (13): companyStage(), PERK_IDS, saleGoal(), Lang, lang, listeners, onLangChange(), setLang() (+5 more)

### Community 20 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (23): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+15 more)

### Community 22 - "src/models.ts"
Cohesion: 0.14
Nodes (29): sign(), wall(), box(), boxGeo, bubbleTex, C, cyl(), makeBuilding() (+21 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.07
Nodes (27): AWARDS, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER, COUNTER_AT (+19 more)

### Community 24 - "src/main.ts"
Cohesion: 0.29
Nodes (4): Bridge, GameState, Sound, Joystick

### Community 25 - "save.ts"
Cohesion: 0.28
Nodes (5): PadId, SAVE_KEY, game, Save, SaveData

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - "start"
Cohesion: 0.32
Nodes (4): start(), rewardGold(), updateAdButton(), fmt()

### Community 30 - "GameState.ts"
Cohesion: 0.28
Nodes (8): BALANCE, LookNeed, MissionId, perkCost(), perkInfo(), CrazySDK, Listener, MissionDone

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.388) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.061343204653622425 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `src/main.ts`, `three/Game.ts`, `start`, `models.ts`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07080745341614907 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `src/Game.ts`, `src/models.ts`, `Joystick`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.06722689075630252 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._