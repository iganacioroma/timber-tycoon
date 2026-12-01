# Decisiones técnicas (y por qué)

| Fecha | Decisión | Por qué |
|---|---|---|
| 2026-12-01 | Phaser 3 + TypeScript + Vite | Liviano, conocido en CrazyGames, TypeScript evita errores. |
| 2026-12-01 | Gráficos dibujados con código (BootScene) | Carga instantánea, sin assets. Se pueden cambiar por imágenes después con las mismas keys. |
| 2026-12-01 | HUD en HTML/CSS, no dentro del canvas | Texto nítido, botones fáciles de tocar en celular. |
| 2026-12-01 | Joystick flotante + talado por cercanía | Mucho tráfico de CrazyGames es de celular. |
| 2026-12-01 | SDK de CrazyGames v3 desde el día 1, con fallback | Obligatorio para publicar. Fuera de CrazyGames no hace nada. |
| 2026-12-01 | Mejoras con niveles y costo creciente (`base × growth^nivel`) | Da motivos para volver; 4 mejoras de un solo nivel se agotan rápido. |
| 2026-12-01 | Guía con flecha en vez de tutorial | Lo que más retiene en los primeros 30 segundos. |
| 2026-12-01 | Todo el balance en `src/config/balance.ts` | Un solo lugar para ajustar números sin tocar lógica. |
| 2026-12-01 | Guardado en localStorage | Pedido en el MVP. Próximo paso: `SDK.data` de CrazyGames (guarda en la nube). |
| 2026-12-01 | Graphify para el "cerebro" del proyecto | Mapa del código + docs para buscar contexto rápido (`graphify-out/`). |
| 2026-12-01 | Mejoras visibles en el mapa + Acopio como cuello de botella (pedido de Ignacio) | El jugador ve dónde se traba la cadena y qué mejorar. La capacidad de carga sube con la herramienta en vez de ser otra mejora. |
| 2026-12-01 | Compra en el piso (cuadros) + ayudantes + pilas grandes, inspirado en el género (referencia: video de Idle Lumber Empire) | Se juega con el cuerpo, como en los idle de móvil exitosos. Identidad propia: leñador protagonista, arte propio. Sin anuncios hasta subir a CrazyGames. |
