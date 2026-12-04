# Graph Report - timber-tycoon  (2026-12-04)

## Corpus Check
- 26 files · ~40,711 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .woff2 1)

## Summary
- 512 nodes · 1256 edges · 18 communities (13 shown, 5 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `08b4c6a0`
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
- 🌲 Timber Tycoon: Exit & Expand
- Visión del juego
- single-file.mjs
- CLAUDE.md
- DECISIONS.md
- deploy.yml
- vite-env.d.ts
- playtest.cjs
- HUD
- .applyUpgrades

## God Nodes (most connected - your core abstractions)
1. `Game` - 93 edges
2. `box()` - 36 edges
3. `GameStateImpl` - 33 edges
4. `tr()` - 29 edges
5. `variantC()` - 20 edges
6. `SoundImpl` - 20 edges
7. `effectText()` - 20 edges
8. `mat()` - 20 edges
9. `shadowAll()` - 18 edges
10. `HUD` - 17 edges

## Surprising Connections (you probably didn't know these)
- `logPile()` --calls--> `makeLog()`  [EXTRACTED]
  tools/covers/cover.ts → src/three/models.ts
- `variantA()` --calls--> `makeLog()`  [EXTRACTED]
  tools/covers/cover.ts → src/three/models.ts
- `cash()` --calls--> `box()`  [EXTRACTED]
  tools/covers/cover.ts → src/three/models.ts
- `hero()` --calls--> `box()`  [EXTRACTED]
  tools/covers/cover.ts → src/three/models.ts
- `hero()` --calls--> `makeTool()`  [EXTRACTED]
  tools/covers/cover.ts → src/three/models.ts

## Import Cycles
- 3-file cycle: `src/systems/CrazySDK.ts -> src/systems/Sound.ts -> src/systems/GameState.ts -> src/systems/CrazySDK.ts`

## Communities (18 total, 5 thin omitted)

### Community 0 - "Game.ts"
Cohesion: 0.06
Nodes (55): axeDamage(), carryCapacity(), cartSpeed(), CHAIN_IDS, exportBonus(), furnitureCraftSeconds(), furnitureValueMult(), harvesterCount() (+47 more)

### Community 1 - "models.ts"
Cohesion: 0.08
Nodes (66): mk(), box(), boxGeo, C, cyl(), logBodyGeo, logEndGeo, makeBelt() (+58 more)

### Community 2 - "Game"
Cohesion: 0.09
Nodes (7): axeSwingSeconds(), treeHp(), truckModel(), tr(), dist2D(), Game, makeLog()

### Community 3 - "package.json"
Cohesion: 0.10
Nodes (22): dependencies, three@^0.170.0, description, devDependencies, @types/three@^0.170.0, typescript@^5.9.0, vite@^6.4.0, name (+14 more)

### Community 5 - "GameStateImpl"
Cohesion: 0.08
Nodes (20): LookNeed, MissionId, missionsFor(), perkCost(), PerkId, perkInfo(), saleGoal(), todayKey() (+12 more)

### Community 6 - "CrazySDKImpl"
Cohesion: 0.07
Nodes (7): Próximos pasos (fuera del MVP), CGAdCallbacks, CGSdk, CrazySDK, CrazySDKImpl, finish(), IS_CRAZYGAMES_BUILD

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
Cohesion: 0.16
Nodes (10): { chromium }, path, sizes, vs, botStep(), { chromium }, fs, levelOf() (+2 more)

### Community 18 - "HUD"
Cohesion: 0.06
Nodes (28): BALANCE, COMPANY_STAGES, companyStage(), PERK_IDS, Lang, lang, listeners, onLangChange() (+20 more)

### Community 19 - ".applyUpgrades"
Cohesion: 0.11
Nodes (12): beltLength(), storageTier(), territoryInfo(), treeCount(), truckTripSeconds(), worldSize(), toolName(), upgradeName() (+4 more)

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Game` connect `Game` to `Game.ts`, `models.ts`, `HUD`, `.applyUpgrades`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Should `Game.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.05952380952380952 - nodes in this community are weakly interconnected._
- **Why does `three` connect `package.json` to `Game.ts`, `models.ts`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `models.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.07689678742310321 - nodes in this community are weakly interconnected._
- **Why does `SoundImpl` connect `SoundImpl` to `HUD`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Should `Game` be split into smaller, more focused modules?**
  _Cohesion score 0.08717948717948718 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.09782608695652174 - nodes in this community are weakly interconnected._