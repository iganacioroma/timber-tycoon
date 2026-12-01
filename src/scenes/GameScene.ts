/**
 * GameScene: el mundo jugable.
 *
 * Cadena de producción (de izquierda a derecha en el mapa):
 *   🌲 Bosque -> 🪵 Cinta -> ⚙️ Aserradero (bocas) -> 🏗️ Acopio -> 🚚 Camiones -> 🪙 Oro
 *
 * Cada mejora se VE en el mapa: la herramienta cambia, la cinta crece hacia el
 * bosque, el aserradero suma bocas, el acopio guarda más y el patio suma camiones.
 * Si una parte se traba (cuello de botella) se marca en rojo y su botón titila.
 */
import Phaser from 'phaser';
import {
  BALANCE,
  UPGRADE_IDS,
  UpgradeId,
  axeDamage,
  axeSwingSeconds,
  beltLength,
  carryCapacity,
  harvesterInterval,
  plankValue,
  sawMouths,
  sawProcessSeconds,
  storageCapacity,
  territoryInfo,
  toolTier,
  treeCount,
  treeHp,
  truckCapacity,
  truckCount,
  truckTripSeconds,
  worldSize,
} from '../config/balance';
import { Tree } from '../objects/Tree';
import { BuyPad } from '../objects/BuyPad';
import { Helper } from '../objects/Helper';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';
import { Bridge } from '../systems/Bridge';

type TruckState = 'loading' | 'leaving' | 'away' | 'returning';
interface Truck {
  box: Phaser.GameObjects.Container;
  planks: Phaser.GameObjects.Image[];
  label: Phaser.GameObjects.Text;
  state: TruckState;
  load: number;
  idle: number;
  loadTimer: number;
  homeX: number;
  homeY: number;
}
interface SawMouth {
  busy: boolean;
  timer: number;
  blade: Phaser.GameObjects.Image;
}

/** Pasos de la guía inicial (en vez de tutorial). */
const HINTS = [
  'Caminá hasta un árbol para talarlo 🪓',
  'Juntá los troncos 🪵',
  'Dejá los troncos en la cinta ⚙️',
  'El camión carga tablones del acopio y los vende 🚚',
  '¡Tenés oro! Pisá un cuadro de compra 👣',
];

/** Posición vertical de cada lugar del patio de camiones (relativa a la cinta). */
const BAY_OFFSETS = [0, 105, -105, 210];

export class GameScene extends Phaser.Scene {
  // Mundo
  private W = 0;
  private H = 0;
  private beltY = 0;
  trees: Tree[] = [];
  groundLogs: Phaser.GameObjects.Image[] = [];
  claimed = new Set<Tree>(); // árboles que ya tiene asignado un ayudante
  private pads: BuyPad[] = [];
  private helpers: Helper[] = [];
  private queuePile: Phaser.GameObjects.Image[] = [];

  // Jugador
  private player!: Phaser.Physics.Arcade.Image;
  private tool!: Phaser.GameObjects.Image;
  private carried: Phaser.GameObjects.Image[] = [];
  private swingCooldown = 0;
  private keys!: Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'space', Phaser.Input.Keyboard.Key>;
  private facing = 1;

  // Cinta + taladora
  private inputPoint = new Phaser.Math.Vector2(); // donde la cinta entra al aserradero
  depositPoint = new Phaser.Math.Vector2(); // punta de la cinta en el bosque
  private belt!: Phaser.GameObjects.TileSprite;
  private depositRing!: Phaser.GameObjects.Arc;
  private depositIcon!: Phaser.GameObjects.Text;
  private harvester!: Phaser.GameObjects.Image;
  private harvesterLabel!: Phaser.GameObjects.Text;
  private harvesterTimer = 0;
  private logsOnBelt = 0;

  // Aserradero
  private millX = 0;
  private millQueue = 0;
  private mouths: SawMouth[] = [];
  private millLabel!: Phaser.GameObjects.Text;
  private plankBelt!: Phaser.GameObjects.TileSprite;
  private plankBeltStart = new Phaser.Math.Vector2();

  // Acopio
  private storageX = 0;
  private storage = 0; // tablones guardados
  private storageIncoming = 0; // tablones en camino (reservan lugar)
  private storageSprites: Phaser.GameObjects.Image[] = [];
  private storageLabel!: Phaser.GameObjects.Text;
  private storageBar!: Phaser.GameObjects.Graphics;

  // Camiones
  private trucks: Truck[] = [];
  private bayX = 0;
  private bayDecor: Phaser.GameObjects.GameObject[] = [];
  private pad!: Phaser.GameObjects.Image;
  private padLabel!: Phaser.GameObjects.Text;

  // Guía / varios
  private arrow!: Phaser.GameObjects.Image;
  private depositTimer = 0;
  private saveTimer = 0;
  private bottleneckTimer = 0;
  private particles!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Game');
  }

  create() {
    // Resetear estado (la escena se reinicia al mudarse de territorio)
    this.trees = [];
    this.groundLogs = [];
    this.carried = [];
    this.millQueue = 0;
    this.mouths = [];
    this.logsOnBelt = 0;
    this.storage = 0;
    this.storageIncoming = 0;
    this.storageSprites = [];
    this.trucks = [];
    this.bayDecor = [];
    this.pads = [];
    this.helpers = [];
    this.queuePile = [];
    this.claimed = new Set();

    const terr = GameState.data.territory;
    const info = territoryInfo(terr);
    const size = worldSize(terr);
    this.W = size.width;
    this.H = size.height;
    this.physics.world.setBounds(0, 0, this.W, this.H);

    // ---------- Posiciones clave ----------
    const millY = this.H / 2;
    this.beltY = millY + 40;
    const forestRight = this.W - 1100;
    this.millX = this.W - 760;
    this.storageX = this.W - 520;
    this.bayX = this.W - 270;
    this.inputPoint.set(this.millX - 100, this.beltY);

    // ---------- Suelo ----------
    this.add.tileSprite(0, 0, this.W, this.H, 'grass').setOrigin(0).setTint(info.grass).setDepth(-1000);
    this.add.rectangle(0, 0, forestRight + 60, this.H, info.grassDark, 0.55).setOrigin(0).setDepth(-999);

    // ---------- Árboles (dejan libre el pasillo de la cinta) ----------
    this.spawnTrees(forestRight, treeCount(terr), treeHp(terr), info.leaf, info.leafLight);

    // ---------- Aserradero ----------
    this.add.image(this.millX, millY, 'sawmill').setDepth(millY + 60);
    const millZone = this.add.zone(this.millX, millY + 10, 170, 70);
    this.physics.add.existing(millZone, true);
    this.add.text(this.millX, millY - 82, 'ASERRADERO', this.labelStyle(18)).setOrigin(0.5).setDepth(9000);
    this.millLabel = this.add.text(this.millX, millY + 100, '', this.labelStyle(15)).setOrigin(0.5).setDepth(9000);
    this.buildMouths(false);

    // ---------- Cinta de troncos + taladora ----------
    this.belt = this.add.tileSprite(0, this.beltY, 10, 28, 'belt').setOrigin(0, 0.5).setDepth(-850);
    this.depositRing = this.add.circle(0, this.beltY, 44, 0xffffff, 0.25).setStrokeStyle(4, 0xffffff, 0.85).setDepth(-800);
    this.depositIcon = this.add.text(0, this.beltY, '🪵', { fontSize: '26px' }).setOrigin(0.5).setDepth(-799);
    this.harvester = this.add.image(0, this.beltY - 72, 'harvester');
    this.harvesterLabel = this.add.text(0, this.beltY - 128, '', this.labelStyle(14)).setOrigin(0.5).setDepth(9000);
    this.layoutBelt(false);

    // ---------- Cinta de tablones: aserradero -> acopio ----------
    this.plankBeltStart.set(this.millX + 92, this.beltY);
    const pbLen = this.storageX - 85 - this.plankBeltStart.x;
    this.plankBelt = this.add.tileSprite(this.plankBeltStart.x, this.beltY, pbLen, 28, 'belt').setOrigin(0, 0.5).setDepth(-850);

    // ---------- Acopio ----------
    const yard = this.add.graphics().setDepth(-860);
    yard.fillStyle(0xb89160, 0.9).fillRoundedRect(this.storageX - 85, this.beltY - 75, 170, 150, 10);
    yard.lineStyle(5, 0x6d4520).strokeRoundedRect(this.storageX - 85, this.beltY - 75, 170, 150, 10);
    for (let x = this.storageX - 80; x <= this.storageX + 80; x += 20) yard.fillStyle(0x6d4520).fillRect(x - 2, this.beltY - 79, 4, 8).fillRect(x - 2, this.beltY + 71, 4, 8);
    this.add.text(this.storageX, this.beltY - 100, 'ACOPIO', this.labelStyle(18)).setOrigin(0.5).setDepth(9000);
    this.storageLabel = this.add.text(this.storageX, this.beltY + 98, '', this.labelStyle(15)).setOrigin(0.5).setDepth(9000);
    this.storageBar = this.add.graphics().setDepth(9000);

    // ---------- Patio de camiones ----------
    this.buildTrucks();

    // Plataforma para despachar los camiones antes de que se llenen
    this.pad = this.add.image(this.storageX, this.beltY - 175, 'pad').setDepth(-700);
    this.padLabel = this.add.text(this.pad.x, this.pad.y, '🚚 ENVIAR', this.labelStyle(13, '#2b2b2b', 0)).setOrigin(0.5).setDepth(-699);

    // ---------- Cuadros de compra en el piso ----------
    const padY = this.beltY + 128;
    const padSpots: [UpgradeId, number, number][] = [
      ['helpers', forestRight - 160, padY],
      ['axe', forestRight - 20, padY],
      ['harvester', this.inputPoint.x - 60, padY],
      ['saw', this.millX + 90, padY],
      ['storage', this.storageX, this.beltY + 186],
      ['truck', this.bayX, this.beltY + 318],
    ];
    for (const [id, x, y] of padSpots) this.pads.push(new BuyPad(this, x, y, id, (bid) => this.onUpgradeBought(bid)));

    // ---------- Ayudantes ya contratados ----------
    for (let i = 0; i < GameState.data.levels.helpers; i++) this.spawnHelper();

    // ---------- Jugador ----------
    this.player = this.physics.add.image(forestRight - 60, millY - 90, 'player');
    this.player.setCollideWorldBounds(true).setSize(26, 22).setOffset(11, 22);
    this.tool = this.add.image(0, 0, 'tool0').setOrigin(0.1, 0.6);
    this.physics.add.collider(this.player, millZone);
    this.updateToolTexture(false);

    // ---------- Partículas (astillas) ----------
    this.particles = this.add.particles(0, 0, 'chip', {
      speed: { min: 80, max: 220 },
      angle: { min: 200, max: 340 },
      gravityY: 500,
      lifespan: 600,
      scale: { start: 1.2, end: 0.4 },
      tint: [0xd8a866, 0xa97b45, 0xf0d29a],
      emitting: false,
    }).setDepth(8000);

    // ---------- Flecha guía ----------
    this.arrow = this.add.image(0, 0, 'arrow').setDepth(9500).setVisible(false);

    // ---------- Cámara ----------
    this.cameras.main.setBounds(0, 0, this.W, this.H);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setFollowOffset(0, -40); // jugador un poco más arriba (los botones ocupan abajo)
    this.fitCamera();
    this.scale.on('resize', this.fitCamera, this);
    this.events.once('shutdown', () => this.scale.off('resize', this.fitCamera, this));

    // ---------- Teclado ----------
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = this.input.keyboard!.addKeys({
      up: K.UP, down: K.DOWN, left: K.LEFT, right: K.RIGHT,
      w: K.W, a: K.A, s: K.S, d: K.D, space: K.SPACE,
    }) as typeof this.keys;

    Bridge.scene = this;
    this.drawStorage();
    this.refreshLabels();
  }

  // ======================================================
  //  Construcción del mundo (y cómo crece con las mejoras)
  // ======================================================
  private labelStyle(size: number, color = '#ffffff', stroke = 4): Phaser.Types.GameObjects.Text.TextStyle {
    return {
      fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color,
      stroke: '#2b1d0e',
      strokeThickness: stroke,
    };
  }

  private spawnTrees(forestRight: number, count: number, hp: number, leaf: number, leafLight: number) {
    const placed: Phaser.Math.Vector2[] = [];
    let tries = 0;
    while (placed.length < count && tries < 4000) {
      tries++;
      const x = Phaser.Math.Between(80, forestRight);
      const y = Phaser.Math.Between(140, this.H - 60);
      if (y > this.beltY - 95 && y < this.beltY + 185) continue; // pasillo libre: cinta + cuadros de compra
      if (placed.some((p) => Phaser.Math.Distance.Between(p.x, p.y, x, y) < 105)) continue;
      placed.push(new Phaser.Math.Vector2(x, y));
    }
    for (const p of placed) this.trees.push(new Tree(this, p.x, p.y, hp, leaf, leafLight));
  }

  /** La cinta crece hacia el bosque con cada nivel de la Taladora. */
  private layoutBelt(animate: boolean) {
    const lvl = GameState.data.levels.harvester;
    const endX = Math.max(70, this.inputPoint.x - beltLength(lvl));
    this.depositPoint.set(endX, this.beltY);
    const len = this.inputPoint.x - endX;
    if (animate) {
      this.tweens.add({ targets: this.belt, x: endX, width: len, duration: 600, ease: 'Quad.out' });
      this.tweens.add({ targets: [this.depositRing, this.depositIcon], x: endX, duration: 600, ease: 'Quad.out' });
      this.tweens.add({ targets: this.harvester, x: endX + 20, duration: 600, ease: 'Quad.out' });
      this.tweens.add({ targets: this.harvesterLabel, x: endX + 20, duration: 600, ease: 'Quad.out' });
    } else {
      this.belt.setPosition(endX, this.beltY).setSize(len, 28);
      this.depositRing.setX(endX);
      this.depositIcon.setX(endX);
      this.harvester.setX(endX + 20);
      this.harvesterLabel.setX(endX + 20);
    }
    this.harvester.setDepth(this.beltY - 30).setAlpha(lvl > 0 ? 1 : 0.4);
  }

  /** Bocas del aserradero: una sierra por boca, trabajan en paralelo. */
  private buildMouths(announce: boolean) {
    const n = sawMouths(GameState.data.levels.saw);
    const millY = this.H / 2;
    while (this.mouths.length < n) {
      const i = this.mouths.length;
      const blade = this.add.image(this.millX - 51 + i * 34, millY + 56, 'blade').setScale(0.75).setDepth(millY + 70);
      this.mouths.push({ busy: false, timer: 0, blade });
      if (announce) {
        blade.setScale(0);
        this.tweens.add({ targets: blade, scale: 0.75, duration: 400, ease: 'Back.out' });
        this.floatText(this.millX, millY - 120, '¡Nueva boca en el aserradero!', '#7dff7d');
      }
    }
  }

  /** Patio: dibuja los lugares y crea los camiones que correspondan al nivel. */
  private buildTrucks(announce = false) {
    const n = truckCount(GameState.data.levels.truck);
    const max = BALANCE.upgrades.truck.maxTrucks;
    for (const o of this.bayDecor) o.destroy();
    this.bayDecor = [];
    for (let i = 0; i < max; i++) {
      const y = this.beltY + BAY_OFFSETS[i];
      const open = i < n;
      this.bayDecor.push(
        this.add.tileSprite(this.bayX - 80, y, this.W - this.bayX + 300, 90, 'road').setOrigin(0, 0.5).setDepth(-900).setAlpha(open ? 1 : 0.35),
        this.add.image(this.bayX, y, 'bay').setDepth(-890).setAlpha(open ? 1 : 0.4),
      );
      if (!open) this.bayDecor.push(this.add.text(this.bayX, y, '🔒', { fontSize: '26px' }).setOrigin(0.5).setDepth(-880));
    }
    while (this.trucks.length < n) {
      const i = this.trucks.length;
      const homeX = this.bayX;
      const homeY = this.beltY + BAY_OFFSETS[i];
      const box = this.add.container(announce ? this.W + 200 : homeX, homeY).setDepth(homeY + 40);
      box.add(this.add.image(0, 0, 'truck'));
      const label = this.add.text(homeX - 10, homeY - 58, '', this.labelStyle(15)).setOrigin(0.5).setDepth(9000);
      const t: Truck = { box, planks: [], label, state: 'loading', load: 0, idle: 0, loadTimer: 0, homeX, homeY };
      this.trucks.push(t);
      if (announce) {
        t.state = 'returning';
        this.tweens.add({ targets: box, x: homeX, duration: 900, ease: 'Quad.out', onComplete: () => (t.state = 'loading') });
        this.floatText(homeX, homeY - 90, '¡Nuevo camión!', '#7dff7d');
      }
    }
  }

  private updateToolTexture(announce: boolean) {
    const tier = toolTier(GameState.data.levels.axe);
    const key = `tool${tier}`;
    if (this.tool.texture.key === key) return;
    this.tool.setTexture(key);
    if (announce) {
      const name = BALANCE.upgrades.axe.tiers[tier].name;
      this.floatText(this.player.x, this.player.y - 110, `¡Nueva herramienta: ${name}!`, '#7dff7d', 24);
      this.tweens.add({ targets: this.tool, scale: 1.6, duration: 200, yoyo: true });
    }
  }

  private fitCamera() {
    const w = this.scale.width;
    const h = this.scale.height;
    // Mostrar aprox. 1300x800 del mundo, pero nunca más chico que el mundo
    // (en celular vertical se acerca para que no queden bordes vacíos).
    const zoom = Phaser.Math.Clamp(Math.max(Math.min(w / 1300, h / 800), h / this.H, w / this.W), 0.4, 1.4);
    this.cameras.main.setZoom(zoom);
  }

  // ======================================================
  //  Loop principal
  // ======================================================
  update(_time: number, deltaMs: number) {
    const dt = deltaMs / 1000;
    this.updatePlayer(dt);
    this.updateChopping();
    this.updatePickup();
    this.updateDeposit(dt);
    this.updateHarvester(dt);
    this.updateMill(dt);
    this.updateTrucks(dt);
    this.updateGuide();
    for (const pad of this.pads) pad.update(dt, pad.contains(this.player.x, this.player.y));
    for (const h of this.helpers) h.update(dt);
    this.belt.tilePositionX -= 60 * dt;
    this.plankBelt.tilePositionX -= 60 * dt;

    this.bottleneckTimer -= dt;
    if (this.bottleneckTimer <= 0) {
      this.bottleneckTimer = 0.4;
      this.refreshLabels();
    }

    this.saveTimer += dt;
    if (this.saveTimer > BALANCE.save.autosaveSeconds) {
      this.saveTimer = 0;
      GameState.save();
    }
  }

  private updatePlayer(dt: number) {
    let vx = 0;
    let vy = 0;
    const k = this.keys;
    if (k.left.isDown || k.a.isDown) vx -= 1;
    if (k.right.isDown || k.d.isDown) vx += 1;
    if (k.up.isDown || k.w.isDown) vy -= 1;
    if (k.down.isDown || k.s.isDown) vy += 1;
    const joy = Bridge.joystick;
    if (joy && (joy.x !== 0 || joy.y !== 0)) {
      vx = joy.x;
      vy = joy.y;
    }
    const len = Math.hypot(vx, vy);
    if (len > 1) {
      vx /= len;
      vy /= len;
    }
    const speed = BALANCE.player.speed;
    this.player.setVelocity(vx * speed, vy * speed);
    if (vx !== 0) this.facing = vx > 0 ? 1 : -1;
    this.player.setFlipX(this.facing < 0);
    this.player.setDepth(this.player.y + 10);

    // Caminar = pequeño rebote
    if (len > 0.1) this.player.setScale(1, 1 + Math.sin(this.time.now / 60) * 0.05);
    else this.player.setScale(1);

    // Herramienta en la mano
    this.tool.setPosition(this.player.x + 14 * this.facing, this.player.y + 4).setFlipX(this.facing < 0);
    this.tool.setOrigin(this.facing > 0 ? 0.1 : 0.9, 0.6);
    this.tool.setDepth(this.player.depth + 1);

    // Troncos apilados en la espalda
    this.carried.forEach((log, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      log.setPosition(this.player.x - 4 * this.facing - 7 + col * 14, this.player.y - 26 - row * 8).setDepth(this.player.depth + 2 + i);
    });

    if (Phaser.Input.Keyboard.JustDown(k.space)) this.manualSwing();
    this.swingCooldown = Math.max(0, this.swingCooldown - dt);
  }

  // ---------- Talar ----------
  private nearestTree(range: number): Tree | null {
    let best: Tree | null = null;
    let bestD = range;
    for (const t of this.trees) {
      if (!t.alive) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, t.x, t.y - 10);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    return best;
  }

  /** Talado automático por cercanía (ideal para celular). */
  private updateChopping() {
    if (this.swingCooldown > 0) return;
    const tree = this.nearestTree(BALANCE.player.chopRange);
    if (tree) this.swingAt(tree);
  }

  /** Espacio / clic / toque corto: golpe con un poco más de alcance. */
  manualSwing() {
    if (this.swingCooldown > 0) return;
    const tree = this.nearestTree(BALANCE.player.chopRange * 1.4);
    if (tree) this.swingAt(tree);
  }

  private swingAt(tree: Tree) {
    const lvl = GameState.data.levels.axe;
    this.swingCooldown = axeSwingSeconds(lvl);
    this.facing = tree.x >= this.player.x ? 1 : -1;
    // Animación del golpe (la motosierra vibra en vez de girar)
    this.tweens.killTweensOf(this.tool);
    if (toolTier(lvl) >= 2) {
      this.tool.setAngle(0);
      this.tweens.add({ targets: this.tool, angle: 12 * this.facing, duration: 40, yoyo: true, repeat: 1 });
    } else {
      this.tool.setAngle(-70 * this.facing);
      this.tweens.add({ targets: this.tool, angle: 40 * this.facing, duration: 90, yoyo: true, ease: 'Quad.in' });
    }
    Sound.chop();
    this.particles.explode(6, tree.x, tree.y - 30);
    this.cameras.main.shake(40, 0.002);
    const fell = tree.hit(axeDamage(lvl), this.player.x);
    if (fell) {
      Sound.treeFall();
      this.cameras.main.shake(120, 0.005);
      for (let i = 0; i < BALANCE.tree.logsDropped; i++) this.dropLog(tree.x, tree.y - 10);
      if (GameState.data.tutorialStep === 0) this.advanceTutorial(1);
    }
  }

  /** Tronco que salta del árbol y cae al piso. */
  dropLog(x: number, y: number) {
    const log = this.add.image(x, y, 'log').setDepth(y);
    const tx = x + Phaser.Math.Between(-55, 55);
    const ty = y + Phaser.Math.Between(10, 45);
    log.setData('ready', false);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 420,
      onUpdate: (tw) => {
        const t = tw.getValue() ?? 0;
        log.setPosition(x + (tx - x) * t, y + (ty - y) * t - Math.sin(Math.PI * t) * 60);
        log.setAngle(t * 360);
      },
      onComplete: () => {
        log.setAngle(Phaser.Math.Between(-20, 20)).setDepth(log.y);
        this.tweens.add({ targets: log, scaleY: 0.8, duration: 80, yoyo: true });
        log.setData('ready', true);
      },
    });
    this.groundLogs.push(log);
  }

  // ---------- Juntar troncos ----------
  private updatePickup() {
    const cap = carryCapacity(GameState.data.levels.axe);
    if (this.carried.length >= cap) return;
    for (let i = this.groundLogs.length - 1; i >= 0; i--) {
      const log = this.groundLogs[i];
      if (!log.getData('ready')) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, log.x, log.y) > BALANCE.player.pickupRange) continue;
      this.groundLogs.splice(i, 1);
      log.setAngle(0).setScale(0.8);
      this.carried.push(log);
      Sound.pickup();
      if (GameState.data.tutorialStep === 1) this.advanceTutorial(2);
      if (this.carried.length >= cap) {
        this.floatText(this.player.x, this.player.y - 90, `¡Lleno! (${cap})`, '#ffe14d');
        break;
      }
    }
  }

  // ---------- Dejar troncos en la cinta ----------
  private updateDeposit(dt: number) {
    this.depositTimer -= dt;
    if (this.carried.length === 0 || this.depositTimer > 0) return;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.depositPoint.x, this.depositPoint.y) > 70) return;
    this.depositTimer = 0.08;
    const log = this.carried.pop()!;
    Sound.deposit();
    this.tweens.add({
      targets: log,
      x: this.depositPoint.x,
      y: this.depositPoint.y,
      duration: 180,
      onComplete: () => {
        log.destroy();
        this.sendLogOnBelt();
      },
    });
    if (GameState.data.tutorialStep === 2) this.advanceTutorial(3);
  }

  /** Un tronco viaja por la cinta hasta el aserradero. */
  sendLogOnBelt() {
    const log = this.add.image(this.depositPoint.x, this.beltY - 2, 'log').setDepth(-840);
    this.logsOnBelt++;
    const dist = this.inputPoint.x - this.depositPoint.x;
    this.tweens.add({
      targets: log,
      x: this.inputPoint.x,
      duration: (dist / 220) * 1000,
      onComplete: () => {
        log.destroy();
        this.logsOnBelt--;
        this.millQueue++;
      },
    });
  }

  // ---------- Taladora automática ----------
  private updateHarvester(dt: number) {
    const interval = harvesterInterval(GameState.data.levels.harvester);
    if (!isFinite(interval)) return;
    this.harvesterTimer += dt;
    if (this.harvesterTimer < interval) return;
    this.harvesterTimer = 0;
    this.tweens.add({ targets: this.harvester, scaleX: 1.08, scaleY: 0.94, duration: 90, yoyo: true });
    this.sendLogOnBelt();
  }

  // ---------- Aserradero ----------
  private get storageFree() {
    return storageCapacity(GameState.data.levels.storage) - this.storage - this.storageIncoming;
  }

  private updateMill(dt: number) {
    const lvl = GameState.data.levels.saw;
    let working = false;
    for (const m of this.mouths) {
      // Arrancar un tronco sólo si el acopio tiene lugar para el tablón
      if (!m.busy && this.millQueue > 0 && this.storageFree > 0) {
        this.millQueue--;
        this.storageIncoming++;
        m.busy = true;
        m.timer = sawProcessSeconds(lvl);
      }
      if (m.busy) {
        working = true;
        m.blade.angle += 900 * dt;
        m.timer -= dt;
        if (m.timer <= 0) {
          m.busy = false;
          this.sendPlank();
        }
      }
    }
    if (working) Sound.saw();
  }

  private sendPlank() {
    const p = this.add.image(this.plankBeltStart.x, this.beltY, 'plank').setDepth(-840);
    this.tweens.add({
      targets: p,
      x: this.storageX - 85,
      duration: 700,
      onComplete: () => {
        p.destroy();
        this.storageIncoming--;
        this.storage++;
        this.drawStorage();
      },
    });
  }

  // ---------- Acopio ----------
  private drawStorage() {
    const cap = storageCapacity(GameState.data.levels.storage);
    // Mostramos hasta 20 tablones dibujados, proporcional a lo que hay guardado
    const show = this.storage === 0 ? 0 : Math.max(1, Math.round((this.storage / cap) * 20));
    while (this.storageSprites.length < show) {
      const i = this.storageSprites.length;
      const col = i % 4;
      const row = Math.floor(i / 4);
      this.storageSprites.push(
        this.add.image(this.storageX - 57 + col * 38, this.beltY + 50 - row * 22, 'plank').setDepth(this.beltY - 60 + i),
      );
    }
    while (this.storageSprites.length > show) this.storageSprites.pop()!.destroy();

    const pct = Math.min(1, this.storage / cap);
    const full = this.storage >= cap;
    this.storageBar.clear();
    this.storageBar.fillStyle(0x000000, 0.55).fillRoundedRect(this.storageX - 62, this.beltY + 112, 124, 12, 5);
    this.storageBar.fillStyle(full ? 0xe84a3c : pct > 0.7 ? 0xf2c230 : 0x5bd45b).fillRoundedRect(this.storageX - 60, this.beltY + 114, 120 * pct, 8, 4);
  }

  // ---------- Camiones ----------
  private updateTrucks(dt: number) {
    const lv = GameState.data.levels.truck;
    const cap = truckCapacity(lv);
    const onPad = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.pad.x, this.pad.y) < 45;
    this.pad.setScale(onPad ? 1.08 : 1);

    for (const t of this.trucks) {
      if (t.state !== 'loading') continue;
      t.loadTimer -= dt;
      if (this.storage > 0 && t.load < cap && t.loadTimer <= 0) {
        t.loadTimer = 0.14;
        this.storage--;
        t.load++;
        t.idle = 0;
        this.flyPlankToTruck(t);
        this.drawStorage();
        this.drawTruckLoad(t);
      } else if (t.load > 0 && this.storage === 0) {
        t.idle += dt;
      }
      if (t.load >= cap || (t.load > 0 && (t.idle > BALANCE.upgrades.truck.idleDepartSeconds || onPad))) {
        this.dispatchTruck(t);
      }
    }
  }

  private flyPlankToTruck(t: Truck) {
    const p = this.add.image(this.storageX + 60, this.beltY, 'plank').setDepth(9000);
    this.tweens.add({ targets: p, x: t.homeX - 30, y: t.homeY - 10, duration: 220, onComplete: () => p.destroy() });
  }

  private dispatchTruck(t: Truck) {
    const d = GameState.data;
    const value = t.load * plankValue(d.territory, d.levels.saw) * d.multiplier;
    const trip = truckTripSeconds(d.levels.truck) * 1000;
    t.state = 'leaving';
    t.idle = 0;
    Sound.horn();
    this.tweens.add({
      targets: t.box,
      x: this.W + 200,
      duration: trip * 0.35,
      ease: 'Quad.in',
      onComplete: () => {
        t.state = 'away';
        this.time.delayedCall(trip * 0.3, () => {
          t.state = 'returning';
          t.load = 0;
          this.drawTruckLoad(t);
          this.tweens.add({
            targets: t.box,
            x: t.homeX,
            duration: trip * 0.35,
            ease: 'Quad.out',
            onComplete: () => {
              t.state = 'loading';
              GameState.addGold(value);
              Sound.coin();
              this.floatText(t.homeX, t.homeY - 85, `+${fmt(value)} 🪙`, '#ffe14d', 30);
              if (GameState.data.tutorialStep === 3) this.advanceTutorial(4);
            },
          });
        });
      },
    });
  }

  private drawTruckLoad(t: Truck) {
    const cap = truckCapacity(GameState.data.levels.truck);
    const show = Math.ceil((Math.min(t.load, cap) / cap) * 10);
    while (t.planks.length) t.planks.pop()!.destroy();
    for (let i = 0; i < show; i++) {
      const img = this.add.image(-38 + (i % 2) * 36, -8 - Math.floor(i / 2) * 7, 'plank').setScale(0.95, 1);
      t.box.add(img);
      t.planks.push(img);
    }
  }

  // ======================================================
  //  Carteles y cuellos de botella
  // ======================================================
  private refreshLabels() {
    const lv = GameState.data.levels;
    const sCap = storageCapacity(lv.storage);
    const storageFull = this.storage >= sCap;
    const millJam = this.millQueue >= BALANCE.upgrades.saw.queueWarning;

    // Aserradero
    const nM = this.mouths.length;
    const busy = this.mouths.filter((m) => m.busy).length;
    if (storageFull && this.millQueue > 0) {
      this.millLabel.setText('⛔ Parado: el acopio está lleno').setColor('#ff7b6e');
    } else if (millJam) {
      this.millLabel.setText(`⚠ Saturado: ${this.millQueue} troncos esperando`).setColor('#ff7b6e');
    } else {
      this.millLabel.setText(`${busy}/${nM} bocas trabajando${this.millQueue ? ` · fila ${this.millQueue}` : ''}`).setColor('#ffffff');
    }

    // Acopio
    this.storageLabel
      .setText(storageFull ? `⚠ LLENO ${this.storage}/${sCap}` : `${this.storage}/${sCap} tablones`)
      .setColor(storageFull ? '#ff7b6e' : '#ffffff');

    // Camiones
    const tCap = truckCapacity(lv.truck);
    for (const t of this.trucks) {
      t.label
        .setText(t.state === 'loading' ? `${t.load}/${tCap}` : t.state === 'returning' ? 'Volviendo…' : 'Vendiendo…')
        .setColor(t.state === 'loading' ? '#ffffff' : '#ffe14d');
    }
    this.padLabel.setAlpha(this.trucks.some((t) => t.state === 'loading' && t.load > 0) ? 1 : 0.4);

    // Taladora
    this.harvesterLabel.setText(lv.harvester > 0 ? `Taladora Nv ${lv.harvester}` : '🔒 Taladora');

    // Qué mejora destraba la cadena (titila en rojo en el HUD)
    const warn: UpgradeId[] = [];
    if (storageFull) warn.push('storage', 'truck');
    if (millJam && !storageFull) warn.push('saw');
    for (const pad of this.pads) {
      pad.setWarn(warn.includes(pad.id));
      pad.refresh();
    }
    this.drawQueuePile();
  }

  /** Llamado por el HUD cuando se compra una mejora: el mapa crece. */
  onUpgradeBought(id: UpgradeId) {
    switch (id) {
      case 'axe':
        this.updateToolTexture(true);
        break;
      case 'harvester':
        this.layoutBelt(true);
        this.floatText(this.depositPoint.x, this.beltY - 150, '¡La cinta llega más lejos!', '#7dff7d');
        break;
      case 'saw':
        this.buildMouths(true);
        break;
      case 'storage':
        this.floatText(this.storageX, this.beltY - 130, '¡Acopio más grande!', '#7dff7d');
        this.drawStorage();
        break;
      case 'helpers':
        this.spawnHelper(true);
        break;
      case 'truck':
        this.buildTrucks(true);
        for (const t of this.trucks) this.drawTruckLoad(t);
        break;
    }
    this.floatText(this.player.x, this.player.y - 80, '¡Mejora!', '#7dff7d');
    this.refreshLabels();
    if (GameState.data.tutorialStep === 4) this.advanceTutorial(5);
  }

  /** Contrata un ayudante: aparece en la punta de la cinta y sale a talar. */
  private spawnHelper(announce = false) {
    const h = new Helper(this, this.depositPoint.x + 20, this.beltY - 40, this);
    this.helpers.push(h);
    if (announce) this.floatText(this.depositPoint.x, this.beltY - 90, '¡Nuevo ayudante!', '#7dff7d');
  }

  /** Montaña de troncos esperando en la entrada del aserradero. */
  private drawQueuePile() {
    const show = Math.min(this.millQueue, 28);
    while (this.queuePile.length < show) {
      const i = this.queuePile.length;
      // pirámide: 7 abajo, 6, 5...
      let row = 0;
      let idx = i;
      let perRow = 7;
      while (idx >= perRow && perRow > 1) {
        idx -= perRow;
        row++;
        perRow--;
      }
      const x = this.inputPoint.x - 30 - (perRow - 1) * 8 + idx * 16 - 40;
      const y = this.beltY - 34 - row * 10;
      this.queuePile.push(this.add.image(x, y, 'log').setAngle(90).setScale(0.9).setDepth(this.beltY - 40 + i));
    }
    while (this.queuePile.length > show) this.queuePile.pop()!.destroy();
  }

  // ======================================================
  //  Guía (flecha + mensaje)
  // ======================================================
  private advanceTutorial(step: number) {
    GameState.data.tutorialStep = step;
    GameState.save();
  }

  private guideTarget(): Phaser.Math.Vector2 | null {
    const step = GameState.data.tutorialStep;
    const px = this.player.x;
    const py = this.player.y;
    const near = <T extends { x: number; y: number }>(list: T[]) =>
      [...list].sort((a, b) => Phaser.Math.Distance.Between(px, py, a.x, a.y) - Phaser.Math.Distance.Between(px, py, b.x, b.y))[0];
    if (step === 0) {
      const t = near(this.trees.filter((t) => t.alive));
      return t ? new Phaser.Math.Vector2(t.x, t.y - 20) : null;
    }
    if (step === 1) {
      const l = near(this.groundLogs);
      return l ? new Phaser.Math.Vector2(l.x, l.y) : null;
    }
    if (step === 2) return this.depositPoint.clone();
    if (step === 3) return new Phaser.Math.Vector2(this.trucks[0].box.x, this.trucks[0].box.y);
    if (step === 4) {
      const affordable = this.pads.filter((p) => !p.maxed && GameState.data.gold >= p.price);
      const pad = near(affordable.length ? affordable : this.pads);
      return pad ? new Phaser.Math.Vector2(pad.x, pad.y) : null;
    }
    return null;
  }

  private updateGuide() {
    const step = GameState.data.tutorialStep;
    const target = step < 5 ? this.guideTarget() : null;
    let hint = step < HINTS.length ? HINTS[step] : null;
    if (step === 4 && !UPGRADE_IDS.some((id) => GameState.canBuy(id))) hint = 'Seguí juntando oro para tu primera mejora 🪙';
    Bridge.hud?.setHint(hint);

    if (!target) {
      this.arrow.setVisible(false);
      return;
    }
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, target.x, target.y);
    const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, target.x, target.y);
    const r = Math.min(70, Math.max(40, dist - 30));
    const bob = Math.sin(this.time.now / 150) * 6;
    this.arrow
      .setVisible(dist > 60)
      .setPosition(this.player.x + Math.cos(angle) * (r + bob), this.player.y + Math.sin(angle) * (r + bob))
      .setRotation(angle);
  }

  // ======================================================
  //  Utilidades visuales
  // ======================================================
  floatText(x: number, y: number, text: string, color: string, size = 22) {
    const t = this.add.text(x, y, text, this.labelStyle(size, color, 5)).setOrigin(0.5).setDepth(9999);
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 1400, ease: 'Quad.out', onComplete: () => t.destroy() });
  }
}
