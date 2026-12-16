import './style.css';
import { Save } from './save';
import { Game } from './Game';
import { preload } from './kenney';

Save.load();
// los modelos de Kenney pesan poco: se esperan hasta 1,5 s como máximo
await Promise.race([preload(), new Promise((r) => setTimeout(r, 1500))]);
const game = new Game(document.getElementById('game')!);
// para el bot de pruebas
(window as unknown as { __pe: unknown }).__pe = { game, Save };
// sacar la pantalla de carga
requestAnimationFrame(() => {
  const boot = document.getElementById('boot');
  if (boot) {
    boot.classList.add('out');
    setTimeout(() => boot.remove(), 400);
  }
});
