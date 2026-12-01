/**
 * Ayudante: un leñador que trabaja solo.
 * Va al árbol libre más cercano, lo tala, junta los troncos y los deja en la cinta.
 */
import Phaser from 'phaser';
import { BALANCE, axeDamage } from '../config/balance';
import { GameState } from '../systems/GameState';
import type { Tree } from './Tree';

type State = 'toTree' | 'chop' | 'collect' | 'toBelt';

/** Lo que el ayudante necesita saber del mundo (lo provee la escena). */
export interface HelperWorld {
  trees: Tree[];
  groundLogs: Phaser.GameObjects.Image[];
  depositPoint: Phaser.Math.Vector2;
  dropLog(x: number, y: number): void;
  sendLogOnBelt(): void;
  claimed: Set<Tree>;
}

export class Helper {
  private sprite: Phaser.GameObjects.Image;
  private tool: Phaser.GameObjects.Image;
  private carried: Phaser.GameObjects.Image[] = [];
  private state: State = 'toTree';
  private tree: Tree | null = null;
  private swing = 0;
  private idle = 0;

  constructor(private scene: Phaser.Scene, x: number, y: number, private world: HelperWorld) {
    this.sprite = scene.add.image(x, y, 'helper');
    this.tool = scene.add.image(x, y, 'tool0').setOrigin(0.1, 0.6).setScale(0.85);
    this.sprite.setScale(0);
    scene.tweens.add({ targets: this.sprite, scale: 0.9, duration: 400, ease: 'Back.out' });
  }

  update(dt: number) {
    const cfg = BALANCE.upgrades.helpers;
    const w = this.world;
    const s = this.sprite;
    this.swing = Math.max(0, this.swing - dt);

    switch (this.state) {
      case 'toTree': {
        if (!this.tree || !this.tree.alive) this.pickTree();
        if (!this.tree) {
          this.idle += dt;
          if (this.carried.length > 0 && this.idle > 1) this.state = 'toBelt';
          break;
        }
        if (this.moveTo(this.tree.x - 34, this.tree.y - 8, cfg.speed, dt)) this.state = 'chop';
        break;
      }
      case 'chop': {
        const t = this.tree;
        if (!t || !t.alive) {
          this.release();
          this.state = 'collect';
          break;
        }
        if (this.swing <= 0) {
          this.swing = cfg.swingSeconds;
          this.scene.tweens.add({ targets: this.tool, angle: { from: -60, to: 30 }, duration: 100, yoyo: true });
          const fell = t.hit(axeDamage(GameState.data.levels.axe) * cfg.damageFactor, s.x);
          if (fell) {
            for (let i = 0; i < BALANCE.tree.logsDropped; i++) w.dropLog(t.x, t.y - 10);
            this.release();
            this.state = 'collect';
          }
        }
        break;
      }
      case 'collect': {
        // Juntar troncos cercanos (que ya cayeron) hasta llenarse
        if (this.carried.length >= cfg.carry) {
          this.state = 'toBelt';
          break;
        }
        const log = this.nearestLog(220);
        if (!log) {
          this.state = this.carried.length >= cfg.carry - 1 ? 'toBelt' : 'toTree';
          break;
        }
        if (this.moveTo(log.x, log.y, cfg.speed, dt)) {
          const i = w.groundLogs.indexOf(log);
          if (i >= 0 && log.getData('ready')) {
            w.groundLogs.splice(i, 1);
            log.setAngle(0).setScale(0.7);
            this.carried.push(log);
          }
        }
        break;
      }
      case 'toBelt': {
        if (this.moveTo(w.depositPoint.x, w.depositPoint.y - 30, cfg.speed, dt)) {
          for (const l of this.carried) {
            l.destroy();
            w.sendLogOnBelt();
          }
          this.carried = [];
          this.idle = 0;
          this.state = 'toTree';
        }
        break;
      }
    }

    // Dibujo: herramienta y pila en la espalda
    s.setDepth(s.y + 10);
    this.tool.setPosition(s.x + 12, s.y + 4).setDepth(s.depth + 1);
    this.carried.forEach((l, i) => l.setPosition(s.x - 4 + (i % 2) * 8, s.y - 22 - Math.floor(i / 2) * 7).setDepth(s.depth + 2 + i));
  }

  private moveTo(x: number, y: number, speed: number, dt: number): boolean {
    const s = this.sprite;
    const d = Phaser.Math.Distance.Between(s.x, s.y, x, y);
    if (d < 6) return true;
    const step = Math.min(d, speed * dt);
    s.x += ((x - s.x) / d) * step;
    s.y += ((y - s.y) / d) * step;
    s.setFlipX(x < s.x);
    s.setScale(0.9, 0.9 + Math.sin(this.scene.time.now / 60) * 0.04);
    return false;
  }

  private pickTree() {
    const s = this.sprite;
    let best: Tree | null = null;
    let bestD = Infinity;
    for (const t of this.world.trees) {
      if (!t.alive || this.world.claimed.has(t)) continue;
      const d = Phaser.Math.Distance.Between(s.x, s.y, t.x, t.y);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    this.tree = best;
    if (best) this.world.claimed.add(best);
  }

  private release() {
    if (this.tree) this.world.claimed.delete(this.tree);
    this.tree = null;
  }

  private nearestLog(range: number) {
    const s = this.sprite;
    let best: Phaser.GameObjects.Image | null = null;
    let bestD = range;
    for (const l of this.world.groundLogs) {
      if (!l.getData('ready')) continue;
      const d = Phaser.Math.Distance.Between(s.x, s.y, l.x, l.y);
      if (d < bestD) {
        bestD = d;
        best = l;
      }
    }
    return best;
  }
}
