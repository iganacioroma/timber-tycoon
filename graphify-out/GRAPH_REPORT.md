# Graph Report - timber-tycoon  (2026-12-01)

## Corpus Check
- 21 files · ~9,644 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 208 nodes · 407 edges · 14 communities (9 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- GameScene.ts
- GameScene
- HUD
- package.json
- SoundImpl
- GameStateImpl
- CrazySDKImpl
- compilerOptions
- CrazySDK.ts
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md

## God Nodes (most connected - your core abstractions)
1. `GameScene` - 32 edges
2. `SoundImpl` - 19 edges
3. `GameStateImpl` - 15 edges
4. `UpgradeId` - 11 edges
5. `Tree` - 11 edges
6. `CrazySDKImpl` - 11 edges
7. `HUD` - 11 edges
8. `compilerOptions` - 10 edges
9. `truckCapacity()` - 7 edges
10. `🌲 Timber Tycoon: Exit & Expand` - 7 edges

## Surprising Connections (you probably didn't know these)
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `start()` --calls--> `HUD`  [EXTRACTED]
  src/main.ts → src/ui/HUD.ts
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts
- `GameScene` --references--> `Tree`  [EXTRACTED]
  src/scenes/GameScene.ts → src/objects/Tree.ts

## Import Cycles
- None detected.

## Communities (14 total, 5 thin omitted)

### Community 0 - "GameScene.ts"
Cohesion: 0.14
Nodes (26): phaser, axeDamage(), axeSwingSeconds(), BALANCE, harvesterInterval(), plankValue(), saleGoal(), sawProcessSeconds() (+18 more)

### Community 2 - "HUD"
Cohesion: 0.13
Nodes (4): start(), HUD, HUDHandlers, Joystick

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

### Community 8 - "CrazySDK.ts"
Cohesion: 0.18
Nodes (3): CGAdCallbacks, CGSdk, CrazySDK

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.25
Nodes (7): 🎮 CrazyGames, 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GameScene` connect `GameScene` to `GameScene.ts`, `HUD`?**
  _High betweenness centrality (0.175) - this node is a cross-community bridge._
- **Should `GameScene.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14082503556187767 - nodes in this community are weakly interconnected._
- **Why does `phaser` connect `GameScene.ts` to `package.json`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Should `GameScene` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `GameScene.ts`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **Should `HUD` be split into smaller, more focused modules?**
  _Cohesion score 0.13157894736842105 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.11695906432748537 - nodes in this community are weakly interconnected._