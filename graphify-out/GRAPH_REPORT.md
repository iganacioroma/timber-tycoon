# Graph Report - timber-tycoon  (2026-12-02)

## Corpus Check
- 24 files · ~29,430 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 425 nodes · 983 edges · 17 communities (12 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aac0dabb`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Game.ts
- models.ts
- Game
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- HUD.ts
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- playtest.cjs

## God Nodes (most connected - your core abstractions)
1. `Game` - 75 edges
2. `GameStateImpl` - 27 edges
3. `box()` - 27 edges
4. `SoundImpl` - 20 edges
5. `tr()` - 19 edges
6. `effectText()` - 19 edges
7. `shadowAll()` - 16 edges
8. `mat()` - 14 edges
9. `CrazySDKImpl` - 13 edges
10. `cyl()` - 13 edges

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

## Communities (17 total, 5 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.07
Nodes (49): carryCapacity(), CHAIN_IDS, COMPANY_STAGES, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount(), harvesterInterval() (+41 more)

### Community 1 - "models.ts"
Cohesion: 0.07
Nodes (48): beltLength(), storageTier(), territoryInfo(), treeCount(), treeHp(), truckModel(), truckTripSeconds(), worldSize() (+40 more)

### Community 2 - "Game"
Cohesion: 0.09
Nodes (9): axeDamage(), axeSwingSeconds(), harvesterLoad(), storageCapacity(), tr(), zoneName(), dist2D(), Game (+1 more)

### Community 3 - "package.json"
Cohesion: 0.10
Nodes (22): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.11
Nodes (10): PerkId, upgradeCost(), UpgradeId, zeroLevels(), zeroPerks(), zoneCost(), freshSave(), GameStateImpl (+2 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.16
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "HUD.ts"
Cohesion: 0.05
Nodes (30): BALANCE, companyStage(), saleGoal(), Lang, lang, listeners, onLangChange(), setLang() (+22 more)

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

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `HUD.ts`, `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07164404223227752 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.06921529175050302 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `HUD.ts`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.09216589861751152 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09782608695652174 - nodes in this community are weakly interconnected._