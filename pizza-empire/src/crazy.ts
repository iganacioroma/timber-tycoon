/**
 * Puente con el SDK de CrazyGames (v3). Igual que en Timber Tycoon:
 * el SDK sólo se carga en la copia para CrazyGames (`npm run build:pizza:crazygames`,
 * que activa VITE_PLATFORM=crazygames). En la web (GitHub Pages / artifact) no hace nada.
 * Docs: https://docs.crazygames.com/sdk/
 */
import { Sound } from './sound';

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
  };
}

const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
export const IS_CRAZYGAMES_BUILD = import.meta.env.VITE_PLATFORM === 'crazygames';

class CrazyImpl {
  private sdk: CGSdk | null = null;
  private playing = false;

  /** Carga el SDK con un timeout corto para no trabar el arranque. */
  async init(): Promise<void> {
    if (!IS_CRAZYGAMES_BUILD) return;
    try {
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
      const sdk = (window as unknown as { CrazyGames?: { SDK: CGSdk } }).CrazyGames?.SDK;
      if (!sdk) return;
      await sdk.init();
      if (sdk.environment === 'disabled') return;
      this.sdk = sdk;
      Sound.setPlatformMuted(!!sdk.game.settings?.muteAudio);
      sdk.game.addSettingsChangeListener?.((s) => Sound.setPlatformMuted(!!s.muteAudio));
    } catch {
      this.sdk = null;
    }
  }

  get active() {
    return this.sdk !== null;
  }

  /** Guardado: en CrazyGames va a su nube (sigue al usuario); si no, localStorage. */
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
      /* sin guardado */
    }
  }

  loadingStart() {
    this.sdk?.game.loadingStart();
  }
  loadingStop() {
    this.sdk?.game.loadingStop();
  }
  /** Avisar si el jugador está jugando o no (menús, pausa, pestaña oculta). CrazyGames lo exige. */
  setPlaying(p: boolean) {
    if (p === this.playing) return;
    this.playing = p;
    if (p) this.sdk?.game.gameplayStart();
    else this.sdk?.game.gameplayStop();
  }
  /** Momento feliz (local nuevo, ciudad nueva). */
  happytime() {
    this.sdk?.game.happytime();
  }
}

export const Crazy = new CrazyImpl();
