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

Bot (v0.1, 15/12/2026): 1ra compra a los 2 s, pizzería 1:04, restaurante 4:54, nueva ciudad 9:19.
Una persona real tarda más o menos 1,5 veces lo que tarda el bot.
