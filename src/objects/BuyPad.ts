/**
 * Cuadro de compra en el piso.
 * Te parás arriba y tu oro se va "cargando" en el cuadro. Cuando se llena,
 * la mejora se compra sola. Si te vas, lo que pagaste queda guardado en el cuadro.
 */
import Phaser from 'phaser';
import {
  BALANCE,
  UpgradeId,
  axeDamage,
  beltLength,
  carryCapacity,
  harvesterInterval,
  sawMouths,
  sawProcessSeconds,
  storageCapacity,
  toolTier,
  truckCapacity,
  truckCount,
  upgradeCost,
} from '../config/balance';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';

const W = 128;
const H = 96;

export class BuyPad {
  readonly box: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Graphics;
  private ring: Phaser.GameObjects.Graphics;
  private icon: Phaser.GameObjects.Text;
  private title: Phaser.GameObjects.Text;
  private fx: Phaser.GameObjects.Text;
  private cost: Phaser.GameObjects.Text;
  private paid = 0;
  private warn = false;
  private active = false;

  constructor(
    private scene: Phaser.Scene,
    x: number,
    y: number,
    readonly id: UpgradeId,
    private onBought: (id: UpgradeId) => void,
  ) {
    const font = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    this.bg = scene.add.graphics();
    this.ring = scene.add.graphics();
    this.icon = scene.add.text(0, -24, '', { fontSize: '26px' }).setOrigin(0.5);
    this.title = scene.add.text(0, 2, '', { fontFamily: font, fontSize: '14px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
    this.fx = scene.add.text(0, 19, '', { fontFamily: font, fontSize: '10px', color: '#e8e0d0' }).setOrigin(0.5);
    this.cost = scene.add.text(0, 37, '', { fontFamily: font, fontSize: '15px', fontStyle: 'bold', color: '#ffe14d' }).setOrigin(0.5);
    this.box = scene.add.container(x, y, [this.bg, this.ring, this.icon, this.title, this.fx, this.cost]).setDepth(-650);
    this.refresh();
  }

  get x() {
    return this.box.x;
  }
  get y() {
    return this.box.y;
  }
  get price() {
    return upgradeCost(this.id, GameState.data.levels[this.id]);
  }
  get maxed() {
    return GameState.isMaxed(this.id);
  }

  contains(px: number, py: number) {
    return Math.abs(px - this.box.x) < W / 2 && Math.abs(py - this.box.y) < H / 2 + 10;
  }

  setWarn(on: boolean) {
    if (on === this.warn) return;
    this.warn = on;
    this.refresh();
  }

  moveTo(x: number, y: number) {
    this.scene.tweens.add({ targets: this.box, x, y, duration: 600, ease: 'Quad.out' });
  }

  /** Llamar cada frame. `inside` = el jugador está parado arriba. */
  update(dt: number, inside: boolean) {
    if (inside !== this.active) {
      this.active = inside;
      this.box.setScale(inside ? 1.06 : 1);
    }
    if (!inside || this.maxed) return;
    const price = this.price;
    const want = Math.min(price - this.paid, (price / BALANCE.pads.secondsToFill) * dt, GameState.data.gold);
    if (want > 0) {
      this.paid += want;
      GameState.spendGold(want);
      Sound.pickup();
    }
    if (this.paid >= price - 0.001) {
      this.paid = 0;
      GameState.levelUp(this.id);
      Sound.upgrade();
      this.scene.tweens.add({ targets: this.box, scale: 1.2, duration: 120, yoyo: true });
      this.onBought(this.id);
    }
    this.refresh();
  }

  refresh() {
    const lvl = GameState.data.levels[this.id];
    const u = BALANCE.upgrades[this.id];
    let name: string = u.name;
    let icon: string = u.icon;
    if (this.id === 'axe') {
      const tier = BALANCE.upgrades.axe.tiers[toolTier(lvl)];
      name = tier.name;
      icon = tier.icon;
    }
    const maxed = this.maxed;
    const afford = !maxed && GameState.data.gold + this.paid >= this.price;
    this.icon.setText(icon);
    const isNew = (this.id === 'harvester' || this.id === 'helpers') && lvl === 0;
    this.title.setText(isNew ? `Comprar ${name}` : `${name} Nv ${lvl}`);
    this.fx.setText(maxed ? 'Nivel máximo' : effectText(this.id, lvl + 1));
    this.cost.setText(maxed ? 'MAX' : `🪙 ${fmt(this.price - this.paid)}`);
    this.cost.setColor(afford ? '#7dff7d' : '#ffe14d');

    // Fondo: borde verde si alcanza, rojo si es el cuello de botella
    const border = this.warn ? 0xff5a4a : afford ? 0x5be35b : 0xffffff;
    this.bg.clear();
    this.bg.fillStyle(0x000000, 0.25).fillRoundedRect(-W / 2 + 4, -H / 2 + 6, W, H, 14);
    this.bg.fillStyle(0x2b1d0e, 0.82).fillRoundedRect(-W / 2, -H / 2, W, H, 14);
    this.bg.lineStyle(4, border, this.warn || afford ? 1 : 0.5);
    // borde punteado tipo "zona"
    for (let i = 0; i < 4; i++) this.bg.strokeRoundedRect(-W / 2, -H / 2, W, H, 14);
    if (this.warn) {
      this.bg.fillStyle(0xff5a4a).fillRoundedRect(-36, -H / 2 - 14, 72, 18, 8);
    }

    // Barra de lo pagado
    this.ring.clear();
    if (!maxed && this.paid > 0) {
      const pct = Math.min(1, this.paid / this.price);
      this.ring.fillStyle(0x5be35b, 0.35).fillRoundedRect(-W / 2, -H / 2, W * pct, H, 14);
    }
    if (this.warn) {
      if (!this.box.getData('warnText')) {
        const t = this.scene.add.text(0, -H / 2 - 5, '⚠ Mejorame', { fontSize: '11px', fontStyle: 'bold', color: '#ffffff' }).setOrigin(0.5);
        this.box.add(t);
        this.box.setData('warnText', t);
      }
    } else if (this.box.getData('warnText')) {
      (this.box.getData('warnText') as Phaser.GameObjects.Text).destroy();
      this.box.setData('warnText', null);
    }
  }
}

/** Qué te da el PRÓXIMO nivel (texto corto para el cuadro). */
function effectText(id: UpgradeId, next: number): string {
  switch (id) {
    case 'axe':
      return `Daño ${axeDamage(next).toFixed(1)} · lleva ${carryCapacity(next)}`;
    case 'helpers':
      return `${next} ayudante${next > 1 ? 's' : ''} talando`;
    case 'harvester':
      return `1 tronco/${harvesterInterval(next).toFixed(1)}s · cinta ${beltLength(next)}`;
    case 'saw':
      return `${sawMouths(next)} boca${sawMouths(next) > 1 ? 's' : ''} · ${sawProcessSeconds(next).toFixed(2)}s`;
    case 'storage':
      return `Guarda ${storageCapacity(next)} tablones`;
    case 'truck':
      return `${truckCount(next)} camión · ${truckCapacity(next)} c/u`;
  }
}
