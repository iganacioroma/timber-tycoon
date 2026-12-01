/**
 * Puente simple entre el HUD (HTML) y la escena de Phaser.
 * Evita dependencias circulares: cada parte se registra acá.
 */
import type { GameScene } from '../scenes/GameScene';
import type { HUD } from '../ui/HUD';
import type { Joystick } from '../ui/Joystick';

export const Bridge: {
  scene: GameScene | null;
  hud: HUD | null;
  joystick: Joystick | null;
} = { scene: null, hud: null, joystick: null };
