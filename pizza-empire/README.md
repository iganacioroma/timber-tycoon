# 🍕 Pizza Empire

Juego nuevo (después de Timber Tycoon). Misma mecánica que funcionó: caminás, juntás pizzas de los hornos,
las dejás en el mostrador, los clientes pagan y pisás cuadros para comprar. El local crece a la vista:
**food truck → pizzería → restaurante → nueva ciudad** (x1.5 de ganancias para siempre).

Lecciones de Timber aplicadas: un solo cuadro al principio, cero ventanas en el primer minuto,
primera compra en segundos, todo en inglés, pensado para celular parado.

- Números de balance: `src/balance.ts` (no hardcodear números en la lógica).
- Compilar: `npm run build:pizza` (desde la raíz del repo). Sale en `pizza-empire/dist/`.
- Probar con bot: `npx vite preview pizza-empire --port 4180` y `npm run playtest:pizza -- 14` (minutos de juego).
- En GitHub Pages se publica en `/timber-tycoon/pizza/` al subir a `main`.

Bot (v0.2, 15/12/2026): con propina x2 y clientes que se van. Jugando activo: restaurante 4:36, nueva ciudad 9:07. Sin cargar vos (LAZY=1): restaurante 11:16 (el jugador importa).
Una persona real tarda más o menos 1,5 veces lo que tarda el bot.
Bot (v0.4, nivel 1 nuevo): local chico → pizzería con cocina atrás y mesada. Activo: pizzería 0:56, restaurante 7:01. El final del nivel todavía es lento (se rebalancea en la parte B).
