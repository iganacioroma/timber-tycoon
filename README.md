# 🌲 Timber Tycoon: Exit & Expand

Juego tycoon para navegador pensado para **CrazyGames**.
Talá árboles, dejá los troncos en la cinta, el aserradero los corta, el acopio
guarda los tablones y los camiones los venden. Ganá oro,
mejorá tu aserradero y **vendé la empresa** para mudarte a un territorio más grande
con un multiplicador permanente.

Hecho en **3D con Three.js + TypeScript + Vite**. Sin modelos, imágenes ni audios para descargar:
todo se arma y suena con código (arte low-poly propio), así que carga al instante.

**Todo evoluciona con lo que comprás:** el aserradero pasa de cobertizo de madera a galpón de chapa,
nave industrial y fábrica; el acopio crece y suma techo; los camiones pasan de camioneta a semirremolque;
la herramienta mejora para **todo el equipo** (vos y los ayudantes). Sumando niveles la empresa sube de
etapa: 🏚️ Aserradero familiar → 🏠 Aserradero mediano → 🏭 Planta industrial → 🌎 Fábrica internacional
(aparecen oficinas, cerco, grúa, contenedores y banderas).

---

## ▶️ Cómo jugar

| Acción | Teclado / mouse | Celular |
|---|---|---|
| Moverse | WASD o flechas | Arrastrá el dedo en cualquier lado (joystick) |
| Talar | Acercate al árbol (es automático) · Espacio o clic para golpear | Acercate al árbol |
| Juntar troncos | Pasá cerca (efecto imán) | Igual |
| Entregar troncos | Pisá el círculo 🪵 en la punta de la cinta | Igual |
| Enviar el camión antes de llenarse | Pisá la plataforma amarilla **ENVIAR** | Igual |
| Mejoras | Parate arriba de un cuadro de compra en el piso (tu oro se va cargando) | Igual |

Los camiones salen solos cuando se llenan (o si esperan mucho sin carga nueva).

### Las 6 mejoras (se compran en el piso y se ven en el mapa)

| Mejora | Qué hace | Qué cambia en el mapa |
|---|---|---|
| 🪓 Hacha | Más daño y velocidad. Cada 4 niveles: nueva herramienta y llevás +5 troncos | Hacha → Hacha doble → Motosierra → Motosierra Pro |
| 👷 Ayudante | Contratás un leñador que tala y lleva troncos a la cinta solo | Aparece un leñador de casco amarillo (hasta 6) |
| 🚜 Taladora | Tala sola cada X segundos | La cinta crece hacia el bosque (caminás menos) |
| ⚙️ Sierra | Corta más rápido y el tablón vale más | Cada 3 niveles el aserradero suma una boca (hasta 4) |
| 🏗️ Acopio | Guarda más tablones | Barra de capacidad; en rojo cuando se llena |
| 🚚 Camión | Más carga y viajes más rápidos | Cada 3 niveles se abre otro lugar del patio = otro camión (hasta 4) |

**Cuello de botella:** si el acopio se llena, el aserradero se frena. Si entran más troncos
de los que se cortan, el aserradero se satura. La parte trabada se marca en rojo y su cuadro
de compra dice "⚠ Mejorame".
Cuando la barra de **Valor empresa** se llena, aparece **¡Vender Empresa!**

---

## 🧪 Cómo probarlo en tu compu

Necesitás [Node.js](https://nodejs.org) 18 o más nuevo.

```bash
npm install      # una sola vez
npm run dev      # abre el juego en http://localhost:5173 (se recarga solo al guardar cambios)
```

Otros comandos:

```bash
npm run build         # versión final en la carpeta dist/ (la que se sube a CrazyGames)
npm run build:single  # todo el juego en UN archivo: dist-single/index.html
```

Truco para probar rápido: en la consola del navegador (F12) escribí
`__tt.GameState.addGold(5000)` para darte oro.

---

## ⚖️ Dónde cambiar el balance

**Todo está en un solo archivo:** [`src/config/balance.ts`](src/config/balance.ts)

| Querés cambiar… | Buscá |
|---|---|
| Velocidad del leñador, cuántos troncos lleva | `player` |
| Vida de los árboles, troncos que sueltan, tiempo de rebrote | `tree` |
| Cuánto vale un tablón | `economy.plankBaseValue` |
| Costo y efecto de cada mejora | `upgrades.axe / helpers / harvester / saw / storage / truck` |
| Qué tan rápido cobra un cuadro de compra | `pads.secondsToFill` |
| Meta para vender la empresa, multiplicador por venta | `prestige` |
| Nombres y colores de los territorios | `TERRITORIES` |

Fórmula de costos: `costo = baseCost × growth ^ nivel`.

---

## 🗂️ Cómo está organizado el código

```
src/
  config/balance.ts     ← TODOS los números del juego
  main.ts               ← arranque: juego 3D + HUD + joystick + SDK
  three/models.ts       ← modelos 3D low-poly hechos con código (árboles, gente, edificios, camiones)
  three/Game.ts         ← el mundo 3D y toda la lógica: talar, cinta, sierra, acopio, camiones,
                          cuadros de compra, ayudantes, etapas y guía
  systems/GameState.ts  ← oro, mejoras, venta, guardado (localStorage)
  systems/Sound.ts      ← sonidos sintetizados (Web Audio)
  systems/CrazySDK.ts   ← SDK de CrazyGames (seguro si no está)
  systems/Bridge.ts     ← conecta HUD y escena
  ui/HUD.ts             ← interfaz HTML (oro, etapa, barra de venta, ventanas)
  ui/Joystick.ts        ← joystick táctil / mouse
  style.css             ← estilos del HUD
docs/                   ← visión, decisiones y próximos pasos
graphify-out/           ← "cerebro" del proyecto (mapa del código)
```

## 🧠 El "cerebro" del proyecto (Graphify)

`graphify-out/` tiene un mapa del código y la documentación generado con
[Graphify](https://github.com/Graphify-Labs/graphify):

- `graphify-out/graph.html` → abrilo en el navegador para ver el mapa interactivo.
- `graphify-out/GRAPH_REPORT.md` → resumen en texto (lo usan las IAs para tener contexto rápido).

Para actualizarlo después de cambiar código:

```bash
pip install graphifyy
graphify update .
```

## 🎮 CrazyGames (versión aparte, con anuncios)

Hay **dos versiones** del mismo juego:

| Comando | Para qué | SDK y anuncios | Idioma inicial |
|---|---|---|---|
| `npm run build` | Web (GitHub Pages) | **No** (el SDK ni se descarga) | Español |
| `npm run build:crazygames` | Subir a CrazyGames → genera `timber-tycoon-crazygames.zip` | Sí | Inglés |

La versión CrazyGames (`.env.crazygames` activa `VITE_PLATFORM=crazygames`):
avisa *jugando/pausa*, muestra un anuncio *midgame* al vender la empresa, y un botón
**📺 +oro** opcional (anuncio con recompensa) que aparece cada `ads.rewardedCooldownSeconds`.
El sonido se silencia durante los anuncios. Los números están en `balance.ts` → `ads`.
Ambas versiones tienen botón **EN/ES** para cambiar idioma (textos en `src/i18n.ts`).
