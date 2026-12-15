# Graph Report - timber-tycoon  (2026-12-15)

## Corpus Check
- 37 files · ~58,904 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 743 nodes · 1685 edges · 32 communities (22 shown, 10 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 22 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f48b627f`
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
- HUD
- HUD.ts
- GameState.ts
- src/Game.ts
- src/models.ts
- src/balance.ts
- save.ts
- SoundImpl
- compilerOptions
- CrazySDK.ts
- fmt
- Joystick
- pizza-empire/README.md
- .constructor
- .buildShop

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `Game` - 81 edges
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
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts
- `start()` --calls--> `Game`  [EXTRACTED]
  src/main.ts → src/three/Game.ts
- `start()` --calls--> `HUD`  [EXTRACTED]
  src/main.ts → src/ui/HUD.ts
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (32 total, 10 thin omitted)

### Community 0 - "three/Game.ts"
Cohesion: 0.05
Nodes (56): beltLength(), carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult() (+48 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.06
Nodes (22): axeDamage(), axeSwingSeconds(), plankValue(), shipCapacity(), storageCapacity(), territoryInfo(), toolTier(), treeHp() (+14 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (24): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+16 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.10
Nodes (12): perkCost(), PerkId, perkInfo(), upgradeCost(), UpgradeId, zeroLevels(), zeroPerks(), zoneCost() (+4 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "Game"
Cohesion: 0.05
Nodes (14): cityIncomeMult(), dist2(), Game, patience(), walk(), idxSeed(), moveTo(), pick() (+6 more)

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
Cohesion: 0.24
Nodes (10): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+2 more)

### Community 20 - "GameState.ts"
Cohesion: 0.18
Nodes (10): BALANCE, LookNeed, MissionId, Bridge, CrazySDK, GameState, Listener, MissionDone (+2 more)

### Community 21 - "src/Game.ts"
Cohesion: 0.08
Nodes (24): BOUNDS, Box2, CAM_OFFSET, Cashier, Customer, Diner, EXIT, HAIRS (+16 more)

### Community 22 - "src/models.ts"
Cohesion: 0.10
Nodes (33): box(), boxGeo, bubbleTex, C, cyl(), makeBelt(), makeBuilding(), makeBush() (+25 more)

### Community 23 - "src/balance.ts"
Cohesion: 0.06
Nodes (34): AWARDS, BIG_COUNTER, CAMERA, CASHIER, CITIES, CITY_MULT_STEP, cityCostMult(), COUNTER (+26 more)

### Community 25 - "save.ts"
Cohesion: 0.21
Nodes (7): PadId, SAVE_KEY, HudCallbacks, game, Save, SaveData, Sound

### Community 27 - "compilerOptions"
Cohesion: 0.18
Nodes (10): compilerOptions, lib, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 29 - "CrazySDK.ts"
Cohesion: 0.13
Nodes (3): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD

### Community 30 - "fmt"
Cohesion: 0.33
Nodes (3): start(), rewardGold(), updateAdButton()

## Knowledge Gaps
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `three` connect `package.json` to `three/Game.ts`, `models.ts`, `src/Game.ts`, `src/models.ts`?**
  _High betweenness centrality (0.408) - this node is a cross-community bridge._
- **Should `three/Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05257936507936508 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `save.ts`, `.buildShop`, `src/Game.ts`, `Joystick`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08944793850454227 - nodes in this community are weakly interconnected._
- **Why does `Game` connect `Game` to `three/Game.ts`, `models.ts`, `GameState.ts`, `fmt`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.05958499904816295 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.08547008547008547 - nodes in this community are weakly interconnected._