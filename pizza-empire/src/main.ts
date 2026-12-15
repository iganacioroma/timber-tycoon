import './style.css';
import { Save } from './save';
import { Game } from './Game';

Save.load();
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
