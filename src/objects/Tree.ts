/**
 * Árbol: tiene vida (HP), se sacude al golpearlo, cae dejando un tocón
 * y vuelve a crecer después de unos segundos.
 */
import Phaser from 'phaser';
import { BALANCE } from '../config/balance';

export class Tree {
  readonly x: number;
  readonly y: number;
  hp: number;
  alive = true;
  private top: Phaser.GameObjects.Image;
  private shine: Phaser.GameObjects.Image;
  private stump: Phaser.GameObjects.Image;
  private bar: Phaser.GameObjects.Graphics;
  private trunk: Phaser.GameObjects.Rectangle;
  private barTimer?: Phaser.Time.TimerEvent;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    readonly maxHp: number,
    leaf: number,
    leafLight: number,
  ) {
    this.x = x;
    this.y = y;
    this.hp = maxHp;
    // Origen abajo al centro: así el árbol "se dobla" desde el tronco.
    this.stump = scene.add.image(x, y - 6, 'stump').setOrigin(0.5, 0.6).setDepth(y - 1).setVisible(false);
    this.top = scene.add.image(x, y, 'treeTop').setOrigin(0.5, 0.92).setTint(leaf).setDepth(y);
    this.shine = scene.add.image(x, y, 'treeShine').setOrigin(0.5, 0.92).setTint(leafLight).setDepth(y + 0.1);
    // El tronco va aparte (marrón, sin teñir), por debajo del follaje.
    this.trunk = scene.add.rectangle(x, y - 2, 14, 34, 0x6b4423).setOrigin(0.5, 1).setDepth(y - 0.05);
    this.bar = scene.add.graphics().setDepth(5000);
  }

  /** Golpe de hacha. Devuelve true si el árbol cayó. */
  hit(damage: number, fromX: number): boolean {
    if (!this.alive) return false;
    this.hp -= damage;
    // Rebote / sacudida
    const dir = fromX < this.x ? 1 : -1;
    for (const o of [this.top, this.shine]) {
      this.scene.tweens.killTweensOf(o);
      o.setScale(1).setAngle(0);
      this.scene.tweens.add({ targets: o, angle: 8 * dir, scaleX: 1.08, scaleY: 0.92, duration: 70, yoyo: true, ease: 'Quad.out' });
    }
    this.drawBar();
    if (this.hp <= 0) {
      this.fell(dir);
      return true;
    }
    return false;
  }

  private drawBar() {
    const w = 56;
    const pct = Math.max(0, this.hp / this.maxHp);
    const bx = this.x - w / 2;
    const by = this.y - 100;
    this.bar.clear();
    this.bar.fillStyle(0x000000, 0.55).fillRoundedRect(bx - 2, by - 2, w + 4, 12, 4);
    const col = pct > 0.5 ? 0x5bd45b : pct > 0.25 ? 0xf2c230 : 0xe84a3c;
    this.bar.fillStyle(col).fillRoundedRect(bx, by, w * pct, 8, 3);
    this.bar.setVisible(true);
    this.barTimer?.remove();
    this.barTimer = this.scene.time.delayedCall(1500, () => this.bar.setVisible(false));
  }

  private fell(dir: number) {
    this.alive = false;
    this.bar.setVisible(false);
    this.trunk.setVisible(false);
    this.stump.setVisible(true);
    for (const o of [this.top, this.shine]) {
      this.scene.tweens.killTweensOf(o);
      this.scene.tweens.add({
        targets: o,
        angle: 90 * dir,
        alpha: 0,
        duration: 450,
        ease: 'Quad.in',
        onComplete: () => o.setVisible(false),
      });
    }
    this.scene.time.delayedCall(BALANCE.tree.respawnSeconds * 1000, () => this.regrow());
  }

  private regrow() {
    this.hp = this.maxHp;
    this.alive = true;
    this.stump.setVisible(false);
    this.trunk.setVisible(true).setScale(1, 0.2);
    this.scene.tweens.add({ targets: this.trunk, scaleY: 1, duration: 400, ease: 'Back.out' });
    for (const o of [this.top, this.shine]) {
      o.setVisible(true).setAngle(0).setAlpha(1).setScale(0.1);
      this.scene.tweens.add({ targets: o, scale: 1, duration: 500, ease: 'Back.out' });
    }
  }
}
