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
import { BALANCE } from './config/balance';
import { fmt } from './systems/GameState';
import { tr } from './i18n';

async function start() {
  await CrazySDK.init(); // primero el SDK: en CrazyGames el guardado vive ahí
  CrazySDK.loadingStart();
  GameState.load();
  // Ganancias mientras no estabas: se calculan y se dan YA (antes de cualquier guardado),
  // así no se pierden aunque cierre sin tocar el botón.
  const offline = GameState.offlineEarnings();
  if (offline.gold > 0) {
    GameState.addGold(offline.gold);
    GameState.save();
  }
  Sound.setMuted(GameState.data.muted); // (ojo: esto guarda, por eso va después de calcular lo offline)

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
          label: tr().move,
          cls: 'primary',
          onClick: () => {
            // Corte natural del juego = buen momento para un anuncio (sólo en CrazyGames).
            CrazySDK.midgameAd(() => {
              GameState.sellCompany();
              Bridge.game?.rebuild();
              // después de vender: gastar las estrellas
              hud.perksModal(() => Bridge.game?.refreshUpgrades(), resume);
            });
          },
        },
        { label: tr().notYet, onClick: resume },
      ]);
    },
    reset() {
      pause();
      hud.modal(`<h2>${tr().resetTitle}</h2><p>${tr().resetText}</p>`, [
        {
          label: tr().resetYes,
          cls: 'danger',
          onClick: () => {
            GameState.reset();
            Bridge.game?.rebuild();
            resume();
          },
        },
        { label: tr().cancel, cls: 'primary', onClick: resume },
      ]);
    },
    perks() {
      pause();
      hud.perksModal(() => Bridge.game?.refreshUpgrades(), resume);
    },
    orders() {
      const g = Bridge.game;
      if (!g || !g.orderOffers.length) return;
      pause();
      hud.ordersModal(g.orderOffers, (i) => g.acceptOrder(i), resume);
    },
    missions() {
      pause();
      hud.missionsModal(resume);
    },
    looks() {
      pause();
      hud.looksModal(() => Bridge.game?.applyLooks(), resume);
    },
    settings() {
      pause();
      hud.settingsModal(() => this.reset(), resume);
    },
    rewarded() {
      // Sólo aparece en la versión de CrazyGames y cuando el jugador lo pide.
      if (!CrazySDK.active || adCooldown > 0) return;
      adCooldown = Infinity; // mientras se ve, ocultar el botón
      updateAdButton();
      pause();
      CrazySDK.rewardedAd(
        () => {
          const gold = rewardGold();
          GameState.grantGold(gold);
          Sound.coin();
          hud.banner(`📺 +${fmt(gold)} 🪙`);
          adCooldown = BALANCE.ads.rewardedCooldownSeconds;
          resume();
        },
        () => {
          adCooldown = 20; // no hubo anuncio: reintentar en un rato
          resume();
        },
      );
    },
  });
  // ----- Anuncio con recompensa (sólo versión CrazyGames) -----
  let adCooldown = BALANCE.ads.rewardedCooldownSeconds / 2;
  const rewardGold = () =>
    Math.max(BALANCE.ads.rewardedGoldMin, Math.round(GameState.goal * BALANCE.ads.rewardedGoldGoalFraction));
  const updateAdButton = () => hud.setRewarded(CrazySDK.active && adCooldown <= 0, `📺 +${fmt(rewardGold())} 🪙`);
  setInterval(() => {
    if (!CrazySDK.active) return;
    if (!Bridge.game?.paused && adCooldown > 0 && adCooldown !== Infinity) adCooldown -= 1;
    updateAdButton();
  }, 1000);
  Bridge.hud = hud;
  // Misión diaria cumplida: cartel + sonido
  GameState.onMission((m) => {
    Sound.fanfare();
    hud.banner(tr().missionDone(tr().missionNames[m.id](GameState.missions.find((x) => x.id === m.id)?.target ?? 0), m.stars));
  });

  const game = new Game(document.getElementById('game')!);
  Bridge.game = game;

  // Joystick sobre el juego (dedo o mouse). Un toque corto = hachazo.
  Bridge.joystick = new Joystick(
    document.getElementById('game')!,
    () => Bridge.game?.manualSwing(),
    () => Sound.unlock(),
  );
  window.addEventListener('keydown', () => Sound.unlock(), { once: true });
  // iOS sólo deja prender/reanudar el audio en touchend o click (no alcanza con pointerdown).
  window.addEventListener('touchend', () => Sound.unlock(), { passive: true });
  window.addEventListener('click', () => Sound.unlock());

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

  // ----- Volver mañana: cartel de bienvenida + regalo diario -----
  const modalOpen = () => !!document.querySelector('#modal:not(.hidden)');
  const tutorialDone = () => GameState.data.tutorialStep >= 5;
  const showComeback = (offGold: number, offMin: number) => {
    const daily = GameState.dailyAvailable && tutorialDone();
    if (!daily && offGold <= 0) return false;
    pause();
    hud.modal(hud.comebackHTML(offGold, offMin, daily), [
      {
        label: daily ? tr().collect : 'OK',
        cls: 'primary',
        onClick: () => {
          const g = daily ? GameState.claimDaily() : 0;
          Sound.coin();
          if (g + offGold > 0) hud.banner(`+${fmt(g + offGold)} 🪙`);
          resume();
        },
      },
    ]);
    return true;
  };
  // Jugador nuevo: el regalo del día 1 aparece al terminar la guía (y le avisa que mañana hay más).
  // También cubre pasar la medianoche jugando.
  // Primer minuto limpio: el regalo no se abre solo hasta pasados unos minutos de juego.
  const quiet = () => (Bridge.game?.playTime ?? 0) < BALANCE.firstMinute.quietSeconds;
  setInterval(() => {
    if (!modalOpen() && !document.hidden && tutorialDone() && !quiet() && GameState.dailyAvailable) showComeback(0, 0);
  }, 3000);
  // Arranque limpio: barra de valor después de la guía; misiones y ropa después de un rato (y quedan para siempre).
  const syncOnboardingUI = () => {
    const d = GameState.data;
    const veteran = d.sales > 0 || d.territory > 0;
    if (!d.extrasShown && (veteran || (tutorialDone() && (Bridge.game?.playTime ?? 0) >= BALANCE.firstMinute.extrasAfterSeconds))) {
      d.extrasShown = true;
      GameState.save();
    }
    hud.setOnboardingUI(!veteran && !tutorialDone(), d.extrasShown);
  };
  syncOnboardingUI();
  setInterval(syncOnboardingUI, 500);

  // Sacar la pantalla de carga (está en index.html) apenas se dibuja el primer cuadro.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const boot = document.getElementById('boot');
      if (!boot) return;
      boot.classList.add('out');
      setTimeout(() => boot.remove(), 400);
    }),
  );
  CrazySDK.loadingStop();
  if (!showComeback(offline.gold, offline.minutes)) CrazySDK.gameplayStart();

  // Para pruebas desde la consola del navegador
  (window as unknown as Record<string, unknown>).__tt = { game, GameState, Bridge };
}

void start();
