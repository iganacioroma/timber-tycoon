import './style.css';
import { Save } from './save';
import { Game } from './Game';
import { preload } from './kenney';
import { preload as preloadKay } from './kaykit';
import { Crazy } from './crazy';

await Crazy.init();
Crazy.loadingStart();
Save.load();
// los modelos de Kenney pesan poco: se esperan hasta 1,5 s como máximo
await Promise.race([Promise.all([preload(), preloadKay()]), new Promise((r) => setTimeout(r, 2500))]);
const game = new Game(document.getElementById('game')!);
Crazy.loadingStop();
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
