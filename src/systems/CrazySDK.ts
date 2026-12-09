/**
 * Puente con el SDK de CrazyGames (v3).
 *
 * ENCAPSULADO: el SDK y los anuncios sólo existen en la versión para CrazyGames
 * (`npm run build:crazygames`, que activa VITE_PLATFORM=crazygames).
 * En la versión web (GitHub Pages, `npm run build`) el SDK ni se descarga:
 * todas las funciones no hacen nada y el juego sigue normal, sin anuncios.
 *
 * Docs: https://docs.crazygames.com/sdk/
 */
import { Sound } from './Sound';

interface CGAdCallbacks {
  adStarted?: () => void;
  adFinished?: () => void;
  adError?: (e: unknown) => void;
}
interface CGSdk {
  init(): Promise<void>;
  environment: 'local' | 'crazygames' | 'disabled';
  game: {
    gameplayStart(): void;
    gameplayStop(): void;
    loadingStart(): void;
    loadingStop(): void;
    happytime(): void;
    settings?: { muteAudio?: boolean };
    addSettingsChangeListener?(cb: (s: { muteAudio?: boolean }) => void): void;
  };
  data?: {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
  };
  ad: { requestAd(type: 'midgame' | 'rewarded', cb: CGAdCallbacks): void };
  user?: { systemInfo?: { device?: { type?: string } } };
}

const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';

/** ¿Esta copia es la de CrazyGames? Se decide al compilar (archivo .env.crazygames). */
export const IS_CRAZYGAMES_BUILD = import.meta.env.VITE_PLATFORM === 'crazygames';

class CrazySDKImpl {
  private sdk: CGSdk | null = null;
  private playing = false;

  /** Carga el script del SDK con un timeout corto, para no trabar el arranque. */
  async init(): Promise<void> {
    if (!IS_CRAZYGAMES_BUILD) return; // versión web: sin SDK ni anuncios
    try {
      // El <script> del SDK ya viene en index.html (ver vite.config.ts). Si por algo no está, lo cargamos acá.
      if (!(window as unknown as { CrazyGames?: unknown }).CrazyGames) {
        await Promise.race([
          new Promise<void>((resolve, reject) => {
            const s = document.createElement('script');
            s.src = SDK_URL;
            s.async = true;
            s.onload = () => resolve();
            s.onerror = () => reject(new Error('sdk load error'));
            document.head.appendChild(s);
          }),
          new Promise<void>((_, reject) => setTimeout(() => reject(new Error('sdk timeout')), 3000)),
        ]);
      }
      const sdk = (window as unknown as { CrazyGames?: { SDK: CGSdk } }).CrazyGames?.SDK;
      if (!sdk) return;
      // Nunca trabar el arranque más de 3 s esperando al SDK.
      await Promise.race([sdk.init(), new Promise((_, rej) => setTimeout(() => rej(new Error('init timeout')), 3000))]);
      if (sdk.environment === 'disabled') return; // fuera de CrazyGames
      this.sdk = sdk;
      // Respetar el botón de silencio de CrazyGames
      Sound.setPlatformMuted(!!sdk.game.settings?.muteAudio);
      sdk.game.addSettingsChangeListener?.((s) => Sound.setPlatformMuted(!!s.muteAudio));
    } catch {
      this.sdk = null; // sin SDK: el juego funciona igual
    }
  }

  /** Tipo de aparato según CrazyGames (null si no hay SDK). */
  deviceType(): 'desktop' | 'tablet' | 'mobile' | null {
    const t = this.sdk?.user?.systemInfo?.device?.type;
    return t === 'desktop' || t === 'tablet' || t === 'mobile' ? t : null;
  }

  get active() {
    return this.sdk !== null;
  }

  /**
   * Guardado: en CrazyGames usa el módulo de datos del SDK (se guarda en su nube
   * y sigue al usuario); en la web usa localStorage.
   */
  getItem(key: string): string | null {
    try {
      return this.sdk?.data ? this.sdk.data.getItem(key) : localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  setItem(key: string, value: string) {
    try {
      if (this.sdk?.data) this.sdk.data.setItem(key, value);
      else localStorage.setItem(key, value);
    } catch {
      /* sin guardado disponible */
    }
  }

  loadingStart() {
    this.sdk?.game.loadingStart();
  }
  loadingStop() {
    this.sdk?.game.loadingStop();
  }

  /** Avisar que el jugador está jugando (CrazyGames lo exige). */
  gameplayStart() {
    if (this.playing) return;
    this.playing = true;
    this.sdk?.game.gameplayStart();
  }
  /** Avisar pausa: menús, modales, pestaña oculta. */
  gameplayStop() {
    if (!this.playing) return;
    this.playing = false;
    this.sdk?.game.gameplayStop();
  }

  /** Momento feliz (ej: vender la empresa). CrazyGames lo usa para celebraciones. */
  happytime() {
    this.sdk?.game.happytime();
  }

  /** Anuncio entre partidas. Siempre llama a `done`, haya anuncio o no. */
  midgameAd(done: () => void) {
    if (!this.sdk) return done();
    this.requestAd('midgame', () => done(), () => done());
  }

  /** Anuncio con recompensa. `onReward` sólo si lo vio entero. */
  rewardedAd(onReward: () => void, onFail: () => void = () => {}) {
    if (!this.sdk) return onFail();
    this.requestAd('rewarded', onReward, onFail);
  }

  private requestAd(type: 'midgame' | 'rewarded', ok: () => void, fail: () => void) {
    const wasPlaying = this.playing;
    this.gameplayStop();
    const finish = (cb: () => void) => {
      Sound.setAdMuted(false);
      if (wasPlaying) this.gameplayStart();
      cb();
    };
    this.sdk!.ad.requestAd(type, {
      adStarted: () => Sound.setAdMuted(true),
      adFinished: () => finish(ok),
      adError: () => finish(fail),
    });
  }
}

export const CrazySDK = new CrazySDKImpl();
