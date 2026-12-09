# Graph Report - timber-tycoon  (2026-12-09)

## Corpus Check
- 25 files · ~40,380 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 501 nodes · 1188 edges · 23 communities (18 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c3282810`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- balance.ts
- models.ts
- Game
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- main.ts
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- playtest.cjs
- Game.ts
- HUD
- HUD.ts
- .applyUpgrades
- CrazySDKImpl
- GameState.ts

## God Nodes (most connected - your core abstractions)
1. `Game` - 96 edges
2. `GameStateImpl` - 40 edges
3. `tr()` - 31 edges
4. `box()` - 31 edges
5. `effectText()` - 20 edges
6. `SoundImpl` - 20 edges
7. `HUD` - 18 edges
8. `shadowAll()` - 18 edges
9. `fmt()` - 17 edges
10. `mat()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `Pad` --references--> `UpgradeId`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `axeDamage()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `effectText()` --calls--> `storageCapacity()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts
- `render()` --calls--> `perkInfo()`  [EXTRACTED]
  src/ui/HUD.ts → src/config/balance.ts
- `effectText()` --calls--> `harvesterLoad()`  [EXTRACTED]
  src/three/Game.ts → src/config/balance.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (23 total, 5 thin omitted)

### Community 0 - "balance.ts"
Cohesion: 0.14
Nodes (22): carryCapacity(), cartSpeed(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+14 more)

### Community 1 - "models.ts"
Cohesion: 0.09
Nodes (42): shirtColor(), mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo (+34 more)

### Community 2 - "Game"
Cohesion: 0.08
Nodes (10): axeDamage(), axeSwingSeconds(), storageCapacity(), treeHp(), truckCapacity(), truckModel(), tr(), dist2D() (+2 more)

### Community 3 - "package.json"
Cohesion: 0.09
Nodes (22): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.09
Nodes (8): MissionId, PerkId, UpgradeId, dayKey(), GameStateImpl, MissionDone, SaveData, Pad

### Community 6 - "CrazySDKImpl"
Cohesion: 0.10
Nodes (7): CGAdCallbacks, CGSdk, IS_CRAZYGAMES_BUILD, DeviceType, deviceType(), isHandheld(), QUALITY

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "main.ts"
Cohesion: 0.26
Nodes (5): BALANCE, Bridge, GameState, Sound, Joystick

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
Cohesion: 0.31
Nodes (6): botStep(), { chromium }, fs, levelOf(), pickPurchase(), steer()

### Community 17 - "Game.ts"
Cohesion: 0.07
Nodes (30): harvesterLoad(), shipCapacity(), streakMult(), zoneName(), CASH_SPOTS, CashPile, chainTier(), chipGeo (+22 more)

### Community 18 - "HUD"
Cohesion: 0.08
Nodes (15): start(), pause(), resume(), rewardGold(), showComeback(), tutorialDone(), updateAdButton(), ActiveOrder (+7 more)

### Community 19 - "HUD.ts"
Cohesion: 0.23
Nodes (11): companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang(), stageName() (+3 more)

### Community 20 - ".applyUpgrades"
Cohesion: 0.11
Nodes (13): beltLength(), storageTier(), territoryInfo(), toolTier(), treeCount(), truckTripSeconds(), worldSize(), toolName() (+5 more)

### Community 21 - "CrazySDKImpl"
Cohesion: 0.15
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 22 - "GameState.ts"
Cohesion: 0.16
Nodes (13): LookNeed, missionsFor(), perkCost(), perkInfo(), todayKey(), upgradeCost(), zeroLevels(), zeroPerks() (+5 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `balance.ts`, `models.ts`, `CrazySDKImpl`, `main.ts`, `Game.ts`, `HUD`, `.applyUpgrades`?**
  _High betweenness centrality (0.192) - this node is a cross-community bridge._
- **Should `balance.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13846153846153847 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09014675052410902 - nodes in this community are weakly interconnected._
- **Why does `GameStateImpl` connect `GameStateImpl` to `GameState.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.07847082494969819 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09333333333333334 - nodes in this community are weakly interconnected._