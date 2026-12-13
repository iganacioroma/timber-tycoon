/**
 * ¿En qué aparato se está jugando? y calidad gráfica según el aparato.
 *
 * CrazyGames pide NO decidir "es celular" sólo porque hay pantalla táctil
 * (muchas notebooks la tienen). Primero preguntamos al SDK; si no hay SDK
 * (versión web), usamos el navegador.
 */
import { CrazySDK } from './CrazySDK';

export type DeviceType = 'desktop' | 'tablet' | 'mobile';

export function deviceType(): DeviceType {
  const fromSdk = CrazySDK.deviceType();
  if (fromSdk) return fromSdk;
  const ua = navigator.userAgent;
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'tablet';
  if (/Android|iPhone|iPod|Mobile/i.test(ua)) return 'mobile';
  return 'desktop';
}

export const isHandheld = () => deviceType() !== 'desktop';

/**
 * Calidad gráfica. En celular arrancamos más liviano y, si igual va lento,
 * el juego baja la resolución solo (ver Game.adaptQuality).
 */
export const QUALITY = {
  desktop: { maxPixelRatio: 2, minPixelRatio: 1, shadowMap: 2048, softShadows: true },
  handheld: { maxPixelRatio: 1.5, minPixelRatio: 0.75, shadowMap: 1024, softShadows: false },
  /** Si el promedio baja de estos cuadros por segundo, bajamos la resolución un escalón. */
  targetFps: 45,
  /** Escalón de resolución que se baja cada vez. */
  pixelRatioStep: 0.25,
  /** Segundos que medimos antes de decidir. */
  sampleSeconds: 2,
  /** Si ya estamos en la resolución mínima y sigue lento, apagamos sombras. */
  dropShadowsBelowFps: 30,
};
