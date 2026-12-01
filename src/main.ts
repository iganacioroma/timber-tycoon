/**
 * Punto de entrada: arranca Phaser, el HUD, el joystick y el SDK de CrazyGames.
 */
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { HUD } from './ui/HUD';
import { Joystick } from './ui/Joystick';
import { GameState } from './systems/GameState';
import { Sound } from './systems/Sound';
import { CrazySDK } from './systems/CrazySDK';
import { Bridge } from './systems/Bridge';
import { UpgradeId } from './config/balance';

async function start() {
  GameState.load();
  await CrazySDK.init();
  CrazySDK.loadingStart();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#3d6b2a',
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    physics: { default: 'arcade', arcade: { debug: false } },
    input: { activePointers: 2 },
    render: { antialias: true, roundPixels: false },
    scene: [BootScene, GameScene],
  });

  // Pausar / reanudar la escena (para menús y anuncios)
  const pause = () => {
    Bridge.joystick?.release();
    if (game.scene.isActive('Game')) game.scene.pause('Game');
    CrazySDK.gameplayStop();
  };
  const resume = () => {
    if (game.scene.isPaused('Game')) game.scene.resume('Game');
    CrazySDK.gameplayStart();
  };

  const hud = new HUD({
    buy(id: UpgradeId) {
      Sound.unlock();
      if (GameState.buy(id)) {
        Sound.upgrade();
        Bridge.scene?.onUpgradeBought(id);
      } else {
        Sound.error();
      }
    },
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
            // Corte natural del juego = buen momento para un anuncio.
            CrazySDK.midgameAd(() => {
              GameState.sellCompany();
              game.scene.getScene('Game').scene.restart();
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
            game.scene.getScene('Game').scene.restart();
            resume();
          },
        },
        { label: 'Cancelar', cls: 'primary', onClick: resume },
      ]);
    },
  });
  Bridge.hud = hud;

  // Joystick sobre el canvas (dedo o mouse). Un toque corto = hachazo.
  Bridge.joystick = new Joystick(
    document.getElementById('game')!,
    () => Bridge.scene?.manualSwing(),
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

  game.events.once('ready', () => {
    CrazySDK.loadingStop();
    CrazySDK.gameplayStart();
  });

  // Para pruebas desde la consola del navegador
  (window as unknown as Record<string, unknown>).__tt = { game, GameState, Bridge };
}

void start();
