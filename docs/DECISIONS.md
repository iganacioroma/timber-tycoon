# Decisiones técnicas (y por qué)

| Fecha | Decisión | Por qué |
|---|---|---|
| 2026-12-01 | Phaser 3 + TypeScript + Vite (reemplazado por Three.js, ver abajo) | Liviano, conocido en CrazyGames, TypeScript evita errores. |
| 2026-12-01 | Gráficos dibujados con código (BootScene) | Carga instantánea, sin assets. Se pueden cambiar por imágenes después con las mismas keys. |
| 2026-12-01 | HUD en HTML/CSS, no dentro del canvas | Texto nítido, botones fáciles de tocar en celular. |
| 2026-12-01 | Joystick flotante + talado por cercanía | Mucho tráfico de CrazyGames es de celular. |
| 2026-12-01 | SDK de CrazyGames v3 desde el día 1, con fallback | Obligatorio para publicar. Fuera de CrazyGames no hace nada. |
| 2026-12-01 | Mejoras con niveles y costo creciente (`base × growth^nivel`) | Da motivos para volver; 4 mejoras de un solo nivel se agotan rápido. |
| 2026-12-01 | Guía con flecha en vez de tutorial | Lo que más retiene en los primeros 30 segundos. |
| 2026-12-01 | Todo el balance en `src/config/balance.ts` | Un solo lugar para ajustar números sin tocar lógica. |
| 2026-12-01 | Guardado: localStorage en la web, módulo `SDK.data` en CrazyGames | El progreso sigue al usuario de CrazyGames. También respeta su botón de silencio (`muteAudio`). |
| 2026-12-01 | Graphify para el "cerebro" del proyecto | Mapa del código + docs para buscar contexto rápido (`graphify-out/`). |
| 2026-12-01 | Mejoras visibles en el mapa + Acopio como cuello de botella (pedido de Ignacio) | El jugador ve dónde se traba la cadena y qué mejorar. La capacidad de carga sube con la herramienta en vez de ser otra mejora. |
| 2026-12-01 | Compra en el piso (cuadros) + ayudantes + pilas grandes, inspirado en el género (referencia: video de Idle Lumber Empire) | Se juega con el cuerpo, como en los idle de móvil exitosos. Identidad propia: leñador protagonista, arte propio. Sin anuncios hasta subir a CrazyGames. |
| 2026-12-01 | Pasamos de Phaser (2D) a **Three.js (3D)** con cámara isométrica (pedido de Ignacio) | Más cerca de la calidad del video de referencia. Modelos low-poly hechos con código: arte propio y carga instantánea. |
| 2026-12-01 | Todo evoluciona con las compras + 4 etapas de empresa (familiar → mediano → industrial → internacional) | Es lo que más le gusta a Ignacio: ver crecer galpones, herramientas, acopio, camiones y el predio. |
| 2026-12-01 | La herramienta mejora para todo el equipo (jugador + ayudantes) | Pedido de Ignacio: los ayudantes usan la misma herramienta, pegan más fuerte y cargan más. |
| 2026-12-01 | Versión CrazyGames separada por variable de compilación (`npm run build:crazygames`) | Pedido de Ignacio: los anuncios y el SDK no tocan la versión web que él usa. |
| 2026-12-01 | Inglés por defecto en CrazyGames, español en la web, botón EN/ES en ambas | Requisito de CrazyGames ("Default language is English"). |
| 2026-12-01 | Anuncios: midgame sólo al vender la empresa + rewarded opcional (📺 +oro, cada 150 s) | Pocos anuncios y en cortes naturales, como piden las guías de CrazyGames. |
| 2026-12-02 | Mapa más grande: 4 zonas que se desbloquean pisando una "tranquera" (Pinar, Monte de Robles, Montaña Nevada, Secuoyas) | Pedido de Ignacio: el juego se terminaba rápido. Cada zona tiene árboles más duros que valen más (x1.6 a x6) y su propia cinta hasta el aserradero. |
| 2026-12-02 | La cámara se aleja con cada zona abierta (+12% por zona, además de la etapa) | Pedido de Ignacio: "a medida que crece el mapa la cámara abarca más terreno". |
| 2026-12-02 | Meta de venta del territorio 1: 1.200 → 12.000 | Con zonas el primer territorio dura más (bot perfecto: ~11 min para vender, ~27 min para abrir todo). |
| 2026-12-02 | Cadena de producción en una zona de fábricas abajo del predio: Mueblería (tablones → muebles), Puerto con barco (exporta), Papelera (aserrín del aserradero → papel) | Paso 2 del plan de Ignacio. Se construyen en orden (Mueblería → Puerto → Papelera) y crecen con los niveles. La Mueblería tiene prioridad sobre los camiones para tomar tablones. |
| 2026-12-02 | Los ayudantes se reparten por zona (empezando por la madera más cara) | Ignacio: "los trabajadores no van a los mapas de los costados". |
| 2026-12-02 | La Taladora pasa a ser una máquina que anda sola: va al mejor árbol abierto, lo corta y deja los troncos en el aro más cercano | Ignacio: "comprar taladora no tiene mucho sentido". Antes tiraba un tronco a la cinta cada tantos segundos. |
| 2026-12-02 | Pedidos: piden 80–115% de lo que entra en el Acopio, pagan x1.8 y mientras duran los tablones se guardan para el pedido | Ignacio: el Acopio había perdido sentido. Ahora agrandarlo permite cumplir pedidos más grandes. |
| 2026-12-02 | La Mueblería trae el muelle y un barco de regalo (Puerto nivel 1) | Ignacio: sin barco la madera se iba a la mueblería y no se juntaba plata. |
| 2026-12-02 | Taladora: cada 4 niveles suma otra máquina (hasta 4) | Ignacio: las mejoras sólo alargaban la cinta. |
| 2026-12-02 | Estrellas ⭐ al vender + 8 mejoras permanentes; las mejoras cuestan x2.4 por territorio y la meta crece x3.8 | Paso 3. El bot crítico mostró que sin esto los territorios 2+ se pasaban en 2–3 minutos. |
| 2026-12-02 | Árbol dorado cada ~80 s (madera x5, sólo para el jugador) | Momento de sorpresa para que el jugador se mueva por el mapa. |
| 2026-12-02 | Bot crítico `npm run playtest` (tools/playtest.cjs) | Juega solo 40 min simulados y escribe un informe de ritmo, cuellos de botella y errores. |
| 2026-12-02 | Madera talada a mano vale x2 + racha (hasta x2.5) + Cuatriciclo (más velocidad y carga) | Mejora 1 del bot: el jugador aportaba sólo 5% del valor. |
| 2026-12-02 | Tablero de pedidos: 3 para elegir (chico/grande/urgente o muebles/papel) con camión especial | Mejora 2: el pedido único salía siempre igual. |
| 2026-12-02 | 13 mejoras permanentes en 3 ramas que se abren con ⭐ ganadas (0, 8, 20, 40) | Mejora 3: a los 60 min estaban todas al máximo. |
| 2026-12-02 | Techos más altos (hacha/sierra/camión 25, acopio 30, taladora 20, cadena 20) y saltos visuales | Mejora 4: sierra láser, doble acoplado, grúa puente, cosechadoras pro, motosierra de oro/láser. |
| 2026-12-02 | Árbol gigante (1 por territorio), tormenta, 3 misiones diarias y ropa para el equipo | Mejora 5: contenido nuevo. La ropa es sólo estética. |
| 2026-12-02 | La plata de las ventas se apila al costado (camiones/pedidos y muelle) y el jugador la junta para comprar | Ignacio: que el jugador influya; ya no llega sola. |
| 2026-12-02 | Cuatriciclo = compra única (+35% velocidad, +6 de carga) | Ignacio: subirle niveles no tenía sentido. |
| 2026-12-02 | Pedido grande paga x2.4 pero con tiempo justo; meta 15K y x4.3 por territorio | El bot ganaba siempre con el grande y el ritmo se había acelerado. |
