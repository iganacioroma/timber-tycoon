# Graph Report - timber-tycoon  (2026-12-01)

## Corpus Check
- 24 files · ~13,470 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 283 nodes · 591 edges · 17 communities (10 shown, 7 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 6 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `37dfeb51`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- GameScene.ts
- GameScene
- HUD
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
- Tree
- BuyPad

## God Nodes (most connected - your core abstractions)
1. `GameScene` - 42 edges
2. `SoundImpl` - 19 edges
3. `UpgradeId` - 18 edges
4. `GameStateImpl` - 17 edges
5. `BuyPad` - 14 edges
6. `Tree` - 14 edges
7. `HUD` - 13 edges
8. `effectText()` - 11 edges
9. `Helper` - 11 edges
10. `CrazySDKImpl` - 11 edges

## Surprising Connections (you probably didn't know these)
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `HUD` --references--> `UpgradeId`  [EXTRACTED]
  src/ui/HUD.ts → src/config/balance.ts
- `GameScene` --references--> `BuyPad`  [EXTRACTED]
  src/scenes/GameScene.ts → src/objects/BuyPad.ts
- `GameScene` --references--> `Helper`  [EXTRACTED]
  src/scenes/GameScene.ts → src/objects/Helper.ts
- `GameScene` --references--> `Tree`  [EXTRACTED]
  src/scenes/GameScene.ts → src/objects/Tree.ts

## Import Cycles
- None detected.

## Communities (17 total, 7 thin omitted)

### Community 0 - "GameScene.ts"
Cohesion: 0.15
Nodes (34): axeDamage(), axeSwingSeconds(), BALANCE, beltLength(), carryCapacity(), harvesterInterval(), plankValue(), saleGoal() (+26 more)

### Community 3 - "package.json"
Cohesion: 0.12
Nodes (17): dependencies, phaser@3.90.0, description, devDependencies, typescript@^5.9.0, vite@^6.4.0, name, private (+9 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.21
Nodes (4): UpgradeId, freshSave(), GameStateImpl, SaveData

### Community 6 - "CrazySDKImpl"
Cohesion: 0.19
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "main.ts"
Cohesion: 0.09
Nodes (8): phaser, start(), BootScene, Bridge, CGAdCallbacks, CGSdk, CrazySDK, Joystick

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.22
Nodes (8): 🎮 CrazyGames, 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), Las 6 mejoras (se compran en el piso y se ven en el mapa), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

### Community 14 - "deploy.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

### Community 15 - "Tree"
Cohesion: 0.18
Nodes (3): Helper, HelperWorld, Tree

## Knowledge Gaps
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GameScene` connect `GameScene` to `main.ts`, `GameScene.ts`, `BuyPad`, `Tree`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Should `GameScene` be split into smaller, more focused modules?**
  _Cohesion score 0.13655761024182078 - nodes in this community are weakly interconnected._
- **Why does `phaser` connect `main.ts` to `GameScene.ts`, `package.json`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11695906432748537 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `GameScene.ts`?**
  _High betweenness centrality (0.099) - this node is a cross-community bridge._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08866995073891626 - nodes in this community are weakly interconnected._
- **Should `deploy.yml` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._