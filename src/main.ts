/**
 * Punto de entrada: arranca el juego 3D (Three.js), el HUD, el joystick y el SDK de CrazyGames.
 */
import { Game } from './three/Game';
import { HUD } from './ui/HUD';
import { Joystick } from './ui/Joystick';
import { GameState } from './systems/GameState';
import { Sound } from './systems/Sound';
import { CrazySDK } from './systems/CrazySDK';
import { Bridge } from './systems/Bridge';

async function start() {
  GameState.load();
  Sound.setMuted(GameState.data.muted);
  await CrazySDK.init();
  CrazySDK.loadingStart();

  // El HUD va primero: el juego agrega sus etiquetas adentro del HUD.
  const pause = () => {
    Bridge.joystick?.release();
    if (Bridge.game) Bridge.game.paused = true;
    CrazySDK.gameplayStop();
  };
  const resume = () => {
    if (Bridge.game) Bridge.game.paused = false;
    CrazySDK.gameplayStart();
  };

  const hud = new HUD({
    sell() {
      if (!GameState.canSell) return;
      pause();
      Sound.fanfare();
      CrazySDK.happytime();
      hud.modal(hud.saleSummaryHTML(), [
        {
          label: '🚚 ¡Mudarse!',
          cls: 'primary',
          onClick: () => {
            // Corte natural del juego = buen momento para un anuncio (sólo en CrazyGames).
            CrazySDK.midgameAd(() => {
              GameState.sellCompany();
              Bridge.game?.rebuild();
              resume();
            });
          },
        },
        { label: 'Todavía no', onClick: resume },
      ]);
    },
    reset() {
      pause();
      hud.modal('<h2>↺ ¿Reiniciar partida?</h2><p>Se borra todo: oro, mejoras, territorios y multiplicador.</p>', [
        {
          label: 'Sí, borrar todo',
          cls: 'danger',
          onClick: () => {
            GameState.reset();
            Bridge.game?.rebuild();
            resume();
          },
        },
        { label: 'Cancelar', cls: 'primary', onClick: resume },
      ]);
    },
  });
  Bridge.hud = hud;

  const game = new Game(document.getElementById('game')!);
  Bridge.game = game;

  // Joystick sobre el juego (dedo o mouse). Un toque corto = hachazo.
  Bridge.joystick = new Joystick(
    document.getElementById('game')!,
    () => Bridge.game?.manualSwing(),
    () => Sound.unlock(),
  );
  window.addEventListener('keydown', () => Sound.unlock(), { once: true });

  // Guardar al salir o al cambiar de pestaña
  const saveNow = () => GameState.save();
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      saveNow();
      CrazySDK.gameplayStop();
    } else if (!document.querySelector('#modal:not(.hidden)')) {
      CrazySDK.gameplayStart();
    }
  });

  // Evitar menú contextual y scroll con flechas/espacio dentro del iframe
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  });

  CrazySDK.loadingStop();
  CrazySDK.gameplayStart();

  // Para pruebas desde la consola del navegador
  (window as unknown as Record<string, unknown>).__tt = { game, GameState, Bridge };
}

void start();
