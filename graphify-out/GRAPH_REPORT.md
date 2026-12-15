# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~62,028 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 777 nodes · 1844 edges · 35 communities (24 shown, 11 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6047ebef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- config/balance.ts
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
- three/Game.ts
- HUD
- HUD.ts
- .saleSummaryHTML
- src/Game.ts
- src/models.ts
- src/balance.ts
- HUD
- save.ts
- SoundImpl
- compilerOptions
- .update
- .updateDiners
- CrazySDK.ts
- Joystick
- pizza-empire/README.md
- HUD
- .constructor

## God Nodes (most connected - your core abstractions)
1. `Game` - 94 edges
2. `Game` - 93 edges
3. `GameStateImpl` - 33 edges
4. `box()` - 31 edges
5. `tr()` - 29 edges
6. `box()` - 26 edges
7. `SoundImpl` - 20 edges
8. `effectText()` - 20 edges
9. `HUD` - 19 edges
10. `cyl()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `Game` --references--> `HUD`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/hud.ts
- `Game` --references--> `Joystick`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/joystick.ts
- `wall()` --calls--> `box()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts
- `sign()` --calls--> `makeSign()`  [EXTRACTED]
  pizza-empire/src/Game.ts → pizza-empire/src/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (35 total, 11 thin omitted)

### Community 0 - "config/balance.ts"
Cohesion: 0.15
Nodes (22): axeDamage(), carryCapacity(), cartSpeed(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterInterval(), harvesterLoad() (+14 more)

### Community 1 - "models.ts"
Cohesion: 0.08
Nodes (46): beltLength(), shirtColor(), storageTier(), truckModel(), truckTripSeconds(), disposeTree(), mk(), box() (+38 more)

### Community 2 - "Game"
Cohesion: 0.06
Nodes (15): axeSwingSeconds(), streakMult(), territoryInfo(), treeCount(), treeHp(), worldSize(), tr(), zoneName() (+7 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.09
Nodes (18): LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), todayKey(), upgradeCost() (+10 more)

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

### Community 17 - "three/Game.ts"
Cohesion: 0.06
Nodes (33): CHAIN_IDS, exportBonus(), harvesterSpeed(), UPGRADE_IDS, ActiveOrder, CASH_SPOTS, CashPile, chainTier() (+25 more)

### Community 18 - "HUD"
Cohesion: 0.13
Nodes (8): start(), rewardGold(), updateAdButton(), HUD, open(), render(), open(), render()

### Community 19 - "HUD.ts"
Cohesion: 0.13
Nodes (15): BALANCE, COMPANY_STAGES, PERK_IDS, Lang, lang, listeners, onLangChange(), setLang() (+7 more)

### Community 20 - ".saleSummaryHTML"
Cohesion: 0.38
Nodes (4): companyStage(), saleGoal(), stageName(), territoryName()

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (25): BOUNDS, Box2, CAM_OFFSET, Cashier, checkerFloor(), Customer, Diner, EXIT (+17 more)

### Community 22 - "src/models.ts"
Cohesion: 0.09
Nodes (44): lowWall(), sign(), wall(), box(), boxGeo, bubbleTex, C, cyl() (+36 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.05
Nodes (40): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, CONVEYOR, CONVEYOR_Y (+32 more)

### Community 24 - "HUD"
Cohesion: 0.15
Nodes (3): render(), syncCarry(), fmt()

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (7): PadId, SAVE_KEY, HudCallbacks, game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 28 - ".update"
Cohesion: 0.14
Nodes (3): dist2(), idxSeed(), syncStack()

### Community 29 - ".updateDiners"
Cohesion: 0.19
Nodes (10): patience(), walk(), moveTo(), pick(), randomHair(), randomShirt(), animatePerson(), makeBubble() (+2 more)

### Community 30 - "CrazySDK.ts"
Cohesion: 0.12
Nodes (4): CGAdCallbacks, CGSdk, CrazySDK, IS_CRAZYGAMES_BUILD

## Knowledge Gaps
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `src/Game.ts`, `src/models.ts`, `models.ts`?**
  _High betweenness centrality (0.420) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `HUD`, `src/Game.ts`, `src/models.ts`, `HUD`, `save.ts`, `.update`, `.updateDiners`, `Joystick`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.06426182513139035 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `config/balance.ts`, `models.ts`, `three/Game.ts`, `HUD`, `HUD.ts`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._
- **Should `GameStateImpl` be split into smaller, more focused modules?**
  _Cohesion score 0.08549019607843138 - nodes in this community are weakly interconnected._