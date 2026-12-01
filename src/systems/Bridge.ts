/**
 * Puente simple entre el HUD (HTML) y el juego 3D.
 * Evita dependencias circulares: cada parte se registra acá.
 */
import type { Game } from '../three/Game';
import type { HUD } from '../ui/HUD';
import type { Joystick } from '../ui/Joystick';

export const Bridge: {
  game: Game | null;
  hud: HUD | null;
  joystick: Joystick | null;
} = { game: null, hud: null, joystick: null };
