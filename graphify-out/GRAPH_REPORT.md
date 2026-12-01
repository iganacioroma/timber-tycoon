# Graph Report - timber-tycoon  (2026-12-01)

## Corpus Check
- 22 files · ~11,425 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 1 file(s) not represented in the graph (top: (none) 1)

## Summary
- 254 nodes · 493 edges · 16 communities (10 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 5 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `33629a77`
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

## God Nodes (most connected - your core abstractions)
1. `GameScene` - 38 edges
2. `SoundImpl` - 19 edges
3. `UpgradeId` - 15 edges
4. `GameStateImpl` - 15 edges
5. `HUD` - 13 edges
6. `CrazySDKImpl` - 11 edges
7. `Tree` - 11 edges
8. `compilerOptions` - 10 edges
9. `toolTier()` - 7 edges
10. `storageCapacity()` - 7 edges

## Surprising Connections (you probably didn't know these)
- `SaveData` --references--> `UpgradeId`  [EXTRACTED]
  src/systems/GameState.ts → src/config/balance.ts
- `HUD` --references--> `UpgradeId`  [EXTRACTED]
  src/ui/HUD.ts → src/config/balance.ts
- `start()` --calls--> `HUD`  [EXTRACTED]
  src/main.ts → src/ui/HUD.ts
- `GameScene` --references--> `Tree`  [EXTRACTED]
  src/scenes/GameScene.ts → src/objects/Tree.ts
- `start()` --calls--> `Joystick`  [EXTRACTED]
  src/main.ts → src/ui/Joystick.ts

## Import Cycles
- None detected.

## Communities (16 total, 6 thin omitted)

### Community 0 - "GameScene.ts"
Cohesion: 0.13
Nodes (28): axeDamage(), axeSwingSeconds(), BALANCE, beltLength(), carryCapacity(), harvesterInterval(), plankValue(), saleGoal() (+20 more)

### Community 1 - "GameScene"
Cohesion: 0.14
Nodes (4): storageCapacity(), truckCapacity(), truckTripSeconds(), GameScene

### Community 3 - "package.json"
Cohesion: 0.11
Nodes (18): dependencies, phaser@3.90.0, description, devDependencies, typescript@^5.9.0, vite@^6.4.0, name, private (+10 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.19
Nodes (5): upgradeCost(), UpgradeId, freshSave(), GameStateImpl, SaveData

### Community 6 - "CrazySDKImpl"
Cohesion: 0.19
Nodes (3): Próximos pasos (fuera del MVP), CrazySDKImpl, finish()

### Community 7 - "compilerOptions"
Cohesion: 0.17
Nodes (11): compilerOptions, esModuleInterop, isolatedModules, lib, module, moduleResolution, noUnusedLocals, skipLibCheck (+3 more)

### Community 8 - "main.ts"
Cohesion: 0.09
Nodes (7): start(), BootScene, Bridge, CGAdCallbacks, CGSdk, CrazySDK, Joystick

### Community 9 - "🌲 Timber Tycoon: Exit & Expand"
Cohesion: 0.22
Nodes (8): 🎮 CrazyGames, 🗂️ Cómo está organizado el código, ▶️ Cómo jugar, 🧪 Cómo probarlo en tu compu, ⚖️ Dónde cambiar el balance, 🧠 El "cerebro" del proyecto (Graphify), Las 5 mejoras (todas se ven en el mapa), 🌲 Timber Tycoon: Exit & Expand

### Community 10 - "Visión del juego"
Cohesion: 0.33
Nodes (5): Idea en una línea, Loop principal, Público y plataforma, Sensación buscada, Visión del juego

### Community 14 - "deploy.yml"
Cohesion: 0.07
Nodes (26): concurrency, cancel-in-progress, group, environment, runs-on, steps, name, url (+18 more)

## Knowledge Gaps
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GameScene` connect `GameScene` to `main.ts`, `GameScene.ts`, `Tree`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **Should `GameScene.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1282051282051282 - nodes in this community are weakly interconnected._
- **Why does `phaser` connect `package.json` to `main.ts`, `GameScene.ts`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **Should `GameScene` be split into smaller, more focused modules?**
  _Cohesion score 0.14393939393939395 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `GameScene.ts`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.10952380952380952 - nodes in this community are weakly interconnected._
- **Should `main.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08994708994708994 - nodes in this community are weakly interconnected._