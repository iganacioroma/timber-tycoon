/**
 * GameScene: el mundo jugable.
 *
 * Cadena de producción (de izquierda a derecha en el mapa):
 *   🌲 Bosque  ->  🪵 troncos  ->  ⚙️ Sierra  ->  tablones  ->  🚚 Camión  ->  🪙 Oro
 */
import Phaser from 'phaser';
import {
  BALANCE,
  axeDamage,
  axeSwingSeconds,
  harvesterInterval,
  plankValue,
  sawProcessSeconds,
  territoryInfo,
  treeCount,
  treeHp,
  truckCapacity,
  truckTripSeconds,
  worldSize,
  UPGRADE_IDS,
} from '../config/balance';
import { Tree } from '../objects/Tree';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';
import { Bridge } from '../systems/Bridge';

type TruckState = 'loading' | 'leaving' | 'away' | 'returning';

/** Pasos de la guía inicial (en vez de tutorial). */
const HINTS = [
  'Caminá hasta un árbol para talarlo 🪓',
  'Juntá los troncos 🪵',
  'Llevá los troncos a la sierra ⚙️',
  'El camión se llena de tablones y los vende 🚚',
  '¡Tenés oro! Comprá una mejora 👇',
];

export class GameScene extends Phaser.Scene {
  // Mundo
  private W = 0;
  private H = 0;
  private trees: Tree[] = [];
  private groundLogs: Phaser.GameObjects.Image[] = [];

  // Jugador
  private player!: Phaser.Physics.Arcade.Image;
  private axe!: Phaser.GameObjects.Image;
  private carried: Phaser.GameObjects.Image[] = [];
  private swingCooldown = 0;
  private keys!: Record<'up' | 'down' | 'left' | 'right' | 'w' | 'a' | 's' | 'd' | 'space', Phaser.Input.Keyboard.Key>;
  private facing = 1;

  // Estaciones
  private inputZone = new Phaser.Math.Vector2();
  private millQueue = 0;
  private millTimer = 0;
  private millBusy = false;
  private blade!: Phaser.GameObjects.Image;
  private millLabel!: Phaser.GameObjects.Text;
  private harvester!: Phaser.GameObjects.Image;
  private harvesterLabel!: Phaser.GameObjects.Text;
  private harvesterTimer = 0;
  private logBeltStart = new Phaser.Math.Vector2();
  private plankBeltStart = new Phaser.Math.Vector2();
  private pilePos = new Phaser.Math.Vector2();
  private dockPile = 0;
  private pileSprites: Phaser.GameObjects.Image[] = [];
  private pileLabel!: Phaser.GameObjects.Text;
  private belts: Phaser.GameObjects.TileSprite[] = [];

  // Camión
  private truck!: Phaser.GameObjects.Container;
  private truckLoadSprites: Phaser.GameObjects.Image[] = [];
  private truckLabel!: Phaser.GameObjects.Text;
  private truckState: TruckState = 'loading';
  private truckLoad = 0;
  private truckLoadTimer = 0;
  private truckIdle = 0;
  private truckHome = new Phaser.Math.Vector2();
  private pad!: Phaser.GameObjects.Image;
  private padLabel!: Phaser.GameObjects.Text;

  // Guía
  private arrow!: Phaser.GameObjects.Image;
  private depositTimer = 0;
  private saveTimer = 0;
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
    this.millBusy = false;
    this.dockPile = 0;
    this.pileSprites = [];
    this.truckLoadSprites = [];
    this.truckState = 'loading';
    this.truckLoad = 0;
    this.truckIdle = 0;
    this.belts = [];

    const terr = GameState.data.territory;
    const info = territoryInfo(terr);
    const size = worldSize(terr);
    this.W = size.width;
    this.H = size.height;
    this.physics.world.setBounds(0, 0, this.W, this.H);

    // ---------- Suelo ----------
    this.add.tileSprite(0, 0, this.W, this.H, 'grass').setOrigin(0).setTint(info.grass).setDepth(-1000);
    // Zona de bosque un poco más oscura
    const forestRight = this.W - 900;
    this.add
      .rectangle(0, 0, forestRight + 60, this.H, info.grassDark, 0.55)
      .setOrigin(0)
      .setDepth(-999);

    // ---------- Posiciones clave ----------
    const millX = this.W - 600;
    const millY = this.H / 2;
    const dockX = this.W - 300;
    this.inputZone.set(millX - 140, millY + 40);
    this.pilePos.set(dockX - 70, millY + 40);
    this.truckHome.set(dockX + 90, millY + 40);

    // ---------- Ruta hacia la derecha ----------
    this.add.tileSprite(dockX - 20, millY + 40, this.W - dockX + 260, 90, 'road').setOrigin(0, 0.5).setDepth(-900);

    // ---------- Árboles ----------
    this.spawnTrees(forestRight, treeCount(terr), treeHp(terr), info.leaf, info.leafLight);

    // ---------- Aserradero ----------
    const mill = this.add.image(millX, millY, 'sawmill').setDepth(millY + 60);
    const millZone = this.add.zone(millX, millY + 10, 170, 70);
    this.physics.add.existing(millZone, true);
    this.blade = this.add.image(millX + 62, millY + 52, 'blade').setDepth(millY + 70);
    this.add.text(millX, millY - 82, 'SIERRA', this.labelStyle(18)).setOrigin(0.5).setDepth(9000);
    this.millLabel = this.add.text(millX - 140, millY + 92, '', this.labelStyle(16)).setOrigin(0.5).setDepth(9000);
    // Zona de entrega de troncos (círculo en el piso)
    this.add.circle(this.inputZone.x, this.inputZone.y, 46, 0xffffff, 0.25).setStrokeStyle(4, 0xffffff, 0.8).setDepth(-800);
    this.add.text(this.inputZone.x, this.inputZone.y, '🪵', { fontSize: '28px' }).setOrigin(0.5).setDepth(-799);
    void mill; // sólo decorativo; la colisión es millZone

    // ---------- Taladora + cinta de troncos ----------
    this.harvester = this.add.image(millX - 140, millY - 200, 'harvester').setDepth(millY - 160);
    this.harvesterLabel = this.add.text(millX - 140, millY - 255, '', this.labelStyle(15)).setOrigin(0.5).setDepth(9000);
    this.logBeltStart.set(millX - 140, millY - 150);
    this.addBelt(this.logBeltStart.x, this.logBeltStart.y, this.inputZone.x, this.inputZone.y - 46, true);

    // ---------- Cinta de tablones: sierra -> pila del camión ----------
    this.plankBeltStart.set(millX + 92, millY + 40);
    this.addBelt(this.plankBeltStart.x, millY + 40, this.pilePos.x - 30, millY + 40, false);
    this.pileLabel = this.add.text(this.pilePos.x, this.pilePos.y - 70, '', this.labelStyle(15)).setOrigin(0.5).setDepth(9000);

    // ---------- Camión ----------
    this.truck = this.add.container(this.truckHome.x, this.truckHome.y).setDepth(millY + 80);
    this.truck.add(this.add.image(0, 0, 'truck'));
    this.truckLabel = this.add.text(this.truckHome.x - 10, this.truckHome.y - 62, '', this.labelStyle(16)).setOrigin(0.5).setDepth(9000);

    // Plataforma para despachar el camión antes de que se llene
    this.pad = this.add.image(dockX + 60, millY + 160, 'pad').setDepth(-700);
    this.padLabel = this.add.text(dockX + 60, millY + 160, '🚚 ENVIAR', this.labelStyle(13, '#2b2b2b', 0)).setOrigin(0.5).setDepth(-699);

    // ---------- Jugador ----------
    this.player = this.physics.add.image(forestRight - 80, millY, 'player');
    this.player.setCollideWorldBounds(true).setSize(26, 22).setOffset(11, 22);
    this.axe = this.add.image(0, 0, 'axe').setOrigin(0.1, 0.6);
    this.physics.add.collider(this.player, millZone);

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
    this.refreshStationLabels();
    this.drawTruckLoad();
  }

  // ======================================================
  //  Creación del mundo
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
    while (placed.length < count && tries < 3000) {
      tries++;
      const x = Phaser.Math.Between(80, forestRight);
      const y = Phaser.Math.Between(140, this.H - 60);
      if (placed.some((p) => Phaser.Math.Distance.Between(p.x, p.y, x, y) < 105)) continue;
      placed.push(new Phaser.Math.Vector2(x, y));
    }
    for (const p of placed) this.trees.push(new Tree(this, p.x, p.y, hp, leaf, leafLight));
  }

  private addBelt(x1: number, y1: number, x2: number, y2: number, vertical: boolean) {
    const len = vertical ? Math.abs(y2 - y1) : Math.abs(x2 - x1);
    const b = this.add.tileSprite((x1 + x2) / 2, (y1 + y2) / 2, len, 28, 'belt').setDepth(-850);
    if (vertical) b.setAngle(90);
    this.belts.push(b);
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
    this.updateChopping(dt);
    this.updatePickup();
    this.updateDeposit(dt);
    this.updateHarvester(dt);
    this.updateMill(dt);
    this.updateTruck(dt);
    this.updateGuide();
    for (const b of this.belts) b.tilePositionX -= 60 * dt;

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

    // Hacha en la mano
    this.axe.setPosition(this.player.x + 14 * this.facing, this.player.y + 4).setFlipX(this.facing < 0);
    this.axe.setOrigin(this.facing > 0 ? 0.1 : 0.9, 0.6);
    this.axe.setDepth(this.player.depth + 1);

    // Troncos apilados en la espalda
    this.carried.forEach((log, i) => {
      log.setPosition(this.player.x - 4 * this.facing, this.player.y - 26 - i * 9).setDepth(this.player.depth + 2 + i);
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
  private updateChopping(_dt: number) {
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
    // Animación del hachazo
    this.tweens.killTweensOf(this.axe);
    this.axe.setAngle(-70 * this.facing);
    this.tweens.add({ targets: this.axe, angle: 40 * this.facing, duration: 90, yoyo: true, ease: 'Quad.in' });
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
  private dropLog(x: number, y: number) {
    const log = this.add.image(x, y, 'log').setDepth(y);
    const tx = x + Phaser.Math.Between(-55, 55);
    const ty = y + Phaser.Math.Between(10, 45);
    const sx = x;
    const sy = y;
    log.setData('ready', false);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 420,
      ease: 'Linear',
      onUpdate: (tw) => {
        const t = tw.getValue() ?? 0;
        log.setPosition(sx + (tx - sx) * t, sy + (ty - sy) * t - Math.sin(Math.PI * t) * 60);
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
    if (this.carried.length >= BALANCE.player.carryCapacity) return;
    for (let i = this.groundLogs.length - 1; i >= 0; i--) {
      const log = this.groundLogs[i];
      if (!log.getData('ready')) continue;
      if (Phaser.Math.Distance.Between(this.player.x, this.player.y, log.x, log.y) > BALANCE.player.pickupRange) continue;
      this.groundLogs.splice(i, 1);
      log.setAngle(0).setScale(0.8);
      this.carried.push(log);
      Sound.pickup();
      if (GameState.data.tutorialStep === 1) this.advanceTutorial(2);
      if (this.carried.length >= BALANCE.player.carryCapacity) {
        this.floatText(this.player.x, this.player.y - 90, '¡Lleno!', '#ffe14d');
        break;
      }
    }
  }

  // ---------- Entregar troncos en la sierra ----------
  private updateDeposit(dt: number) {
    this.depositTimer -= dt;
    if (this.carried.length === 0 || this.depositTimer > 0) return;
    if (Phaser.Math.Distance.Between(this.player.x, this.player.y, this.inputZone.x, this.inputZone.y) > 70) return;
    this.depositTimer = 0.08;
    const log = this.carried.pop()!;
    Sound.deposit();
    this.tweens.add({
      targets: log,
      x: this.inputZone.x,
      y: this.inputZone.y,
      duration: 200,
      onComplete: () => {
        log.destroy();
        this.millQueue++;
        this.refreshStationLabels();
      },
    });
    if (GameState.data.tutorialStep === 2) this.advanceTutorial(3);
  }

  // ---------- Taladora automática ----------
  private updateHarvester(dt: number) {
    const lvl = GameState.data.levels.harvester;
    const interval = harvesterInterval(lvl);
    this.harvester.setAlpha(lvl > 0 ? 1 : 0.45);
    if (!isFinite(interval)) return;
    this.harvesterTimer += dt;
    if (this.harvesterTimer < interval) return;
    this.harvesterTimer = 0;
    this.tweens.add({ targets: this.harvester, scaleX: 1.08, scaleY: 0.94, duration: 90, yoyo: true });
    const log = this.add.image(this.logBeltStart.x, this.logBeltStart.y, 'log').setAngle(90).setDepth(-840);
    this.tweens.add({
      targets: log,
      y: this.inputZone.y - 20,
      duration: 1200,
      onComplete: () => {
        log.destroy();
        this.millQueue++;
        this.refreshStationLabels();
      },
    });
  }

  // ---------- Sierra ----------
  private updateMill(dt: number) {
    const lvl = GameState.data.levels.saw;
    if (!this.millBusy && this.millQueue > 0) {
      this.millQueue--;
      this.millBusy = true;
      this.millTimer = sawProcessSeconds(lvl);
      this.refreshStationLabels();
    }
    if (this.millBusy) {
      this.blade.angle += 900 * dt;
      Sound.saw();
      this.millTimer -= dt;
      if (this.millTimer <= 0) {
        this.millBusy = false;
        this.sendPlank();
      }
    }
  }

  private sendPlank() {
    const p = this.add.image(this.plankBeltStart.x, this.plankBeltStart.y, 'plank').setDepth(-840);
    this.tweens.add({
      targets: p,
      x: this.pilePos.x - 20,
      duration: 900,
      onComplete: () => {
        p.destroy();
        this.dockPile++;
        this.drawPile();
      },
    });
  }

  private drawPile() {
    const show = Math.min(this.dockPile, 12);
    while (this.pileSprites.length < show) {
      const i = this.pileSprites.length;
      this.pileSprites.push(
        this.add.image(this.pilePos.x + (i % 2) * 6 - 3, this.pilePos.y + 10 - Math.floor(i / 2) * 7 - (i % 2) * 3, 'plank').setDepth(this.pilePos.y + i),
      );
    }
    while (this.pileSprites.length > show) this.pileSprites.pop()!.destroy();
    this.refreshStationLabels();
  }

  // ---------- Camión ----------
  private updateTruck(dt: number) {
    const lvl = GameState.data.levels.truck;
    const cap = truckCapacity(lvl);
    if (this.truckState !== 'loading') return;

    // Cargar tablones de la pila al camión
    this.truckLoadTimer -= dt;
    if (this.dockPile > 0 && this.truckLoad < cap && this.truckLoadTimer <= 0) {
      this.truckLoadTimer = 0.12;
      this.dockPile--;
      this.truckLoad++;
      this.truckIdle = 0;
      this.drawPile();
      this.drawTruckLoad();
    } else if (this.truckLoad > 0) {
      this.truckIdle += dt;
    }

    // Plataforma "ENVIAR": pisarla despacha el camión
    const onPad = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.pad.x, this.pad.y) < 45;
    this.pad.setScale(onPad ? 1.08 : 1);

    if (this.truckLoad >= cap || (this.truckLoad > 0 && (this.truckIdle > BALANCE.upgrades.truck.idleDepartSeconds || onPad))) {
      this.dispatchTruck();
    }
  }

  private dispatchTruck() {
    const load = this.truckLoad;
    const d = GameState.data;
    const value = load * plankValue(d.territory, d.levels.saw) * d.multiplier;
    const trip = truckTripSeconds(d.levels.truck) * 1000;
    this.truckState = 'leaving';
    this.truckIdle = 0;
    Sound.horn();
    this.refreshStationLabels();
    this.tweens.add({
      targets: this.truck,
      x: this.W + 200,
      duration: trip * 0.35,
      ease: 'Quad.in',
      onComplete: () => {
        this.truckState = 'away';
        this.time.delayedCall(trip * 0.3, () => {
          this.truckState = 'returning';
          this.truckLoad = 0;
          this.drawTruckLoad();
          this.tweens.add({
            targets: this.truck,
            x: this.truckHome.x,
            duration: trip * 0.35,
            ease: 'Quad.out',
            onComplete: () => {
              this.truckState = 'loading';
              GameState.addGold(value);
              Sound.coin();
              this.floatText(this.truckHome.x, this.truckHome.y - 90, `+${fmt(value)} 🪙`, '#ffe14d', 30);
              if (GameState.data.tutorialStep === 3) this.advanceTutorial(4);
              this.refreshStationLabels();
            },
          });
        });
      },
    });
  }

  private drawTruckLoad() {
    const cap = truckCapacity(GameState.data.levels.truck);
    const show = Math.ceil((Math.min(this.truckLoad, cap) / cap) * 10);
    while (this.truckLoadSprites.length) this.truckLoadSprites.pop()!.destroy();
    for (let i = 0; i < show; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const img = this.add.image(-38 + col * 36, -8 - row * 7, 'plank').setScale(0.95, 1);
      this.truck.add(img);
      this.truckLoadSprites.push(img);
    }
    this.refreshStationLabels();
  }

  private refreshStationLabels() {
    if (!this.truckLabel) return;
    const lv = GameState.data.levels;
    this.millLabel.setText(this.millQueue > 0 ? `En fila: ${this.millQueue}` : '');
    this.pileLabel.setText(this.dockPile > 0 ? `Tablones: ${this.dockPile}` : '');
    const cap = truckCapacity(lv.truck);
    this.truckLabel.setText(
      this.truckState === 'loading' ? `${this.truckLoad}/${cap}` : this.truckState === 'returning' ? 'Volviendo…' : 'Vendiendo…',
    );
    this.truckLabel.setColor(this.truckState === 'loading' ? '#ffffff' : '#ffe14d');
    this.harvesterLabel.setText(lv.harvester > 0 ? `Taladora Nv ${lv.harvester}` : '🔒 Taladora');
    this.padLabel.setAlpha(this.truckState === 'loading' && this.truckLoad > 0 ? 1 : 0.4);
  }

  /** Llamado por el HUD cuando se compra una mejora. */
  onUpgradeBought() {
    this.refreshStationLabels();
    this.drawTruckLoad();
    this.floatText(this.player.x, this.player.y - 80, '¡Mejora!', '#7dff7d');
    if (GameState.data.tutorialStep === 4) this.advanceTutorial(5);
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
    if (step === 0) {
      const t = this.trees.filter((t) => t.alive).sort((a, b) =>
        Phaser.Math.Distance.Between(px, py, a.x, a.y) - Phaser.Math.Distance.Between(px, py, b.x, b.y))[0];
      return t ? new Phaser.Math.Vector2(t.x, t.y - 20) : null;
    }
    if (step === 1) {
      const l = [...this.groundLogs].sort((a, b) =>
        Phaser.Math.Distance.Between(px, py, a.x, a.y) - Phaser.Math.Distance.Between(px, py, b.x, b.y))[0];
      return l ? new Phaser.Math.Vector2(l.x, l.y) : null;
    }
    if (step === 2) return this.inputZone.clone();
    if (step === 3) return new Phaser.Math.Vector2(this.truck.x, this.truck.y);
    return null;
  }

  private updateGuide() {
    const step = GameState.data.tutorialStep;
    const target = step < 4 ? this.guideTarget() : null;
    // Si el jugador tiene troncos encima, el paso lógico es la sierra.
    let hint = step < HINTS.length ? HINTS[step] : null;
    if (step === 4 && !UPGRADE_IDS.some((id) => GameState.canBuy(id))) hint = 'Seguí juntando oro para tu primera mejora 🪙';
    Bridge.hud?.setHint(hint);
    Bridge.hud?.setUpgradeHighlight(step === 4);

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
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 1100, ease: 'Quad.out', onComplete: () => t.destroy() });
  }
}
