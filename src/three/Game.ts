/**
 * El juego en 3D (Three.js): mundo, cámara isométrica y toda la lógica
 * (talar, troncos, cinta, aserradero, acopio, camiones, cuadros de compra,
 * ayudantes, etapas de la empresa y guía).
 *
 * Los números de balance están en src/config/balance.ts.
 * Acá sólo hay medidas de "dónde va cada cosa" en el mapa (LAYOUT).
 */
import * as THREE from 'three';
import { isHandheld, QUALITY } from '../systems/Device';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BALANCE,
  COMPANY_STAGES,
  UPGRADE_IDS,
  CHAIN_IDS,
  UpgradeId,
  exportBonus,
  furnitureCraftSeconds,
  furnitureValueMult,
  harvesterCount,
  harvesterLoad,
  harvesterSpeed,
  paperCraftSeconds,
  paperValueFrac,
  shipCapacity,
  shipTripSeconds,
  ZONE_COUNT,
  axeDamage,
  axeSwingSeconds,
  beltLength,
  carryCapacity,
  cartSpeed,
  companyStage,
  shirtColor,
  streakMult,
  harvesterInterval,
  plankValue,
  sawMouths,
  sawProcessSeconds,
  storageCapacity,
  storageTier,
  territoryInfo,
  toolTier,
  treeCount,
  treeHp,
  truckCapacity,
  truckCount,
  truckModel,
  truckTripSeconds,
  worldSize,
} from '../config/balance';
import { GameState, fmt } from '../systems/GameState';
import { Sound } from '../systems/Sound';
import { Bridge } from '../systems/Bridge';
import * as M from './models';
import { stageName, toolName, tr, upgradeName, zoneName } from '../i18n';

// ---------- Medidas del mapa (no son balance) ----------
const PX = 1 / 42; // los números de balance están en "píxeles" del juego viejo
const LAYOUT = {
  millLeft: -4.2, // pared izquierda del aserradero (ahí termina la cinta)
  yardLeft: 5.2, // borde izquierdo del acopio
  truckRear: 12.6, // donde estaciona la cola del camión
  bays: [0, -2.7, 2.7, -5.4], // lugares del patio (eje Z)
  padZ: 5.6, // fila de cuadros de compra
  padX: {
    axe: -10.2,
    helpers: -7.6,
    harvester: -5,
    saw: -1.4,
    storage: 5.9,
    truck: 10.1,
    send: 13.6,
    cart: 2.3,
    // fila de abajo: cadena de producción
    paper: -1.5,
    furniture: 8,
    port: 15,
  } as Record<UpgradeId | 'send', number>,
  // Zona de fábricas (abajo del predio)
  chainPadZ: 15.6,
  bldZ: 10.5, // centro de Mueblería y Papelera
  furnX: 8,
  paperX: -1.5,
  plankBeltEndZ: 9.0, // la cinta de tablones entra por atrás de la Mueblería
  exportZ: 13.2, // cinta de productos hacia el muelle
  dockX: 19.5, // empieza el agua
  south: { x0: -4, x1: 19.3, z0: 7.4, z1: 17.5 },
  shipZ: 13.2,
  beltPxPerUnit: 40,
  beltSpeed: 2.6,
  plankBeltSpeed: 2.4,
  loadSeconds: 0.14,
  forestRight: -7,
  forestHalfDepth: 9.5,
  roadEnd: 40,
  camUnitsTall: 15,
  camUnitsTallPortrait: 21,
  camMinPxPerUnit: 30, // en pantallas bajitas, cada unidad del mapa ocupa al menos esto en pantalla
  camMinUnitsTall: 9, // ...pero nunca mostrar menos que esto de alto
  camMinUnitsWide: 11, // ...ni menos que esto de ancho
};

// ---------- Zonas nuevas del mapa (todas medidas relativas al borde del bosque inicial F) ----------
interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
type LineId = 'west' | 'north' | 'nw';
const ZONE_KINDS: M.TreeKind[] = ['pine', 'oak', 'snow', 'sequoia'];
const ZONE_GROUND = [0x5c9a45, 0x9db44e, 0xe6eef2, 0x6f8a3c];
const NORTH_LINE_X = -5.4; // cinta que baja desde los robles
const NW_LINE_DX = 5; // cinta que baja desde las secuoyas (x = F - 5)
const LINE_TOP_Z = -16;
function zoneLayout(F: number) {
  return [
    { rect: { x0: F - 16, x1: F, z0: -9.5, z1: 7.4 }, ring: [F - 8, 1.6], gate: [F + 1.6, 5.6], line: 'west' as LineId },
    { rect: { x0: F, x1: -1, z0: -23, z1: -9.5 }, ring: [-7, -13], gate: [-6.2, -8.2], line: 'north' as LineId },
    { rect: { x0: F - 32, x1: F - 16, z0: -9.5, z1: 7.4 }, ring: [F - 24, 1.6], gate: [F - 14.4, 5.6], line: 'west' as LineId },
    { rect: { x0: F - 16, x1: F, z0: -23, z1: -9.5 }, ring: [F - 6.6, -13], gate: [F - 10, -8.2], line: 'nw' as LineId },
  ];
}

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const SCREEN_DOWN = new THREE.Vector3(1, 0, 1).normalize();


// ---------- Tipos ----------
interface TreeObj {
  model: M.TreeModel;
  pos: THREE.Vector3;
  scale: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  fallT: number; // >=0 mientras cae
  regrowT: number; // cuenta para rebrotar
  growT: number; // animación de crecer (0..1)
  shake: number;
  claimed: boolean;
  bar: HTMLDivElement;
  golden: number; // segundos que le quedan de dorado (0 = normal)
  zone: number; // 0 = bosque inicial, 1.. = zonas nuevas
  hpMult: number;
  boss?: boolean; // árbol gigante (sólo lo tala el jugador)
}
interface GroundLog {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  from: THREE.Vector3;
  to: THREE.Vector3;
  dropT: number; // 0..1 cayendo; 1 = en el piso
  flyTo: Worker | null;
  flyT: number;
  v: number; // cuánto vale este tronco (x1 en el bosque inicial)
}
interface Worker {
  m: M.WorkerModel;
  pos: THREE.Vector3;
  carry: number;
  carryV: number[]; // valor de cada tronco que lleva
  swingCd: number;
  swingAnim: number;
  walk: number;
  moving: boolean;
  tier: number;
  tool: THREE.Group | null;
  backLogs: THREE.Group[];
  helper: boolean;
  state: 'idle' | 'toTree' | 'chop' | 'collect' | 'toBelt';
  tree: TreeObj | null;
  depositCd: number;
  collectAt: THREE.Vector3;
  label: HTMLDivElement | null;
  quad: { group: THREE.Group; wheels: THREE.Mesh[] } | null; // cuatriciclo (sólo el jugador)
}
interface MovingItem {
  mesh: THREE.Object3D;
  x: number; // posición en la cinta (en las cintas de zona: distancia recorrida)
  v: number;
  kind?: 'furniture' | 'paper'; // productos de la cadena
}
type OrderKind = 'plank' | 'furniture' | 'paper';
/** Pedido del tablero (para elegir) o activo. */
export interface OrderOffer {
  kind: OrderKind;
  size: 'small' | 'big' | 'rush' | 'furniture' | 'paper';
  need: number;
  time: number;
  bonus: number;
  est: number; // oro estimado
}
interface ActiveOrder extends OrderOffer {
  left: number;
  got: number;
  sum: number;
}
/** Pila de plata de las ventas: hay que ir a juntarla. */
interface CashPile {
  id: 'yard' | 'dock';
  x: number;
  z: number;
  amount: number;
  n: number; // monedas dibujadas
  group: THREE.Group;
  label: HTMLDivElement;
}
/** Camión especial que viene a buscar el pedido. */
interface OrderTruck {
  group: THREE.Group;
  cargo: THREE.Group;
  state: 'in' | 'wait' | 'out';
  t: number;
  x: number;
  n: number;
  kind: OrderKind;
}
interface Mouth {
  busy: boolean;
  t: number;
  v: number;
  blade: THREE.Group;
}
/** Cinta que trae troncos desde una zona nueva hasta la cinta principal. */
interface Feeder {
  id: LineId;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  len: number;
  items: MovingItem[];
  into: Feeder | null; // null = cinta principal
  at: number; // dónde entra (x en la principal, distancia en otra cinta)
}
/** Aro donde se dejan los troncos. */
interface Ring {
  mesh: THREE.Mesh;
  feeder: Feeder | null; // null = cinta principal
  at: number;
}
interface Truck {
  bay: number;
  z: number;
  group: THREE.Group;
  cargo: THREE.Group;
  length: number;
  model: number;
  state: 'load' | 'trip';
  load: number;
  loadV: number;
  loadCd: number;
  idleT: number;
  tripT: number;
  tripDur: number;
  parkX: number;
  label: HTMLDivElement;
}
/** La taladora: máquina que anda sola cortando árboles. */
interface HarvesterBot {
  group: THREE.Group;
  pos: THREE.Vector3;
  state: 'seek' | 'toTree' | 'cut' | 'toRing';
  tree: TreeObj | null;
  t: number;
  load: number[];
  dumpCd: number;
  label: HTMLDivElement;
}
interface Ship {
  group: THREE.Group;
  cargo: THREE.Group;
  length: number;
  tier: number;
  state: 'dock' | 'trip';
  n: number;
  loadV: number;
  loadCd: number;
  idleT: number;
  tripT: number;
  parkX: number;
  label: HTMLDivElement;
}
interface Pad {
  id: UpgradeId | 'send' | 'zone';
  pad: M.PadMesh;
  x: number;
  z: number;
  paid: number;
  bump: number;
  inside: boolean;
  warn: boolean;
}
interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
}
interface FloatText {
  el: HTMLDivElement;
  pos: THREE.Vector3;
  t: number;
}

// ---------- Utilidades ----------
const tmp = new THREE.Vector3();
const chipGeo = new THREE.BoxGeometry(0.13, 0.13, 0.13);
function dist2D(a: THREE.Vector3, b: THREE.Vector3) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
function disposeTree(o: THREE.Object3D) {
  o.traverse((c) => {
    const mesh = c as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) mesh.geometry.dispose();
  });
}
/**
 * Junta muchos objetos quietos (árboles de fondo, manchas de pasto) en pocas
 * mallas, una por color. Así el celular dibuja mucho menos.
 */
function mergeStatic(objs: THREE.Object3D[], shadows: boolean) {
  const byColor = new Map<number, THREE.BufferGeometry[]>();
  for (const o of objs) {
    o.updateMatrixWorld(true);
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh || !m.visible) return;
      const color = (m.material as THREE.MeshLambertMaterial).color.getHex();
      let g = m.geometry.clone();
      if (g.index) g = g.toNonIndexed();
      g.deleteAttribute('uv');
      g.applyMatrix4(m.matrixWorld);
      if (!byColor.has(color)) byColor.set(color, []);
      byColor.get(color)!.push(g);
    });
  }
  const out = new THREE.Group();
  for (const [color, geos] of byColor) {
    const merged = mergeGeometries(geos);
    geos.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, M.mat(color));
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
    out.add(mesh);
  }
  return out;
}

function effectText(id: UpgradeId, next: number): string {
  const fx = tr().fx;
  switch (id) {
    case 'axe':
      return fx.axe(axeDamage(next).toFixed(1), carryCapacity(next));
    case 'helpers':
      return fx.helpers(next);
    case 'harvester':
      return fx.harvester(harvesterCount(next), harvesterInterval(next).toFixed(1), harvesterLoad(next));
    case 'saw':
      return fx.saw(sawMouths(next), sawProcessSeconds(next).toFixed(2));
    case 'storage':
      return fx.storage(storageCapacity(next));
    case 'truck':
      return fx.truck(truckCount(next), truckCapacity(next));
    case 'furniture':
      return fx.furniture(furnitureCraftSeconds(next).toFixed(1), furnitureValueMult(next).toFixed(2).replace(/\.?0+$/, ''));
    case 'port':
      return fx.port(shipCapacity(next), shipTripSeconds(next).toFixed(0));
    case 'paper':
      return fx.paper(paperCraftSeconds(next).toFixed(1), String(Math.round(paperValueFrac(next) * 100)));
    case 'cart':
      return fx.cart(Math.round((cartSpeed(next) - 1) * 100), next * BALANCE.upgrades.cart.carryPerLevel);
  }
}
/** Tamaño visual de los edificios de la cadena (0 = no construido, 1..4). */
function chainTier(level: number) {
  return level <= 0 ? 0 : level < 4 ? 1 : level < 8 ? 2 : level < 14 ? 3 : 4;
}
const ORDER_LANE_Z = 1.35; // carril del camión de pedidos (entre los camiones de los lugares 1 y 3)
const ORDER_PARK_X = 21;
// dónde se apila la plata de las ventas (al costado de los camiones y al lado del muelle)
const CASH_SPOTS = { yard: [16.5, 6.9], dock: [18.2, 10.4] } as const;

export class Game {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  private sun = new THREE.DirectionalLight(0xfff2d8, 2.2);
  private hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.4);
  private bgBase = new THREE.Color();
  private camTarget = new THREE.Vector3();
  private clock = new THREE.Clock();
  private labelsRoot: HTMLDivElement;
  paused = false;

  // Mundo (se rearma al vender / reiniciar)
  private world = new THREE.Group();
  private bounds = { minX: -20, maxX: 17, minZ: -9.5, maxZ: 7.4 };
  private trees: TreeObj[] = [];
  private logs: GroundLog[] = [];
  private beltLogs: MovingItem[] = [];
  private beltPlanks: MovingItem[] = [];
  private helpers: Worker[] = [];
  private player!: Worker;
  private pads: Pad[] = [];
  private trucks: Truck[] = [];
  private mouths: Mouth[] = [];
  private particles: Particle[] = [];
  private floats: FloatText[] = [];
  private pops: { obj: THREE.Object3D; t: number }[] = [];

  private beltGroup = new THREE.Group();
  private millGroup = new THREE.Group();
  private yardGroup = new THREE.Group();
  private yardPlanks = new THREE.Group();
  private queuePile = new THREE.Group();
  private decor = new THREE.Group();
  private hvs: HarvesterBot[] = [];
  // Pedidos (tablero de 3 para elegir + camión especial)
  private offers: OrderOffer[] = [];
  private order: ActiveOrder | null = null;
  private orderCd: number = BALANCE.orders.firstDelaySeconds;
  private orderTruck: OrderTruck | null = null;
  private orderLabel!: HTMLDivElement;
  // Racha del jugador
  private streakN = 0;
  private lastHitT = -99;
  private streakLabel!: HTMLDivElement;
  // Árbol gigante
  private bossT: number = BALANCE.boss.appearSeconds;
  private boss: TreeObj | null = null;
  private bossHidden: TreeObj[] = [];
  private bossLabel!: HTMLDivElement;
  // Tormenta
  private stormCd: number = BALANCE.storm.firstSeconds;
  private stormT = 0;
  private stormDown = 0;
  private stormFellCd = 0;
  private dark = 0;
  private flash = 0;
  private rain: THREE.LineSegments | null = null;
  private zonesBuilt = -1;
  private piles: CashPile[] = [];
  /** Plata generada por fuente (para el bot crítico). */
  incomeBy: Record<string, number> = { camiones: 0, barco: 0, pedidos: 0 };
  private hvPro = false;
  // Árbol dorado
  private goldenCd: number = BALANCE.golden.everySeconds * 0.5;
  // Cadena de producción
  private chainGroup = new THREE.Group();
  private chainKey = '';
  private plankOut: MovingItem[] = []; // tablones yendo del acopio a la mueblería (x = posición en Z)
  private furnBuf: number[] = [];
  private furnT = 0;
  private furnBusy = false;
  private furnV = 0;
  private furnPullCd = 0;
  private sawdust: number[] = [];
  private paperT = 0;
  private paperBusy = false;
  private paperV = 0;
  private exportItems: MovingItem[] = [];
  private dockQ: number[] = [];
  private dockPile = new THREE.Group();
  private ship: Ship | null = null;
  private dockLabel!: HTMLDivElement;
  private warnDock = false;
  private depositRing!: THREE.Mesh;
  private rings: Ring[] = [];
  private feeders: Feeder[] = [];
  private feederGroup = new THREE.Group();
  private feederKey = '';
  private zoneGroup = new THREE.Group();
  private zoneLabel!: HTMLDivElement;
  private walk: Rect[] = [];
  private zoneUnlockPending = false;
  private arrow!: THREE.Group;
  private marker!: THREE.Mesh;

  private beltStartX = -8;
  private millRight = 0;
  private millDepth = 2.6;
  private millTier = 0;
  private yardTier = 0;
  private yard = { w: 4, d: 3 };
  private stage = 0;
  private teamTier = 0;
  private millQ: number[] = []; // troncos esperando en el aserradero (valor de cada uno)
  private storageV: number[] = []; // tablones en el acopio (valor de cada uno)
  private incoming = 0;
  private sendInside = false;
  private saveT = 0;
  private time = 0;
  /** Segundos jugados en esta sesión (sin contar pausas). */
  get playTime() {
    return this.time;
  }
  private revealCd = 0;

  // Calidad gráfica (se ajusta sola si el aparato va lento)
  private handheld = false;
  private q: (typeof QUALITY)['desktop'];
  private pixelRatio = 1;
  private fpsFrames = 0;
  private fpsTime = 0;

  private keys = new Set<string>();
  private millLabel!: HTMLDivElement;
  private yardLabel!: HTMLDivElement;
  private warnSaw = false;
  private warnStorage = false;

  private get millQueue() {
    return this.millQ.length;
  }
  private get storage() {
    return this.storageV.length;
  }
  private get F() {
    return this.bounds.minX;
  }

  constructor(container: HTMLElement) {
    // Calidad según el aparato: en celular, menos resolución y sombras más livianas.
    this.handheld = isHandheld();
    this.q = this.handheld ? QUALITY.handheld : QUALITY.desktop;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.q.maxPixelRatio);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.q.softShadows ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.labelsRoot = document.createElement('div');
    this.labelsRoot.id = 'labels';
    document.getElementById('hud')!.prepend(this.labelsRoot);

    this.scene.add(this.hemi);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(this.q.shadowMap, this.q.shadowMap);
    const s = this.sun.shadow.camera;
    s.left = -26;
    s.right = 26;
    s.top = 26;
    s.bottom = -26;
    s.near = 1;
    s.far = 90;
    this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun, this.sun.target);
    this.scene.add(this.world);

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      if (e.key === ' ') this.manualSwing();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    this.build();
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  // =====================================================================
  //  Armado del mundo
  // =====================================================================

  /** Rearma todo el mapa desde cero (al vender la empresa o reiniciar). */
  rebuild() {
    this.scene.remove(this.world);
    disposeTree(this.world);
    this.labelsRoot.innerHTML = '';
    this.world = new THREE.Group();
    this.scene.add(this.world);
    this.trees = [];
    this.logs = [];
    this.beltLogs = [];
    this.beltPlanks = [];
    this.helpers = [];
    this.pads = [];
    this.trucks = [];
    this.mouths = [];
    this.particles = [];
    this.floats = [];
    this.pops = [];
    this.millQ = [];
    this.storageV = [];
    this.incoming = 0;
    this.hvs = [];
    this.order = null;
    this.offers = [];
    this.orderTruck = null;
    this.orderCd = BALANCE.orders.firstDelaySeconds;
    Bridge.hud?.setOrderBoard(0);
    this.streakN = 0;
    this.boss = null;
    this.bossHidden = [];
    this.bossT = BALANCE.boss.appearSeconds;
    this.stormT = 0;
    this.stormDown = 0;
    this.hvPro = false;
    this.goldenCd = BALANCE.golden.everySeconds * 0.5;
    this.chainKey = '';
    this.plankOut = [];
    this.furnBuf = [];
    this.furnBusy = false;
    this.sawdust = [];
    this.paperBusy = false;
    this.exportItems = [];
    this.dockQ = [];
    this.ship = null;
    this.rings = [];
    this.feeders = [];
    this.feederKey = '';
    this.zoneUnlockPending = false;
    this.millTier = 0;
    this.yardTier = 0;
    this.build();
  }

  private build() {
    const d = GameState.data;
    const terr = territoryInfo(d.territory);
    const ws = worldSize(d.territory);
    const forestLen = Math.max(12, Math.min(30, ws.width * PX - 28));
    this.bounds = { minX: LAYOUT.forestRight - forestLen, maxX: 17, minZ: -LAYOUT.forestHalfDepth, maxZ: 7.4 };
    this.bgBase.setHex(terr.grassDark);
    this.scene.background = this.bgBase.clone();

    // Piso
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), M.mat(terr.grass));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.world.add(ground);
    // Mundo completo (con todas las zonas, aunque estén cerradas)
    const F = this.F;
    const W = { minX: F - 32, minZ: -23 };
    const patches: THREE.Object3D[] = [];
    for (let i = 0; i < 120; i++) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.6 + Math.random() * 1.6, 7), M.mat(terr.grassDark));
      p.rotation.x = -Math.PI / 2;
      p.position.set(W.minX - 8 + Math.random() * (60 - W.minX), 0.01, W.minZ - 6 + Math.random() * 40);
      patches.push(p);
    }
    this.world.add(mergeStatic(patches, false));
    // Camino de los camiones
    const road = M.box(LAYOUT.roadEnd - 11, 0.04, 11.5, M.C.asphalt, (LAYOUT.roadEnd + 11) / 2, 0, -1.4);
    road.castShadow = false;
    this.world.add(road);
    for (let x = 18; x < LAYOUT.roadEnd; x += 2) {
      const line = M.box(1, 0.05, 0.15, 0xf5f0e0, x, 0, -1.4);
      line.castShadow = false;
      this.world.add(line);
    }

    // Bosque decorativo alrededor (no se tala, da sensación de bosque denso)
    const deco: THREE.Object3D[] = [];
    for (let i = 0; i < 220; i++) {
      const side = Math.random();
      let x: number;
      let z: number;
      if (side < 0.4) {
        x = W.minX - 4 + Math.random() * (LAYOUT.roadEnd - W.minX - 6);
        z = W.minZ - 1.5 - Math.random() * 7;
      } else if (side < 0.5) {
        // detrás de la oficina (fuera del mapa)
        x = 0.5 + Math.random() * 16;
        z = W.minZ + Math.random() * 12.5;
      } else if (side < 0.7) {
        x = W.minX - 1.5 - Math.random() * 7;
        z = W.minZ - 6 + Math.random() * 36;
      } else {
        // franja de adelante: lejos para no tapar los cuadros de compra
        x = W.minX - 6 + Math.random() * (LAYOUT.forestRight - W.minX);
        z = this.bounds.maxZ + 4 + Math.random() * 5;
      }
      if (x > 10 && z > -7.5 && z < 5) continue; // no tapar el camino
      const t = M.makeTree(1 + Math.random() * 0.5, terr.leaf, terr.leafLight);
      t.group.position.set(x, 0, z);
      deco.push(t.group);
    }
    // Montañas de fondo detrás de la zona nevada
    const mountains: THREE.Object3D[] = [];
    for (let i = 0; i < 6; i++) {
      const m = M.makeMountain(5 + Math.random() * 2.5, 7 + Math.random() * 4);
      m.position.set(W.minX - 7 - Math.random() * 5, 0, -26 + i * 6.5);
      mountains.push(m);
    }
    this.world.add(mergeStatic(mountains, true));
    this.world.add(mergeStatic(deco, true));

    // Árboles talables del bosque inicial
    const zl = zoneLayout(F);
    const gates = zl.map((z) => z.gate);
    const near = (x: number, z: number, pts: number[][], r: number) => pts.some(([px, pz]) => Math.hypot(px - x, pz - z) < r);
    const n = treeCount(d.territory);
    let tries = 0;
    while (this.trees.length < n && tries++ < 3000) {
      const x = this.bounds.minX + 1 + Math.random() * (LAYOUT.forestRight - this.bounds.minX - 1.5);
      const z = this.bounds.minZ + 1 + Math.random() * (LAYOUT.forestHalfDepth * 2 - 2.5);
      if (Math.abs(z) < 2.2) continue; // pasillo de la cinta
      if (z > LAYOUT.padZ - 1.6) continue; // fila de cuadros
      if (near(x, z, gates, 2.4)) continue;
      if (this.trees.some((t) => Math.hypot(t.pos.x - x, t.pos.z - z) < 2.1)) continue;
      this.addTree(x, z, 0);
    }
    // Árboles de las zonas nuevas (se ven aunque estén cerradas)
    zl.forEach((zone, i) => {
      const r = zone.rect;
      const want = BALANCE.zones[i].trees;
      const minGap = i === 3 ? 2.7 : 2.2;
      let placed = 0;
      let k = 0;
      while (placed < want && k++ < 3000) {
        const x = r.x0 + 1.2 + Math.random() * (r.x1 - r.x0 - 2.4);
        const z = r.z0 + 1.2 + Math.random() * (r.z1 - r.z0 - 2.4);
        if (zone.line === 'west' && (z > -2.4 && z < 3.4)) continue; // cinta + aro
        if (zone.line === 'west' && z > LAYOUT.padZ - 1.6) continue; // tranquera de la zona siguiente
        if (Math.abs(x - (F - NW_LINE_DX)) < 1.7 && z < 0) continue; // cinta de las secuoyas
        if (Math.abs(x - NORTH_LINE_X) < 1.7) continue; // cinta de los robles
        if (near(x, z, [zone.ring], 2.3) || near(x, z, gates, 2.4)) continue;
        if (this.trees.some((t) => Math.hypot(t.pos.x - x, t.pos.z - z) < minGap)) continue;
        this.addTree(x, z, i + 1);
        placed++;
      }
    });

    this.world.add(this.beltGroup, this.millGroup, this.yardGroup, this.queuePile, this.decor, this.feederGroup, this.zoneGroup, this.chainGroup);
    this.yardGroup.add(this.yardPlanks);

    // Círculo de entrega (el principal; las zonas suman los suyos)
    this.depositRing = this.makeRingMesh();
    this.rings = [{ mesh: this.depositRing, feeder: null, at: 0 }];

    // Guía
    this.arrow = M.makeArrow();
    this.world.add(this.arrow);
    this.marker = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.7, 4),
      new THREE.MeshLambertMaterial({ color: 0xffe14d, emissive: 0x6b5500, flatShading: true }),
    );
    this.marker.rotation.x = Math.PI;
    this.world.add(this.marker);

    this.millLabel = this.label('wlabel');
    this.yardLabel = this.label('wlabel');
    this.zoneLabel = this.label('wlabel zone');
    this.piles = (['yard', 'dock'] as const).map((id) => {
      const [x, z] = CASH_SPOTS[id];
      const group = new THREE.Group();
      group.position.set(x, 0, z);
      this.world.add(group);
      return { id, x, z, amount: 0, n: 0, group, label: this.label('wlabel cash') };
    });
    this.orderLabel = this.label('wlabel order');
    this.streakLabel = this.label('wlabel streak');
    this.bossLabel = this.label('wlabel boss');

    // Jugador
    this.player = this.makeWorker(false, new THREE.Vector3(-5.5, 0, 3));
    this.player.label = this.label('wlabel carry');

    // Cuadros de compra (la cadena de producción va en la fila de abajo)
    for (const id of [...UPGRADE_IDS, 'send'] as (UpgradeId | 'send')[]) {
      const pad = new M.PadMesh(2.3);
      const x = LAYOUT.padX[id];
      const z = CHAIN_IDS.includes(id as UpgradeId) ? LAYOUT.chainPadZ : LAYOUT.padZ;
      pad.mesh.position.set(x, 0.05, z);
      this.world.add(pad.mesh);
      this.pads.push({ id, pad, x, z, paid: 0, bump: 0, inside: false, warn: false });
    }

    // Zona de fábricas: piso, mar y muelle
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(120, 90), new THREE.MeshLambertMaterial({ color: 0x3f8fd0 }));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(LAYOUT.dockX + 60, 0.03, 6.5 + 45);
    sea.receiveShadow = true;
    this.world.add(sea);
    const sand = M.box(1.2, 0.05, 90, 0xe8d49a, LAYOUT.dockX - 0.3, 0, 6.5 + 45);
    sand.castShadow = false;
    this.world.add(sand);
    const sand2 = M.box(120, 0.05, 1.2, 0xe8d49a, LAYOUT.dockX + 60, 0, 6.2);
    sand2.castShadow = false;
    this.world.add(sand2);
    this.dockLabel = this.label('wlabel');

    this.stage = companyStage(d.levels, d.zones);
    this.buildZones();
    this.applyUpgrades(true);
    this.syncQueuePile();
    this.camTarget.copy(this.player.pos);
  }

  private addTree(x: number, z: number, zone: number) {
    const terr = territoryInfo(GameState.data.territory);
    const scale = (0.95 + Math.random() * 0.3) * (zone === 4 ? 1.5 : zone === 1 || zone === 3 ? 1.12 : 1);
    const model = M.makeTreeKind(zone ? ZONE_KINDS[zone - 1] : 'base', scale, terr.leaf, terr.leafLight);
    model.group.rotation.y = 0; // la caída se calcula en ejes del mundo
    model.group.position.set(x, 0, z);
    this.world.add(model.group);
    const hpMult = zone ? BALANCE.zones[zone - 1].hpMult : 1;
    const hp = treeHp(GameState.data.territory) * hpMult;
    const bar = this.label(zone === -1 ? 'hpbar boss' : 'hpbar');
    bar.innerHTML = '<i></i>';
    this.trees.push({
      model,
      pos: new THREE.Vector3(x, 0, z),
      scale,
      hp,
      maxHp: hp,
      alive: true,
      fallT: -1,
      regrowT: 0,
      growT: 1,
      shake: 0,
      claimed: false,
      bar,
      golden: 0,
      zone,
      hpMult,
    });
  }

  /** ¿Se puede talar? (los árboles de zonas cerradas no) */
  private treeOpen(t: TreeObj) {
    return t.zone <= GameState.data.zones;
  }

  private makeRingMesh() {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.05, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    this.world.add(ring);
    return ring;
  }

  /** Lugares por donde se puede caminar: el predio + las zonas abiertas. */
  private walkRects(): Rect[] {
    const b = this.bounds;
    const out: Rect[] = [{ x0: b.minX, x1: b.maxX, z0: b.minZ, z1: b.maxZ }, LAYOUT.south];
    zoneLayout(this.F).forEach((z, i) => {
      if (i < GameState.data.zones) out.push(z.rect);
    });
    return out;
  }

  /**
   * Piso de cada zona; las cerradas llevan sombra, cerco, cartel y el cuadro
   * para desbloquear la siguiente.
   */
  private buildZones() {
    this.world.remove(this.zoneGroup);
    disposeTree(this.zoneGroup);
    this.zoneGroup = new THREE.Group();
    const open = GameState.data.zones;
    this.zonesBuilt = open;
    this.walk = this.walkRects();
    const fence: THREE.Object3D[] = [];
    const ground: THREE.Object3D[] = [];
    zoneLayout(this.F).forEach((zone, i) => {
      const r = zone.rect;
      const w = r.x1 - r.x0;
      const dd = r.z1 - r.z0;
      const cx = (r.x0 + r.x1) / 2;
      const cz = (r.z0 + r.z1) / 2;
      const plate = M.box(w, 0.02, dd, ZONE_GROUND[i], cx, 0, cz);
      plate.castShadow = false;
      ground.push(plate);
      if (i === 1) {
        // lomas suaves en el monte de robles
        for (let k = 0; k < 5; k++) {
          const hill = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 + (k % 2) * 0.8, 1), M.mat(0x8fa847));
          hill.scale.y = 0.28;
          hill.position.set(r.x0 + 2 + (k / 4) * (w - 4), 0, r.z0 + 0.8 + (k % 2) * 0.6);
          ground.push(hill);
        }
      }
      if (i < open) return;
      // zona cerrada: sombra encima + cerco
      const shade = new THREE.Mesh(
        new THREE.PlaneGeometry(w, dd),
        new THREE.MeshBasicMaterial({ color: 0x10140c, transparent: true, opacity: 0.32, depthWrite: false }),
      );
      shade.rotation.x = -Math.PI / 2;
      shade.position.set(cx, 0.06, cz);
      this.zoneGroup.add(shade);
      const post = (x: number, z: number) => fence.push(M.box(0.14, 0.8, 0.14, 0x7a5232, x, 0, z));
      for (let x = r.x0; x <= r.x1 + 0.01; x += 1.4) {
        post(x, r.z0);
        post(x, r.z1);
      }
      for (let z = r.z0; z <= r.z1 + 0.01; z += 1.4) {
        post(r.x0, z);
        post(r.x1, z);
      }
      for (const [x0, z0, x1, z1] of [
        [r.x0, r.z0, r.x1, r.z0],
        [r.x0, r.z1, r.x1, r.z1],
        [r.x0, r.z0, r.x0, r.z1],
        [r.x1, r.z0, r.x1, r.z1],
      ]) {
        const len = Math.hypot(x1 - x0, z1 - z0);
        const rail = M.box(x1 === x0 ? 0.08 : len, 0.08, x1 === x0 ? len : 0.08, 0x9b6a3f, (x0 + x1) / 2, 0.55, (z0 + z1) / 2);
        fence.push(rail);
      }
    });
    this.zoneGroup.add(mergeStatic(ground, false));
    if (fence.length) this.zoneGroup.add(mergeStatic(fence, true));
    this.world.add(this.zoneGroup);

    // Cuadro para desbloquear la próxima zona (sólo uno a la vez)
    this.pads = this.pads.filter((pd) => {
      if (pd.id !== 'zone') return true;
      this.world.remove(pd.pad.mesh);
      disposeTree(pd.pad.mesh);
      return false;
    });
    if (open < ZONE_COUNT) {
      const [gx, gz] = zoneLayout(this.F)[open].gate;
      const pad = new M.PadMesh(2.3);
      pad.mesh.position.set(gx, 0.05, gz);
      this.world.add(pad.mesh);
      this.pads.push({ id: 'zone', pad, x: gx, z: gz, paid: 0, bump: 0, inside: false, warn: false });
    }
  }

  /** Cintas de las zonas + aros de entrega. Se rearman al abrir zonas o crecer la cinta. */
  private syncFeeders() {
    const zones = GameState.data.zones;
    const key = `${this.beltStartX.toFixed(2)}|${zones}`;
    if (key === this.feederKey) return;
    this.feederKey = key;
    // lo que venía viajando pasa directo a la cola del aserradero
    for (const f of this.feeders) {
      for (const it of f.items) {
        this.world.remove(it.mesh);
        this.millQ.push(it.v);
      }
    }
    this.syncQueuePile();
    this.world.remove(this.feederGroup);
    disposeTree(this.feederGroup);
    this.feederGroup = new THREE.Group();
    this.feeders = [];
    for (const r of this.rings.slice(1)) {
      this.world.remove(r.mesh);
      r.mesh.geometry.dispose();
    }
    this.rings = this.rings.slice(0, 1);

    const F = this.F;
    const zl = zoneLayout(F);
    const mk = (id: LineId, ax: number, az: number, bx: number, bz: number, into: Feeder | null, at: number) => {
      const f: Feeder = { id, ax, az, bx, bz, len: Math.hypot(bx - ax, bz - az), items: [], into, at };
      this.feeders.push(f);
      const alongX = az === bz;
      const belt = M.makeBelt();
      belt.scale.x = f.len;
      belt.position.set((ax + bx) / 2, 0, (az + bz) / 2);
      if (!alongX) belt.rotation.y = Math.PI / 2;
      this.feederGroup.add(belt);
      for (let d = 0.3; d < f.len; d += 1.6) {
        const p = M.makePost();
        p.position.set(ax + ((bx - ax) * d) / f.len, 0, az + ((bz - az) * d) / f.len);
        if (!alongX) p.rotation.y = Math.PI / 2;
        this.feederGroup.add(p);
      }
      return f;
    };
    let west: Feeder | null = null;
    let westEnd = 0;
    if (zones >= 1) {
      westEnd = zones >= 3 ? F - 30 : F - 14;
      west = mk('west', westEnd, 0, this.beltStartX, 0, null, this.beltStartX + 0.3);
    }
    let north: Feeder | null = null;
    if (zones >= 2) north = mk('north', NORTH_LINE_X, LINE_TOP_Z, NORTH_LINE_X, -0.55, null, NORTH_LINE_X);
    let nw: Feeder | null = null;
    if (zones >= 4 && west) nw = mk('nw', F - NW_LINE_DX, LINE_TOP_Z, F - NW_LINE_DX, -0.55, west, F - NW_LINE_DX - westEnd);
    this.world.add(this.feederGroup);

    // aro principal: si llega la cinta del oeste, se corre a un costado
    if (zones >= 1) this.depositRing.position.set(this.beltStartX - 0.2, 0.04, 1.75);
    else this.depositRing.position.set(this.beltStartX - 1.1, 0.04, 0);
    // aros de las zonas
    zl.forEach((zone, i) => {
      if (i >= zones) return;
      const f = zone.line === 'west' ? west : zone.line === 'north' ? north : nw;
      if (!f) return;
      const mesh = this.makeRingMesh();
      mesh.position.set(zone.ring[0], 0.04, zone.ring[1]);
      const at = f.az === f.bz ? zone.ring[0] - f.ax : zone.ring[1] - f.az;
      this.rings.push({ mesh, feeder: f, at: Math.max(0, Math.min(f.len, at)) });
    });
  }

  /** Deja un tronco en un aro: entra a la cinta que corresponda. */
  private depositAt(ring: Ring, v: number) {
    if (!ring.feeder) {
      this.spawnBeltLog(v);
      return;
    }
    const mesh = M.makeLog(1.0);
    this.world.add(mesh);
    const it: MovingItem = { mesh, x: ring.at, v };
    ring.feeder.items.push(it);
    this.placeFeederItem(ring.feeder, it);
  }

  private placeFeederItem(f: Feeder, it: MovingItem) {
    const k = f.len > 0 ? it.x / f.len : 0;
    it.mesh.position.set(f.ax + (f.bx - f.ax) * k, 0.68, f.az + (f.bz - f.az) * k);
    it.mesh.rotation.y = f.az === f.bz ? Math.PI / 2 : 0;
  }

  /** Aro más cercano a una posición. */
  private nearestRing(pos: THREE.Vector3) {
    let best = this.rings[0];
    let bd = Infinity;
    for (const r of this.rings) {
      const d = dist2D(r.mesh.position, pos);
      if (d < bd) {
        bd = d;
        best = r;
      }
    }
    return { ring: best, d: bd };
  }

  /** Se pagó el cuadro de la zona: abrirla. */
  private onZoneUnlocked() {
    const zi = GameState.data.zones - 1;
    const zone = zoneLayout(this.F)[zi];
    this.buildZones();
    this.applyUpgrades();
    this.resize();
    Sound.fanfare();
    Bridge.hud?.banner(`${BALANCE.zones[zi].icon} ${tr().zoneUnlocked(zoneName(zi))}`);
    const r = zone.rect;
    for (let k = 0; k < 4; k++) {
      this.dust(new THREE.Vector3(r.x0 + Math.random() * (r.x1 - r.x0), 1, r.z0 + Math.random() * (r.z1 - r.z0)), 0xffe14d, 8);
    }
  }

  private makeWorker(helper: boolean, pos: THREE.Vector3): Worker {
    const m = helper ? M.makeWorker(0x2f7dd1, M.C.yellow) : M.makeWorker(0xd9443a, 0xffffff);
    m.group.position.copy(pos);
    this.world.add(m.group);
    const w: Worker = {
      m,
      pos: pos.clone(),
      carry: 0,
      carryV: [],
      swingCd: 0,
      swingAnim: 0,
      walk: 0,
      moving: false,
      tier: -1,
      tool: null,
      backLogs: [],
      helper,
      state: 'idle',
      tree: null,
      depositCd: 0,
      collectAt: pos.clone(),
      label: null,
      quad: null,
    };
    this.setWorkerTool(w, this.teamTier);
    this.applyLook(w);
    return w;
  }

  /** Ropa elegida (sombrero y remera) para el jugador o la cuadrilla. */
  private applyLook(w: Worker) {
    const lk = GameState.data.look;
    if (w.helper) {
      M.setHat(w.m, lk.crewHat, M.C.yellow);
      M.setShirt(w.m, shirtColor(lk.crewShirt));
    } else {
      M.setHat(w.m, lk.hat, 0xffffff);
      M.setShirt(w.m, shirtColor(lk.shirt));
    }
  }
  /** Se cambió la ropa en el menú: repintar a todos sin rearmar el mapa. */
  applyLooks() {
    this.applyLook(this.player);
    for (const h of this.helpers) this.applyLook(h);
  }

  private setWorkerTool(w: Worker, tier: number) {
    if (w.tier === tier) return;
    if (w.tool) {
      w.m.toolHolder.remove(w.tool);
      disposeTree(w.tool);
    }
    w.tool = M.makeTool(tier);
    w.m.toolHolder.add(w.tool);
    w.tier = tier;
  }

  /**
   * Aplica los niveles actuales al mapa: cinta, aserradero, acopio, camiones,
   * taladora, ayudantes, herramienta del equipo y decoración por etapa.
   */
  private applyUpgrades(first = false) {
    const lv = GameState.data.levels;

    // Herramienta (para TODO el equipo)
    const tier = toolTier(lv.axe);
    if (tier !== this.teamTier || first) {
      if (!first && tier !== this.teamTier) {
        Bridge.hud?.banner(`${BALANCE.upgrades.axe.tiers[tier].icon} ${toolName(tier)} ${tr().teamTool}`);
      }
      this.teamTier = tier;
      this.setWorkerTool(this.player, tier);
      for (const h of this.helpers) this.setWorkerTool(h, tier);
    }

    // Aserradero
    const mt = sawMouths(lv.saw);
    let millChanged = false;
    if (mt !== this.millTier) {
      millChanged = true;
      const firstMill = this.millTier === 0;
      this.millTier = mt;
      this.world.remove(this.millGroup);
      disposeTree(this.millGroup);
      const mill = M.makeMill(mt);
      this.millGroup = mill.group;
      const box3 = new THREE.Box3().setFromObject(mill.group);
      const w = box3.max.x - box3.min.x;
      this.millDepth = box3.max.z - box3.min.z;
      mill.group.position.set(LAYOUT.millLeft - box3.min.x, 0, 0);
      this.millRight = LAYOUT.millLeft + w;
      this.world.add(this.millGroup);
      const oldMouths = this.mouths;
      this.mouths = mill.mouths.map((p, i) => {
        const blade = M.makeBlade(mt >= 5);
        blade.position.copy(p).add(new THREE.Vector3(0, 0.1, 0.05));
        this.millGroup.add(blade);
        const old = oldMouths[i];
        return { busy: old?.busy ?? false, t: old?.t ?? 0, v: old?.v ?? 1, blade };
      });
      if (!firstMill) {
        this.pop(this.millGroup);
        this.dust(new THREE.Vector3((LAYOUT.millLeft + this.millRight) / 2, 1.5, 0), 0xffffff, 18);
      }
    }

    // Cinta (crece hacia el bosque con la taladora)
    const beltLen = beltLength(lv.harvester) / LAYOUT.beltPxPerUnit;
    const startX = Math.max(this.bounds.minX + 3, LAYOUT.millLeft - beltLen);
    if (startX !== this.beltStartX || first || millChanged) {
      this.beltStartX = startX;
      this.world.remove(this.beltGroup);
      disposeTree(this.beltGroup);
      this.beltGroup = new THREE.Group();
      const len = LAYOUT.millLeft - startX;
      const belt = M.makeBelt();
      belt.scale.x = len;
      belt.position.x = startX + len / 2;
      this.beltGroup.add(belt);
      for (let x = startX + 0.3; x < LAYOUT.millLeft; x += 1.6) {
        const p = M.makePost();
        p.position.x = x;
        this.beltGroup.add(p);
      }
      // cinta de tablones: aserradero -> acopio
      const plen = LAYOUT.yardLeft + 0.4 - this.millRight;
      if (plen > 0.2) {
        const pb = M.makeBelt();
        pb.scale.set(plen, 1, 0.8);
        pb.position.x = this.millRight + plen / 2;
        this.beltGroup.add(pb);
      }
      this.world.add(this.beltGroup);
      // los árboles que quedaron debajo de la cinta se mueven
      for (const t of this.trees) {
        if (Math.abs(t.pos.z) < 2.2 && t.pos.x > startX - 2.5) {
          t.pos.z = t.pos.z < 0 ? -2.4 - Math.random() * 2 : 2.4 + Math.random() * 1.5;
          t.model.group.position.z = t.pos.z;
        }
      }
    }

    // Cintas de las zonas + aros
    this.syncFeeders();

    // Taladoras (máquinas que andan solas; cada tantos niveles se suma otra)
    const pro = lv.harvester >= BALANCE.upgrades.harvester.proLevel;
    if (pro !== this.hvPro) {
      this.hvPro = pro;
      for (const hv of this.hvs) {
        this.world.remove(hv.group);
        disposeTree(hv.group);
        hv.group = M.makeHarvester(pro);
        hv.group.position.copy(hv.pos);
        this.world.add(hv.group);
        this.pop(hv.group);
      }
      if (pro && !first) Bridge.hud?.banner(`🚜 ${tr().harvesterPro}`);
    }
    while (this.hvs.length < harvesterCount(lv.harvester)) {
      const group = M.makeHarvester(pro);
      const pos = new THREE.Vector3(this.beltStartX + 0.6 - this.hvs.length * 1.2, 0, -1.7 - this.hvs.length * 0.8);
      group.position.copy(pos);
      this.world.add(group);
      this.pop(group);
      if (!first && this.hvs.length > 0) Bridge.hud?.banner(`🚜 +1 ${upgradeName('harvester')}!`);
      this.hvs.push({ group, pos, state: 'seek', tree: null, t: 0, load: [], dumpCd: 0, label: this.label('wlabel') });
    }


    // Acopio
    const yt = storageTier(lv.storage);
    if (yt !== this.yardTier) {
      const firstYard = this.yardTier === 0;
      this.yardTier = yt;
      this.world.remove(this.yardGroup);
      disposeTree(this.yardGroup);
      const y = M.makeYard(yt);
      this.yard = { w: y.w, d: y.d };
      this.yardGroup = y.group;
      this.yardGroup.position.set(LAYOUT.yardLeft + y.w / 2, 0, 0);
      this.yardPlanks = new THREE.Group();
      this.yardGroup.add(this.yardPlanks);
      this.world.add(this.yardGroup);
      this.syncYardPlanks(true);
      if (!firstYard) this.pop(this.yardGroup);
    }

    // Camiones
    const nT = truckCount(lv.truck);
    const model = truckModel(lv.truck);
    while (this.trucks.length < nT) this.addTruck(this.trucks.length, model, !first);
    for (const t of this.trucks) {
      t.tripDur = truckTripSeconds(lv.truck);
      if (t.model !== model && t.state === 'load' && t.load === 0) this.replaceTruckModel(t, model);
    }

    // Cuatriciclo del jugador
    if (lv.cart > 0 && !this.player.quad) {
      const q = M.makeQuad();
      this.player.m.group.add(q.group);
      this.player.quad = q;
      this.player.m.legL.position.y += 0.34;
      this.player.m.legR.position.y += 0.34;
      if (!first) {
        this.pop(q.group);
        Bridge.hud?.banner(`${BALANCE.upgrades.cart.icon} ${upgradeName('cart')}!`);
      }
    }

    // Ayudantes
    while (this.helpers.length < lv.helpers) {
      const h = this.makeWorker(true, new THREE.Vector3(this.beltStartX - 1.5, 0, 1.5 + this.helpers.length * 0.4));
      this.helpers.push(h);
      this.pop(h.m.group);
    }

    // Mueblería, Papelera, Puerto
    this.syncChain();

    // Etapa de la empresa
    const st = companyStage(lv, GameState.data.zones);
    if (st !== this.stage || first) {
      const up = st > this.stage && !first;
      this.stage = st;
      this.buildDecor();
      if (up) {
        const s = COMPANY_STAGES[st];
        Bridge.hud?.banner(`${s.icon} ${stageName(st)}!`);
        Sound.fanfare();
        this.pop(this.decor);
      }
      this.resize();
    }
  }

  /** Arma (o agranda) los edificios de la cadena según los niveles. */
  private syncChain() {
    const lv = GameState.data.levels;
    const ft = chainTier(lv.furniture);
    const pt = chainTier(lv.port);
    const qt = chainTier(lv.paper);
    const key = [ft, pt, qt, this.yard.d.toFixed(2), this.millRight.toFixed(2)].join('|');
    if (key === this.chainKey) return;
    const prev = this.chainKey.split('|').map(Number);
    this.chainKey = key;
    this.world.remove(this.chainGroup);
    disposeTree(this.chainGroup);
    this.chainGroup = new THREE.Group();
    const L = LAYOUT;
    const grown = (i: number, t: number) => t > 0 && prev.length > 1 && prev[i] !== t;

    if (ft > 0) {
      // piso de la zona de fábricas
      const S = L.south;
      const lotS = M.box(S.x1 - S.x0, 0.03, S.z1 - S.z0 - 0.3, 0xcdbf9e, (S.x0 + S.x1) / 2, 0, (S.z0 + S.z1) / 2 + 0.15);
      lotS.castShadow = false;
      this.chainGroup.add(lotS);
      const shop = M.makeFurnitureShop(ft);
      shop.position.set(L.furnX, 0, L.bldZ);
      this.chainGroup.add(shop);
      if (grown(0, ft)) this.pop(shop);
      // cinta de tablones: acopio -> mueblería
      const z0 = this.yard.d / 2 + 0.1;
      const len = L.plankBeltEndZ - z0;
      const pb = M.makeBelt();
      pb.scale.set(len, 1, 0.8);
      pb.rotation.y = Math.PI / 2;
      pb.position.set(L.furnX, 0, z0 + len / 2);
      this.chainGroup.add(pb);
    }
    if (ft > 0 || qt > 0) {
      // cinta de productos -> muelle
      const x0 = L.paperX;
      const len = L.dockX + 0.6 - x0;
      const eb = M.makeBelt();
      eb.scale.x = len;
      eb.position.set(x0 + len / 2, 0, L.exportZ);
      this.chainGroup.add(eb);
      for (let x = x0 + 0.3; x < L.dockX; x += 1.6) {
        const post = M.makePost();
        post.position.set(x, 0, L.exportZ);
        this.chainGroup.add(post);
      }
    }
    if (qt > 0) {
      const pm = M.makePaperMill(qt);
      pm.position.set(L.paperX, 0, L.bldZ);
      this.chainGroup.add(pm);
      if (grown(2, qt)) this.pop(pm);
      // caño de aserrín: del techo del aserradero a la papelera
      const mc = (L.millLeft + this.millRight) / 2;
      const y = 3.9;
      const pipe = (x0: number, z0: number, x1: number, z1: number) => {
        const len = Math.hypot(x1 - x0, z1 - z0);
        const c = M.box(x1 === x0 ? 0.36 : len, 0.36, x1 === x0 ? len : 0.36, 0xb9c2c9, (x0 + x1) / 2, y, (z0 + z1) / 2);
        this.chainGroup.add(c);
      };
      pipe(mc, 0, mc, L.bldZ);
      if (Math.abs(mc - L.paperX) > 0.05) pipe(Math.min(mc, L.paperX) - 0.18, L.bldZ, Math.max(mc, L.paperX) + 0.18, L.bldZ);
      this.chainGroup.add(M.box(0.36, y, 0.36, 0x9aa5b1, mc, 0, 0.2));
    }
    if (pt > 0) {
      const dock = M.makeDock(pt);
      dock.position.set(L.dockX, 0, L.shipZ);
      this.chainGroup.add(dock);
      if (grown(1, pt)) this.pop(dock);
      this.dockPile = new THREE.Group();
      this.dockPile.position.set(L.dockX + 1.2, 0.3, L.shipZ - 1.0);
      this.chainGroup.add(this.dockPile);
      this.syncDockPile(true);
      // barco
      if (!this.ship || this.ship.tier !== pt) {
        const old = this.ship;
        const sh = M.makeShip(pt);
        const parkX = L.dockX + 1.2 + sh.length / 2; // amarrado al costado del muelle
        sh.group.position.set(parkX, 0, L.shipZ + 3.5);
        if (old) {
          this.world.remove(old.group);
          disposeTree(old.group);
          old.label.remove();
        }
        this.world.add(sh.group);
        this.ship = {
          group: sh.group,
          cargo: sh.cargo,
          length: sh.length,
          tier: pt,
          state: old?.state ?? 'dock',
          n: old?.n ?? 0,
          loadV: old?.loadV ?? 0,
          loadCd: 0,
          idleT: 0,
          tripT: old?.tripT ?? 0,
          parkX,
          label: this.label('wlabel'),
        };
        this.syncShipCargo();
        if (old) this.pop(sh.group);
      }
    }
    this.world.add(this.chainGroup);
  }

  private syncDockPile(rebuild = false) {
    const g = this.dockPile;
    if (rebuild) g.clear();
    const want = Math.min(this.dockQ.length, 40);
    while (g.children.length < want) {
      const i = g.children.length;
      const c = M.box(0.5, 0.36, 0.5, 0xb07a45, (i % 4) * 0.6, Math.floor(i / 8) * 0.38, (Math.floor(i / 4) % 2) * 0.6);
      g.add(c);
    }
    while (g.children.length > want) g.remove(g.children[g.children.length - 1]);
  }

  private syncShipCargo() {
    const sh = this.ship;
    if (!sh) return;
    const g = sh.cargo;
    const perRow = sh.tier + 2;
    const want = Math.min(sh.n, 60);
    const colors = [0xd9443a, 0x2f7dd1, 0x37b37e, 0xf2c230];
    while (g.children.length < want) {
      const i = g.children.length;
      const col = i % perRow;
      const layer = Math.floor(i / (perRow * 2));
      const row = Math.floor(i / perRow) % 2;
      g.add(M.box(0.75, 0.45, 0.85, colors[Math.floor(i / 3) % colors.length], col * 0.8, layer * 0.47, -0.45 + row * 0.9));
    }
    while (g.children.length > want) g.remove(g.children[g.children.length - 1]);
  }

  /** Mueblería, papelera, cinta al muelle y barco. */
  private updateChain(dt: number) {
    const lv = GameState.data.levels;
    const L = LAYOUT;
    const BU = BALANCE.upgrades;
    // --- Mueblería: saca tablones del acopio ---
    if (lv.furniture > 0) {
      this.furnPullCd -= dt;
      const need = BU.furniture.planksPerItem * 2;
      if (this.storage > 0 && !this.orderHolds() && this.furnBuf.length + this.plankOut.length < need && this.furnPullCd <= 0) {
        this.furnPullCd = 0.12;
        const v = this.storageV.shift() ?? 1;
        this.syncYardPlanks();
        const mesh = M.makePlank();
        const z0 = this.yard.d / 2 + 0.2;
        mesh.position.set(L.furnX, 0.55, z0);
        this.world.add(mesh);
        this.plankOut.push({ mesh, x: z0, v });
      }
      for (let i = this.plankOut.length - 1; i >= 0; i--) {
        const it = this.plankOut[i];
        it.x += LAYOUT.plankBeltSpeed * dt;
        it.mesh.position.z = it.x;
        if (it.x >= L.plankBeltEndZ) {
          this.world.remove(it.mesh);
          this.plankOut.splice(i, 1);
          this.furnBuf.push(it.v);
        }
      }
      if (!this.furnBusy && this.furnBuf.length >= BU.furniture.planksPerItem) {
        let sum = 0;
        for (let k = 0; k < BU.furniture.planksPerItem; k++) sum += this.furnBuf.shift()!;
        this.furnBusy = true;
        this.furnT = furnitureCraftSeconds(lv.furniture);
        this.furnV = sum * furnitureValueMult(lv.furniture);
      }
      if (this.furnBusy) {
        this.furnT -= dt;
        if (Math.random() < dt * 6) this.dust(new THREE.Vector3(L.furnX + (Math.random() - 0.5) * 2, 2.2, L.bldZ), M.C.woodEnd, 1);
        if (this.furnT <= 0 && this.exportItems.length < 26) {
          this.furnBusy = false;
          this.spawnProduct(M.makeFurnitureItem(), L.furnX, this.furnV, 'furniture');
        }
      }
    }
    // --- Papelera: aserrín -> rollos ---
    if (lv.paper > 0) {
      const n = BU.paper.logsPerRoll;
      if (!this.paperBusy && this.sawdust.length >= n) {
        let sum = 0;
        for (let k = 0; k < n; k++) sum += this.sawdust.shift()!;
        this.paperBusy = true;
        this.paperT = paperCraftSeconds(lv.paper);
        this.paperV = sum * paperValueFrac(lv.paper);
      }
      if (this.paperBusy) {
        this.paperT -= dt;
        if (Math.random() < dt * 4) this.dust(new THREE.Vector3(L.paperX + 1.5, 4.5, L.bldZ - 0.8), 0xe8eef2, 1);
        if (this.paperT <= 0 && this.exportItems.length < 26) {
          this.paperBusy = false;
          this.spawnProduct(M.makePaperRoll(), L.paperX + 0.4, this.paperV, 'paper');
        }
      }
      if (this.sawdust.length > 200) this.sawdust.splice(0, this.sawdust.length - 200);
    }
    // --- Cinta de productos -> muelle ---
    const end = L.dockX + 0.2;
    const canDock = lv.port > 0 && this.dockQ.length < BU.port.dockWaitMax;
    this.exportItems.sort((a, b) => b.x - a.x);
    let last = Infinity;
    for (const it of this.exportItems) {
      it.x = Math.min(it.x + LAYOUT.beltSpeed * dt, last - 0.62, end);
      it.mesh.position.x = it.x;
      last = it.x;
    }
    while (this.exportItems.length && this.exportItems[0].x >= end - 0.01) {
      const it = this.exportItems[0];
      const o = this.order;
      if (o && o.kind === it.kind && o.got < o.need) {
        // este producto va para el camión del pedido
        this.exportItems.shift();
        this.world.remove(it.mesh);
        o.got++;
        o.sum += it.v;
        this.floatText('📋 +1', new THREE.Vector3(end, 1.4, L.exportZ));
        if (this.orderTruck) this.syncOrderCargo();
        continue;
      }
      if (!canDock || this.dockQ.length >= BU.port.dockWaitMax) break;
      this.exportItems.shift();
      this.world.remove(it.mesh);
      this.dockQ.push(it.v);
      this.syncDockPile();
    }
    this.warnDock = lv.port > 0 && this.dockQ.length >= BU.port.dockWaitMax;
    // --- Barco ---
    const sh = this.ship;
    if (sh && lv.port > 0) {
      const cap = shipCapacity(lv.port);
      if (sh.state === 'dock') {
        sh.loadCd -= dt;
        let loaded = false;
        if (sh.n < cap && this.dockQ.length && sh.loadCd <= 0) {
          sh.n++;
          sh.loadV += this.dockQ.shift()!;
          sh.loadCd = 0.12;
          loaded = true;
          this.syncDockPile();
          this.syncShipCargo();
        }
        if (loaded) sh.idleT = 0;
        else if (sh.n > 0) sh.idleT += dt;
        if (sh.n >= cap || (sh.n > 0 && sh.idleT >= BU.port.idleDepartSeconds)) {
          sh.state = 'trip';
          sh.tripT = 0;
          Sound.horn();
        }
        sh.group.position.x = sh.parkX;
        sh.group.position.y = Math.sin(this.time * 1.6) * 0.05;
        sh.group.visible = true;
      } else {
        sh.tripT += dt;
        const k = sh.tripT / shipTripSeconds(lv.port, GameState.data.perks.shipFast);
        const far = sh.parkX + 60;
        let x: number;
        if (k < 0.4) x = sh.parkX + (far - sh.parkX) * Math.pow(k / 0.4, 2);
        else if (k < 0.6) x = far;
        else {
          const e = Math.min(1, (k - 0.6) / 0.4);
          x = far + (sh.parkX - far) * (1 - (1 - e) * (1 - e));
        }
        sh.group.position.x = x;
        sh.group.visible = x < far - 1;
        if (k >= 1) {
          sh.state = 'dock';
          const value = sh.loadV * plankValue(GameState.data.territory, lv.saw) * exportBonus(lv.port) * GameState.saleMult;
          sh.n = 0;
          sh.loadV = 0;
          this.syncShipCargo();
          this.addCash('dock', value, 'barco');
          GameState.track('ship');
          Sound.coin();
          this.floatText(`${tr().shipSold} +${fmt(value)} 🪙`, new THREE.Vector3(sh.parkX, 3, LAYOUT.shipZ + 3.5));
        }
      }
    }
  }

  // ---------- Mejoras permanentes ----------
  private speedMult() {
    return 1 + GameState.data.perks.boots * BALANCE.perkFx.bootsSpeed;
  }
  private dmgMult() {
    return 1 + GameState.data.perks.sharp * BALANCE.perkFx.sharpDamage;
  }
  /** Se compró una mejora permanente: aplicar al mapa (ayudantes, taladora...). */
  refreshUpgrades() {
    if (this.zonesBuilt !== GameState.data.zones) {
      this.buildZones();
      this.resize();
    }
    this.applyUpgrades();
  }
  // ---------- Plata para juntar ----------
  /** Una venta deja la plata apilada en el piso (no llega sola al bolsillo). */
  private addCash(id: 'yard' | 'dock', amount: number, src: string) {
    const p = this.piles.find((q) => q.id === id)!;
    p.amount += amount;
    this.incomeBy[src] = (this.incomeBy[src] ?? 0) + amount;
    this.syncPile(p);
  }
  private syncPile(p: CashPile) {
    const unit = plankValue(GameState.data.territory, 0) * GameState.saleMult * 6;
    const n = p.amount <= 0 ? 0 : Math.min(40, 2 + Math.floor(Math.log2(1 + p.amount / unit) * 4));
    if (n === p.n) return;
    const g = p.group;
    while (g.children.length < n) {
      const i = g.children.length;
      // 4 columnas de monedas; las últimas son fajos de billetes
      const col = i % 4;
      const h = Math.floor(i / 4);
      const cx = (col % 2) * 0.5 - 0.25;
      const cz = Math.floor(col / 2) * 0.5 - 0.25;
      const m = i >= 24 ? M.box(0.42, 0.12, 0.24, 0x5fae4a, cx, (h - 6) * 0.13 + 0.8, cz) : M.cyl(0.2, 0.1, 0xf2c230, cx, h * 0.11, cz, 10);
      g.add(m);
    }
    while (g.children.length > n) g.remove(g.children[g.children.length - 1]);
    p.n = n;
  }
  /** El jugador pasa cerca de una pila: se la lleva. */
  private collectCash() {
    for (const p of this.piles) {
      if (p.amount <= 0 || Math.hypot(this.player.pos.x - p.x, this.player.pos.z - p.z) > 1.3) continue;
      const v = p.amount;
      p.amount = 0;
      this.syncPile(p);
      GameState.addGold(v);
      Sound.coin();
      this.floatText(`+${fmt(v)} 🪙`, new THREE.Vector3(p.x, 2, p.z));
      this.dust(new THREE.Vector3(p.x, 0.8, p.z), 0xffe14d, 10);
      if (GameState.data.tutorialStep === 3) this.setTutorial(4);
    }
  }
  /** Plata esperando en las pilas. */
  get cashWaiting() {
    return this.piles.reduce((a, p) => a + p.amount, 0);
  }

  /** Madera talada a mano: x2 (+ mejora permanente "Artesano"). */
  private handMadeMult() {
    return BALANCE.player.handMadeMult + GameState.data.perks.handMade * BALANCE.perkFx.handMade;
  }
  /** Cuántos troncos lleva el jugador (herramienta + cuatriciclo). */
  playerCap() {
    const lv = GameState.data.levels;
    return carryCapacity(lv.axe, lv.cart);
  }

  // ---------- Pedidos: tablero con 3 para elegir ----------
  /** Mientras hay pedido de tablones (y entra en el acopio), los tablones se guardan para el pedido. */
  private orderHolds() {
    const o = this.order;
    return !!o && o.kind === 'plank' && o.need <= storageCapacity(GameState.data.levels.storage);
  }
  /** Pedidos para elegir (el HUD los muestra en el tablero). */
  get orderOffers(): OrderOffer[] {
    return this.offers;
  }
  /** Arma el tablero: chico, grande y uno de productos (o urgente si todavía no hay fábricas). */
  private makeOffers() {
    const O = BALANCE.orders;
    const d = GameState.data;
    const lv = d.levels;
    const cap = storageCapacity(lv.storage);
    const timeMult = 1 + d.perks.orderTime * BALANCE.perkFx.orderTime;
    const vip = d.perks.vip * BALANCE.perkFx.vipBonus;
    const pv = plankValue(d.territory, lv.saw) * GameState.saleMult;
    // valor promedio de los troncos que se están talando (zonas más caras = pedidos que pagan más)
    const avgV = this.storageV.length ? this.storageV.reduce((a, b) => a + b, 0) / this.storageV.length : 1 + d.zones * 0.4;
    const plank = (size: 'small' | 'big' | 'rush', c: { size: number; bonus: number; baseSeconds: number; secondsPerItem: number }): OrderOffer => {
      const need = Math.min(cap, Math.max(O.minPlanks, Math.round(cap * c.size)));
      const bonus = c.bonus + vip;
      return { kind: 'plank', size, need, time: (c.baseSeconds + need * c.secondsPerItem) * timeMult, bonus, est: need * avgV * pv * bonus };
    };
    const offers = [plank('small', O.smallPlanks), plank('big', O.bigPlanks)];
    const prod: OrderOffer[] = [];
    if (lv.furniture > 0) {
      const c = O.furniture;
      const need = Math.round(c.base + lv.furniture * c.perLevel);
      const unit = BALANCE.upgrades.furniture.planksPerItem * avgV * furnitureValueMult(lv.furniture);
      prod.push({ kind: 'furniture', size: 'furniture', need, time: (c.baseSeconds + need * c.secondsPerItem) * timeMult, bonus: c.bonus + vip, est: need * unit * pv * (c.bonus + vip) });
    }
    if (lv.paper > 0) {
      const c = O.paper;
      const need = Math.round(c.base + lv.paper * c.perLevel);
      const unit = BALANCE.upgrades.paper.logsPerRoll * avgV * paperValueFrac(lv.paper);
      prod.push({ kind: 'paper', size: 'paper', need, time: (c.baseSeconds + need * c.secondsPerItem) * timeMult, bonus: c.bonus + vip, est: need * unit * pv * (c.bonus + vip) });
    }
    offers.push(prod.length ? prod[Math.floor(Math.random() * prod.length)] : plank('rush', O.rushPlanks));
    this.offers = offers;
    Sound.horn();
    Bridge.hud?.banner(tr().orderNew);
  }
  /** El jugador eligió un pedido del tablero. */
  acceptOrder(i: number) {
    const o = this.offers[i];
    if (!o || this.order) return;
    this.order = { ...o, left: o.time, got: 0, sum: 0 };
    this.offers = [];
    Bridge.hud?.setOrderBoard(0);
    // viene el camión del pedido
    const t = M.makeTruck(1, 0xf2c230);
    t.group.position.set(LAYOUT.roadEnd + 4, 0, ORDER_LANE_Z);
    this.world.add(t.group);
    if (this.orderTruck) this.world.remove(this.orderTruck.group);
    this.orderTruck = { group: t.group, cargo: t.cargo, state: 'in', t: 0, x: LAYOUT.roadEnd + 4, n: 0, kind: o.kind };
    Sound.horn();
  }
  private syncOrderCargo() {
    const ot = this.orderTruck;
    const o = this.order;
    if (!ot) return;
    ot.n = o ? Math.min(o.got, 18) : ot.n;
    const g = ot.cargo;
    while (g.children.length < ot.n) {
      const i = g.children.length;
      const c =
        ot.kind === 'plank'
          ? M.box(1.0, 0.11, 0.36, M.C.plank, -1.6 + 0.6 + (i % 3) * 1.05, Math.floor(i / 3) * 0.12, ((Math.floor(i / 3) % 2) - 0.5) * 0.4)
          : M.box(0.5, 0.36, 0.5, ot.kind === 'paper' ? 0xfafafa : 0xb07a45, -1.6 + 0.4 + (i % 5) * 0.58, Math.floor(i / 10) * 0.38, (Math.floor(i / 5) % 2) * 0.58 - 0.29);
      g.add(c);
    }
    while (g.children.length > ot.n) g.remove(g.children[g.children.length - 1]);
  }
  private endOrder(ok: boolean) {
    const o = this.order!;
    const pv = plankValue(GameState.data.territory, GameState.data.levels.saw) * GameState.saleMult;
    const at = new THREE.Vector3(ORDER_PARK_X, 3, ORDER_LANE_Z);
    if (ok) {
      const value = o.sum * pv * o.bonus;
      this.addCash('yard', value, 'pedidos');
      GameState.track('orders');
      Sound.fanfare();
      Sound.coin();
      this.floatText(tr().orderDone(fmt(value)), at);
      Bridge.hud?.banner(tr().orderDone(fmt(value)));
      this.dust(at.clone().setY(1.5), 0xffe14d, 14);
    } else {
      // los productos que ya se cargaron se pagan igual (sin bonus)
      if (o.sum > 0) {
        const value = o.sum * pv;
        this.addCash('yard', value, 'pedidos');
        this.floatText(`+${fmt(value)} 🪙`, at);
      }
      Bridge.hud?.banner(tr().orderFail);
      Sound.error();
    }
    this.order = null;
    this.orderCd = BALANCE.orders.cooldownSeconds;
    if (this.orderTruck) {
      this.orderTruck.state = 'out';
      this.orderTruck.t = 0;
    }
    Bridge.hud?.setOrder(null);
  }
  private updateOrder(dt: number) {
    if (GameState.data.tutorialStep < 5) return;
    // camión del pedido: llega, espera y se va
    const ot = this.orderTruck;
    if (ot) {
      ot.t += dt;
      const far = LAYOUT.roadEnd + 4;
      if (ot.state === 'in') {
        const k = Math.min(1, ot.t / 2);
        ot.x = far + (ORDER_PARK_X - far) * (1 - (1 - k) * (1 - k));
        if (k >= 1) ot.state = 'wait';
      } else if (ot.state === 'out') {
        const k = Math.min(1, ot.t / 2.4);
        ot.x = ORDER_PARK_X + (far + 2 - ORDER_PARK_X) * k * k;
        if (k >= 1) {
          this.world.remove(ot.group);
          disposeTree(ot.group);
          this.orderTruck = null;
        }
      }
      ot.group.position.x = ot.x;
    }
    const o = this.order;
    if (!o) {
      this.orderLabel.style.display = 'none';
      Bridge.hud?.setOrder(null);
      if (!this.offers.length) {
        this.orderCd -= dt;
        if (this.orderCd <= 0) this.makeOffers();
      }
      Bridge.hud?.setOrderBoard(this.offers.length);
      return;
    }
    o.left -= dt;
    const kindName = tr().orderKinds[o.kind];
    if (o.kind === 'plank') {
      const have = Math.min(this.storage, o.need);
      if (this.orderTruck && this.orderTruck.n !== Math.min(have, 18)) {
        this.orderTruck.n = Math.min(have, 18);
        // los tablones del acopio "se ven" en el camión a medida que se juntan
        o.got = have;
        this.syncOrderCargo();
      }
      o.got = have;
    }
    Bridge.hud?.setOrder(tr().orderText(o.got, o.need, kindName, Math.ceil(Math.max(0, o.left)), o.bonus.toFixed(1)), o.got / o.need);
    this.orderLabel.textContent = `📋 ${o.got}/${o.need} · ⏱ ${Math.ceil(Math.max(0, o.left))}s`;
    this.orderLabel.style.display = '';
    if (o.kind === 'plank' && this.storage >= o.need) {
      let sum = 0;
      for (let k = 0; k < o.need; k++) sum += this.storageV.shift() ?? 1;
      o.sum = sum;
      this.syncYardPlanks();
      this.endOrder(true);
    } else if (o.kind !== 'plank' && o.got >= o.need) this.endOrder(true);
    else if (o.left <= 0) this.endOrder(false);
  }

  // ---------- Árbol dorado ----------
  private goldMat = new THREE.MeshLambertMaterial({ color: 0xffd24d, emissive: 0x7a5a00, flatShading: true });
  private setGolden(t: TreeObj, on: boolean) {
    t.golden = on ? BALANCE.golden.lastsSeconds : 0;
    t.model.crown.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      if (on) {
        if (!m.userData.mat) m.userData.mat = m.material;
        m.material = this.goldMat;
      } else if (m.userData.mat) m.material = m.userData.mat as THREE.Material;
    });
  }
  private updateGolden(dt: number) {
    if (GameState.data.tutorialStep < 5) return;
    const G = BALANCE.golden;
    for (const t of this.trees) {
      if (t.golden <= 0) continue;
      t.golden -= dt;
      if (Math.random() < dt * 5) this.dust(new THREE.Vector3(t.pos.x + (Math.random() - 0.5), 2 + Math.random() * 1.5, t.pos.z), 0xffe14d, 1);
      if (t.golden <= 0) this.setGolden(t, false);
    }
    this.goldenCd -= dt;
    if (this.goldenCd > 0) return;
    this.goldenCd = G.everySeconds / (1 + GameState.data.perks.luck * BALANCE.perkFx.luckFaster);
    const pool = this.trees.filter((t) => t.alive && t.growT >= 1 && this.treeOpen(t) && t.golden <= 0 && !t.boss);
    if (!pool.length) return;
    // uno de los más cercanos al jugador, para que se vea
    pool.sort((a, b) => dist2D(a.pos, this.player.pos) - dist2D(b.pos, this.player.pos));
    const t = pool[Math.floor(Math.random() * Math.min(5, pool.length))];
    this.setGolden(t, true);
    Bridge.hud?.banner(tr().golden);
  }

  // ---------- Árbol gigante (uno por territorio) ----------
  private updateBoss(dt: number) {
    const d = GameState.data;
    if (d.tutorialStep < 5 || d.bossDone || this.boss) return;
    this.bossT -= dt;
    if (this.bossT <= 0) this.spawnBoss();
  }
  /** Convierte un árbol del bosque inicial en el gigante y despeja alrededor. */
  private spawnBoss() {
    const B = BALANCE.boss;
    const spot = new THREE.Vector3((this.F + LAYOUT.forestRight) / 2, 0, -5.5);
    let best: TreeObj | null = null;
    let bd = Infinity;
    for (const t of this.trees) {
      if (t.zone !== 0 || t.golden > 0) continue;
      const dd = dist2D(t.pos, spot);
      if (dd < bd) {
        bd = dd;
        best = t;
      }
    }
    if (!best) return;
    const t = best;
    // nadie más lo puede estar talando
    for (const h of this.helpers) if (h.tree && dist2D(h.tree.pos, t.pos) < 2.8) {
      h.tree.claimed = false;
      h.tree = null;
      h.state = 'idle';
    }
    for (const hv of this.hvs) if (hv.tree && dist2D(hv.tree.pos, t.pos) < 2.8) {
      hv.tree.claimed = false;
      hv.tree = null;
      hv.state = 'seek';
    }
    // los árboles de al lado se esconden hasta que caiga el gigante
    this.bossHidden = [];
    for (const o of this.trees) {
      if (o === t || dist2D(o.pos, t.pos) > 2.8) continue;
      o.alive = false;
      o.fallT = -1;
      o.regrowT = Infinity;
      o.claimed = false;
      o.model.group.visible = false;
      this.bossHidden.push(o);
    }
    const terr = territoryInfo(GameState.data.territory);
    this.world.remove(t.model.group);
    disposeTree(t.model.group);
    t.model = M.makeTreeKind('oak', B.scale, terr.leaf, terr.leafLight);
    t.model.group.position.copy(t.pos);
    this.world.add(t.model.group);
    t.scale = B.scale;
    t.boss = true;
    t.hpMult = B.hpMult;
    t.hp = t.maxHp = treeHp(GameState.data.territory) * B.hpMult;
    t.alive = true;
    t.fallT = -1;
    t.growT = 0;
    t.claimed = false;
    t.golden = 0;
    t.bar.classList.add('boss');
    this.boss = t;
    Sound.fanfare();
    Bridge.hud?.banner(tr().bossAppear);
    this.dust(new THREE.Vector3(t.pos.x, 2, t.pos.z), 0xffe14d, 20);
  }
  private onBossDown(t: TreeObj) {
    const d = GameState.data;
    d.bossDone = true;
    d.bosses += 1;
    GameState.save();
    GameState.track('boss');
    Bridge.hud?.banner(tr().bossDown);
    Sound.fanfare();
    this.dust(new THREE.Vector3(t.pos.x, 2.5, t.pos.z), 0xffe14d, 30);
    for (const o of this.bossHidden) {
      o.model.group.visible = true;
      o.model.crown.visible = o.model.trunk.visible = false;
      o.model.stump.visible = false;
      o.regrowT = 3 + Math.random() * 5;
    }
    this.bossHidden = [];
  }

  // ---------- Tormenta ----------
  private updateStorm(dt: number) {
    const S = BALANCE.storm;
    const on = this.stormT > 0;
    if (GameState.data.tutorialStep >= 5) {
      if (on) {
        this.stormT -= dt;
        // el viento tira árboles de a uno (cerca del jugador, para que se vean)
        this.stormFellCd -= dt;
        if (this.stormDown > 0 && this.stormFellCd <= 0) {
          this.stormFellCd = S.lastsSeconds / (S.treesDown + 1);
          const pool = this.trees.filter((t) => t.alive && t.growT >= 1 && this.treeOpen(t) && !t.boss && t.golden <= 0 && !t.claimed);
          pool.sort((a, b) => dist2D(a.pos, this.player.pos) - dist2D(b.pos, this.player.pos));
          const t = pool[Math.floor(Math.random() * Math.min(8, pool.length))];
          if (t) {
            this.stormDown--;
            const a = Math.random() * Math.PI * 2;
            this.fellTree(t, new THREE.Vector3(t.pos.x + Math.cos(a), 0, t.pos.z + Math.sin(a)));
            this.flash = 1;
          }
        }
        if (Math.random() < dt * 0.25) this.flash = 1;
        if (this.stormT <= 0) Bridge.hud?.banner(tr().stormEnd);
      } else {
        this.stormCd -= dt;
        if (this.stormCd <= 0) {
          this.stormCd = S.everySeconds;
          this.stormT = S.lastsSeconds;
          this.stormDown = S.treesDown;
          this.stormFellCd = 1.5;
          Sound.treeFall();
          Bridge.hud?.banner(tr().stormStart);
        }
      }
    }
    // luz: se oscurece de a poco, con relámpagos
    const want = this.stormT > 0 ? 1 : 0;
    this.dark += (want - this.dark) * Math.min(1, dt * 1.5);
    this.flash = Math.max(0, this.flash - dt * 4);
    const k = this.dark * S.darken;
    this.hemi.intensity = 1.4 * (1 - k) + this.flash * 1.2;
    this.sun.intensity = 2.2 * (1 - k * 1.4) + this.flash * 1.5;
    (this.scene.background as THREE.Color).copy(this.bgBase).lerp(new THREE.Color(0x2c3440), k * 1.2);
    this.updateRain(dt);
  }
  /** Lluvia: rayitas que caen alrededor de la cámara. */
  private updateRain(dt: number) {
    const N = 260;
    if (this.dark < 0.03) {
      if (this.rain) this.rain.visible = false;
      return;
    }
    if (!this.rain) {
      const pos = new Float32Array(N * 6);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xbfd6f0, transparent: true, opacity: 0.6 }));
      this.rain.frustumCulled = false;
      for (let i = 0; i < N; i++) pos[i * 6 + 1] = -1; // arrancan "abajo" para repartirse
      this.scene.add(this.rain);
    }
    this.rain.visible = true;
    (this.rain.material as THREE.LineBasicMaterial).opacity = 0.6 * this.dark;
    const attr = this.rain.geometry.getAttribute('position') as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    const c = this.camTarget;
    for (let i = 0; i < N; i++) {
      const o = i * 6;
      let y = a[o + 1] - dt * 22;
      if (y < 0) {
        a[o] = c.x + (Math.random() - 0.5) * 40;
        a[o + 2] = c.z + (Math.random() - 0.5) * 40;
        y = 4 + Math.random() * 14;
      }
      a[o + 1] = y;
      a[o + 3] = a[o] + 0.25;
      a[o + 4] = y + 0.9;
      a[o + 5] = a[o + 2] + 0.25;
    }
    attr.needsUpdate = true;
  }

  /** La mueblería tiene prioridad sobre los camiones para llevarse tablones. */
  private furnHungry() {
    if (GameState.data.levels.furniture <= 0 || this.exportItems.length >= 26 || this.orderHolds()) return false;
    return this.furnBuf.length + this.plankOut.length < BALANCE.upgrades.furniture.planksPerItem * 2;
  }

  private spawnProduct(mesh: THREE.Group, x: number, v: number, kind?: 'furniture' | 'paper') {
    mesh.position.set(x, 0.5, LAYOUT.exportZ);
    this.world.add(mesh);
    this.exportItems.push({ mesh, x, v, kind });
    this.pop(mesh);
  }

  private addTruck(bay: number, model: number, animate: boolean) {
    const t = M.makeTruck(model);
    const z = LAYOUT.bays[bay];
    const parkX = LAYOUT.truckRear + t.length / 2;
    t.group.position.set(parkX, 0, z);
    this.world.add(t.group);
    const truck: Truck = {
      bay,
      z,
      group: t.group,
      cargo: t.cargo,
      length: t.length,
      model,
      state: 'load',
      load: 0,
      loadV: 0,
      loadCd: 0,
      idleT: 0,
      tripT: 0,
      tripDur: truckTripSeconds(GameState.data.levels.truck),
      parkX,
      label: this.label('wlabel'),
    };
    this.trucks.push(truck);
    if (animate) this.pop(t.group);
  }

  private replaceTruckModel(tr: Truck, model: number) {
    this.world.remove(tr.group);
    disposeTree(tr.group);
    const t = M.makeTruck(model);
    tr.group = t.group;
    tr.cargo = t.cargo;
    tr.length = t.length;
    tr.model = model;
    tr.parkX = LAYOUT.truckRear + t.length / 2;
    t.group.position.set(tr.parkX, 0, tr.z);
    this.world.add(t.group);
    this.pop(t.group);
  }

  /** Piso del predio y edificios extra según la etapa de la empresa. */
  private buildDecor() {
    this.world.remove(this.decor);
    disposeTree(this.decor);
    this.decor = new THREE.Group();
    const st = this.stage;
    const lotColor = [0xc9b58f, 0xd2c7ad, 0xdcd6c8, 0xe4e0d6][st];
    const lotW = 23 + st * 2;
    const lot = M.box(lotW, 0.03, 13 + st, lotColor, -5.6 + lotW / 2, 0, -0.6 - st * 0.5);
    lot.castShadow = false;
    this.decor.add(lot);
    if (st >= 1) {
      const office = M.makeOffice();
      office.position.set(1.2, 0, -6.6);
      this.decor.add(office);
      // cerco
      for (let x = -4.4; x < 17; x += 1.2) this.decor.add(M.box(0.1, 0.7, 0.1, M.C.steel, x, 0, -8.4));
      this.decor.add(M.box(21.4, 0.06, 0.06, M.C.steel, 6.3, 0.6, -8.4));
    }
    if (st >= 2) {
      const crane = M.makeCrane();
      crane.position.set(10.5, 0, -7.4);
      crane.rotation.y = 0.6;
      this.decor.add(crane);
      const office2 = M.makeOffice();
      office2.scale.set(1.3, 1.6, 1.2);
      office2.position.set(-2.6, 0, -6.8);
      this.decor.add(office2);
    }
    if (st >= 3) {
      const cols = [M.C.red, M.C.blue, M.C.green, M.C.yellow, 0xf07a1a];
      for (let i = 0; i < 9; i++) {
        const c = M.makeContainer(cols[i % cols.length]);
        c.position.set(18 + (i % 3) * 2.9, Math.floor(i / 3) * 1.12, -8.3 + (i % 2) * 0.1);
        this.decor.add(c);
      }
      for (let i = 0; i < 4; i++) {
        this.decor.add(M.cyl(0.05, 3.5, M.C.steel, -4 + i * 2.2, 0, 4.0));
        this.decor.add(M.box(0.8, 0.5, 0.03, cols[i], -3.6 + i * 2.2, 2.9, 4.0));
      }
    }
    this.world.add(this.decor);
  }

  private label(cls: string) {
    const el = document.createElement('div');
    el.className = cls;
    this.labelsRoot.appendChild(el);
    return el;
  }

  // =====================================================================
  //  Cámara
  // =====================================================================
  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    const aspect = w / h;
    // la cámara se aleja a medida que crece la empresa y se abren zonas
    const zoom = 1 + this.stage * 0.07 + GameState.data.zones * 0.12;
    let tall = (aspect < 1 ? LAYOUT.camUnitsTallPortrait : LAYOUT.camUnitsTall) * zoom;
    // Pantallas bajitas (celular acostado): acercar la cámara para que los cuadros
    // y el leñador no queden diminutos (al menos LAYOUT.camMinPxPerUnit píxeles por unidad).
    // Al crecer la empresa igual se aleja un poco (la mitad que en compu).
    const maxTall = (h / LAYOUT.camMinPxPerUnit) * (1 + (zoom - 1) * 0.5);
    tall = Math.max(LAYOUT.camMinUnitsTall, Math.min(tall, maxTall));
    // ...pero sin quedarnos cortos de ancho.
    tall = Math.max(tall, LAYOUT.camMinUnitsWide / aspect);
    const sc = this.sun.shadow.camera;
    const ext = Math.max(26, tall * 1.5);
    if (sc.right !== ext) {
      sc.left = sc.bottom = -ext;
      sc.right = sc.top = ext;
      sc.far = 90 + ext;
      sc.updateProjectionMatrix();
    }
    this.camera.top = tall / 2;
    this.camera.bottom = -tall / 2;
    this.camera.left = (-tall * aspect) / 2;
    this.camera.right = (tall * aspect) / 2;
    this.camera.updateProjectionMatrix();
  }

  private updateCamera(dt: number) {
    this.camTarget.lerp(this.player.pos, 1 - Math.exp(-dt * 5));
    const off = new THREE.Vector3(30, 34, 30);
    this.camera.position.copy(this.camTarget).add(off);
    this.camera.lookAt(this.camTarget);
    this.sun.position.copy(this.camTarget).add(new THREE.Vector3(-10, 18, 8));
    this.sun.target.position.copy(this.camTarget);
  }

  // =====================================================================
  //  Bucle principal
  // =====================================================================
  private frame() {
    const raw = this.clock.getDelta();
    const dt = Math.min(0.1, raw);
    this.adaptQuality(raw);
    if (!this.paused) this.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
  }

  /**
   * Si el aparato no llega a QUALITY.targetFps, baja la resolución de a un escalón
   * (y como último recurso apaga las sombras). Nunca la vuelve a subir, para no titilar.
   */
  private adaptQuality(raw: number) {
    if (document.hidden || raw > 0.5) return; // pestaña oculta o pausa larga: no cuenta
    this.fpsFrames++;
    this.fpsTime += raw;
    if (this.fpsTime < QUALITY.sampleSeconds) return;
    const fps = this.fpsFrames / this.fpsTime;
    this.fpsFrames = 0;
    this.fpsTime = 0;
    if (fps >= QUALITY.targetFps) return;
    if (this.pixelRatio > this.q.minPixelRatio + 0.01) {
      this.pixelRatio = Math.max(this.q.minPixelRatio, this.pixelRatio - QUALITY.pixelRatioStep);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.resize();
    } else if (fps < QUALITY.dropShadowsBelowFps && this.renderer.shadowMap.enabled) {
      this.renderer.shadowMap.enabled = false;
      this.sun.castShadow = false;
    }
  }

  /** Para pruebas: estado de la calidad gráfica. */
  get qualityInfo() {
    return { handheld: this.handheld, pixelRatio: this.pixelRatio, shadows: this.renderer.shadowMap.enabled };
  }

  private update(dt: number) {
    this.time += dt;
    this.updatePlayer(dt);
    for (const h of this.helpers) this.updateHelper(h, dt);
    this.updateTrees(dt);
    this.updateLogs(dt);
    this.updateHarvester(dt);
    this.updateBelts(dt);
    this.updateMill(dt);
    this.updateTrucks(dt);
    this.updateChain(dt);
    this.updateOrder(dt);
    this.updateGolden(dt);
    this.updateBoss(dt);
    this.updateStorm(dt);
    this.updatePads(dt);
    this.updateFx(dt);
    this.updateGuide();
    GameState.trackActive(dt);
    this.saveT += dt;
    if (this.saveT >= BALANCE.save.autosaveSeconds) {
      this.saveT = 0;
      GameState.save();
    }
  }

  // ---------- Jugador ----------
  private updatePlayer(dt: number) {
    const p = this.player;
    let jx = Bridge.joystick?.x ?? 0;
    let jy = Bridge.joystick?.y ?? 0;
    const k = this.keys;
    if (k.has('a') || k.has('arrowleft')) jx -= 1;
    if (k.has('d') || k.has('arrowright')) jx += 1;
    if (k.has('w') || k.has('arrowup')) jy -= 1;
    if (k.has('s') || k.has('arrowdown')) jy += 1;
    const mag = Math.hypot(jx, jy);
    if (mag > 1) {
      jx /= mag;
      jy /= mag;
    }
    const dir = tmp.set(0, 0, 0).addScaledVector(SCREEN_RIGHT, jx).addScaledVector(SCREEN_DOWN, jy);
    const speed = BALANCE.player.speed * PX * this.speedMult() * cartSpeed(GameState.data.levels.cart);
    p.moving = dir.lengthSq() > 0.01;
    if (p.moving) {
      p.pos.addScaledVector(dir, speed * dt);
      p.m.group.rotation.y = Math.atan2(dir.x, dir.z);
    }
    this.collide(p.pos);
    this.collectCash();

    const cap = this.playerCap();
    // la racha se corta si dejás de talar un rato
    if (this.streakN > 0 && this.time - this.lastHitT > BALANCE.streak.windowSeconds) this.streakN = 0;
    // Talar el árbol más cercano (automático)
    p.swingCd -= dt;
    const tree = this.nearestTree(p.pos, BALANCE.player.chopRange * PX + 0.5);
    if (tree && p.swingCd <= 0) {
      this.faceTo(p, tree.pos);
      this.hitTree(tree, axeDamage(GameState.data.levels.axe) * this.dmgMult(), p);
      p.swingCd = axeSwingSeconds(GameState.data.levels.axe);
    }

    // Imán de troncos
    if (p.carry < cap) {
      for (const l of this.logs) {
        if (l.dropT < 1 || l.flyTo) continue;
        if (dist2D(l.pos, p.pos) < BALANCE.player.pickupRange * PX) {
          if (p.carry + this.flyingTo(p) >= cap) break;
          l.flyTo = p;
          l.flyT = 0;
        }
      }
    }

    // Entregar en la cinta (en el aro más cercano)
    p.depositCd -= dt;
    const nr = this.nearestRing(p.pos);
    if (p.carry > 0 && nr.d < 1.5 && p.depositCd <= 0) {
      p.carry--;
      p.depositCd = 0.06;
      this.depositAt(nr.ring, p.carryV.pop() ?? 1);
      Sound.deposit();
      if (GameState.data.tutorialStep === 2) this.setTutorial(3);
    }
    if (GameState.data.tutorialStep === 1 && p.carry > 0) this.setTutorial(2);

    this.animateWorker(p, dt);
    if (p.label) {
      p.label.textContent = p.carry >= cap ? `🪵 ${p.carry}/${cap} ${tr().full}` : `🪵 ${p.carry}/${cap}`;
      p.label.classList.toggle('full', p.carry >= cap);
      p.label.style.display = p.carry > 0 ? '' : 'none';
    }
  }

  manualSwing() {
    const p = this.player;
    if (!p || this.paused) return;
    const tree = this.nearestTree(p.pos, BALANCE.player.chopRange * PX + 0.9);
    if (tree && p.swingCd < axeSwingSeconds(GameState.data.levels.axe) * 0.5) p.swingCd = 0;
  }

  private flyingTo(w: Worker) {
    let n = 0;
    for (const l of this.logs) if (l.flyTo === w) n++;
    return n;
  }

  private faceTo(w: Worker, pos: THREE.Vector3) {
    w.m.group.rotation.y = Math.atan2(pos.x - w.pos.x, pos.z - w.pos.z);
  }

  /** Empuja fuera de edificios y troncos de árbol, y dentro del mapa. */
  private collide(pos: THREE.Vector3) {
    // dentro de algún lugar caminable (predio o zona abierta)
    let bx = pos.x;
    let bz = pos.z;
    let bd = Infinity;
    for (const r of this.walk) {
      const cx = Math.min(r.x1, Math.max(r.x0, pos.x));
      const cz = Math.min(r.z1, Math.max(r.z0, pos.z));
      const d = Math.hypot(cx - pos.x, cz - pos.z);
      if (d < bd) {
        bd = d;
        bx = cx;
        bz = cz;
        if (d === 0) break;
      }
    }
    pos.x = bx;
    pos.z = bz;
    const rects = [
      { x0: LAYOUT.millLeft, x1: this.millRight, z0: -this.millDepth / 2, z1: this.millDepth / 2 },
      { x0: LAYOUT.yardLeft, x1: LAYOUT.yardLeft + this.yard.w, z0: -this.yard.d / 2, z1: this.yard.d / 2 },
    ];
    const lvc = GameState.data.levels;
    if (lvc.furniture > 0) {
      const ft = chainTier(lvc.furniture);
      const half = (3.4 + ft * 0.6) / 2;
      rects.push({ x0: LAYOUT.furnX - half, x1: LAYOUT.furnX + half + (ft >= 3 ? 1.6 : 0), z0: LAYOUT.bldZ - 1.5, z1: LAYOUT.bldZ + 1.5 });
    }
    if (lvc.paper > 0) {
      const half = (3.2 + chainTier(lvc.paper) * 0.5) / 2;
      rects.push({ x0: LAYOUT.paperX - half, x1: LAYOUT.paperX + half, z0: LAYOUT.bldZ - 1.5, z1: LAYOUT.bldZ + 1.5 });
    }
    for (const t of this.trucks) {
      if (t.state === 'load') rects.push({ x0: t.parkX - t.length / 2 - 0.2, x1: t.parkX + t.length / 2 + 1.3, z0: t.z - 0.75, z1: t.z + 0.75 });
    }
    const r = 0.35;
    for (const q of rects) {
      if (pos.x > q.x0 - r && pos.x < q.x1 + r && pos.z > q.z0 - r && pos.z < q.z1 + r) {
        const dl = pos.x - (q.x0 - r);
        const dr = q.x1 + r - pos.x;
        const dn = pos.z - (q.z0 - r);
        const ds = q.z1 + r - pos.z;
        const m = Math.min(dl, dr, dn, ds);
        if (m === dl) pos.x = q.x0 - r;
        else if (m === dr) pos.x = q.x1 + r;
        else if (m === dn) pos.z = q.z0 - r;
        else pos.z = q.z1 + r;
      }
    }
    for (const t of this.trees) {
      if (!t.alive && t.fallT < 0) continue;
      const dx = pos.x - t.pos.x;
      const dz = pos.z - t.pos.z;
      const d = Math.hypot(dx, dz);
      const rr = t.boss ? 1.1 : 0.6;
      if (d < rr && d > 0.0001) {
        pos.x = t.pos.x + (dx / d) * rr;
        pos.z = t.pos.z + (dz / d) * rr;
      }
    }
  }

  private animateWorker(w: Worker, dt: number) {
    w.m.group.position.set(w.pos.x, 0, w.pos.z);
    if (w.quad) {
      // arriba del cuatriciclo: piernas quietas, ruedas girando
      const base = 0.34;
      w.m.legL.rotation.x = w.m.legR.rotation.x = -0.5;
      w.m.body.position.y = base + (w.moving ? Math.abs(Math.sin(this.time * 18)) * 0.03 : 0);
      if (w.moving) for (const wh of w.quad.wheels) wh.rotation.x += dt * 14;
    } else if (w.moving) {
      w.walk += dt * 12;
      const s = Math.sin(w.walk);
      w.m.legL.rotation.x = s * 0.6;
      w.m.legR.rotation.x = -s * 0.6;
      w.m.body.position.y = Math.abs(Math.cos(w.walk)) * 0.06;
    } else {
      w.m.legL.rotation.x *= 0.8;
      w.m.legR.rotation.x *= 0.8;
      w.m.body.position.y *= 0.8;
    }
    if (w.swingAnim > 0) {
      w.swingAnim = Math.max(0, w.swingAnim - dt / 0.22);
      w.m.toolHolder.rotation.x = -Math.sin(w.swingAnim * Math.PI) * 1.5;
    } else {
      w.m.toolHolder.rotation.x = 0;
    }
    // Pila de troncos en la espalda: 2 columnas
    while (w.backLogs.length < w.carry) {
      const l = M.makeLog(0.75);
      const i = w.backLogs.length;
      l.scale.setScalar(0.85);
      l.position.set(((i % 2) - 0.5) * 0.3, Math.floor(i / 2) * 0.27, 0);
      l.rotation.y = Math.PI / 2;
      w.m.back.add(l);
      w.backLogs.push(l);
    }
    while (w.backLogs.length > w.carry) {
      const l = w.backLogs.pop()!;
      w.m.back.remove(l);
    }
  }

  // ---------- Ayudantes ----------
  private updateHelper(h: Worker, dt: number) {
    const hb = BALANCE.upgrades.helpers;
    const axeLv = GameState.data.levels.axe;
    const cap = hb.carry + toolTier(axeLv) * BALANCE.player.carryPerToolTier;
    const speed = hb.speed * PX * this.speedMult();
    const range = BALANCE.player.chopRange * PX + 0.3;
    let goal: THREE.Vector3 | null = null;
    h.swingCd -= dt;
    h.depositCd -= dt;

    switch (h.state) {
      case 'idle': {
        if (h.carry >= cap) {
          h.state = 'toBelt';
          break;
        }
        // cada ayudante trabaja en una zona: se reparten empezando por la madera más cara
        const open = GameState.data.zones;
        const idx = Math.max(0, this.helpers.indexOf(h));
        const myZone = open - (idx % (open + 1));
        let best: TreeObj | null = null;
        let bd = Infinity;
        for (const pass of [0, 1]) {
          for (const t of this.trees) {
            if (!t.alive || t.claimed || t.growT < 1 || !this.treeOpen(t) || t.golden > 0 || t.boss) continue; // el dorado y el gigante son para el jugador
            if (pass === 0 && t.zone !== myZone) continue;
            const d = dist2D(t.pos, h.pos);
            if (d < bd) {
              bd = d;
              best = t;
            }
          }
          if (best) break;
        }
        if (best) {
          best.claimed = true;
          h.tree = best;
          h.state = 'toTree';
        } else if (h.carry > 0) h.state = 'toBelt';
        break;
      }
      case 'toTree': {
        const t = h.tree;
        if (!t || !t.alive) {
          if (t) t.claimed = false;
          h.tree = null;
          h.state = 'idle';
          break;
        }
        if (dist2D(t.pos, h.pos) <= range) h.state = 'chop';
        else goal = t.pos;
        break;
      }
      case 'chop': {
        const t = h.tree;
        if (!t || !t.alive) {
          if (t) {
            t.claimed = false;
            h.collectAt.copy(t.pos);
          }
          h.tree = null;
          h.state = 'collect';
          break;
        }
        this.faceTo(h, t.pos);
        if (h.swingCd <= 0) {
          const swing = hb.swingSeconds * (axeSwingSeconds(axeLv) / axeSwingSeconds(0));
          h.swingCd = swing;
          const fell = this.hitTree(t, axeDamage(axeLv) * hb.damageFactor * this.dmgMult(), h);
          if (fell) {
            t.claimed = false;
            h.collectAt.copy(t.pos);
            h.tree = null;
            h.state = 'collect';
          }
        }
        break;
      }
      case 'collect': {
        if (h.carry + this.flyingTo(h) >= cap) {
          h.state = 'toBelt';
          break;
        }
        let best: GroundLog | null = null;
        let bd = Infinity;
        for (const l of this.logs) {
          if (l.flyTo || dist2D(l.to, h.collectAt) > 4) continue;
          const d = dist2D(l.to, h.pos);
          if (d < bd) {
            bd = d;
            best = l;
          }
        }
        if (!best) {
          if (this.flyingTo(h) === 0) h.state = h.carry > 0 ? 'toBelt' : 'idle';
          break;
        }
        if (bd < 0.9 && best.dropT >= 1) {
          best.flyTo = h;
          best.flyT = 0;
        } else goal = best.to;
        break;
      }
      case 'toBelt': {
        const { ring } = this.nearestRing(h.pos);
        const dp = ring.mesh.position;
        if (dist2D(dp, h.pos) < 1.2) {
          if (h.carry > 0 && h.depositCd <= 0) {
            h.carry--;
            h.depositCd = 0.08;
            this.depositAt(ring, h.carryV.pop() ?? 1);
          }
          if (h.carry === 0 && this.flyingTo(h) === 0) h.state = 'idle';
        } else goal = dp;
        break;
      }
    }

    h.moving = false;
    if (goal) {
      const dx = goal.x - h.pos.x;
      const dz = goal.z - h.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.05) {
        const step = Math.min(d, speed * dt);
        h.pos.x += (dx / d) * step;
        h.pos.z += (dz / d) * step;
        h.m.group.rotation.y = Math.atan2(dx, dz);
        h.moving = true;
      }
    }
    this.animateWorker(h, dt);
  }

  // ---------- Árboles ----------
  private nearestTree(pos: THREE.Vector3, range: number) {
    let best: TreeObj | null = null;
    let bd = range;
    for (const t of this.trees) {
      if (!t.alive || t.growT < 1 || !this.treeOpen(t)) continue;
      const d = dist2D(t.pos, pos);
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    return best;
  }

  /** Golpea un árbol. Devuelve true si se cayó. */
  private hitTree(t: TreeObj, dmg: number, by: Worker) {
    by.swingAnim = 1;
    t.hp -= dmg;
    t.shake = 1;
    if (!by.helper) this.lastHitT = this.time;
    if (!by.helper || dist2D(by.pos, this.player.pos) < 8) Sound.chop();
    this.dust(new THREE.Vector3(t.pos.x, 0.8, t.pos.z), M.C.woodEnd, 4);
    if (t.hp <= 0) {
      if (by.helper) this.fellTree(t, by.pos);
      else {
        // talado a mano: vale más, y suma a la racha
        this.streakN++;
        const mult = this.handMadeMult() * streakMult(this.streakN);
        if (t.golden > 0) GameState.track('golden');
        this.fellTree(t, by.pos, undefined, mult);
        GameState.track('chop');
        GameState.track('streak', this.streakN, true);
        this.floatText(`${tr().handMade}${mult.toFixed(1).replace(/\.0$/, '')}`, new THREE.Vector3(t.pos.x, 2.4, t.pos.z));
        if (GameState.data.tutorialStep === 0) this.setTutorial(1);
      }
      return true;
    }
    return false;
  }

  /**
   * Voltea un árbol. Si viene `collect`, los troncos van directo ahí (la taladora);
   * si no, caen al piso.
   */
  private fellTree(t: TreeObj, from: THREE.Vector3, collect?: number[], mult = 1) {
    t.alive = false;
    t.fallT = 0;
    t.regrowT = t.boss ? Infinity : BALANCE.tree.respawnSeconds;
    // cae para el lado contrario al que golpea
    t.model.group.userData.fallDir = Math.atan2(t.pos.x - from.x, t.pos.z - from.z);
    if (dist2D(t.pos, this.player.pos) < 12) Sound.treeFall();
    const goldV = BALANCE.golden.valueMult + GameState.data.perks.goldenValue * BALANCE.perkFx.goldenValue;
    const v = (t.zone ? BALANCE.zones[t.zone - 1].valueMult : 1) * (t.golden > 0 ? goldV : 1) * (t.boss ? BALANCE.boss.valueMult : 1) * mult;
    if (t.boss) this.onBossDown(t);
    if (t.golden > 0) {
      this.setGolden(t, false);
      this.dust(new THREE.Vector3(t.pos.x, 1.5, t.pos.z), 0xffe14d, 16);
      Sound.fanfare();
    }
    const n = t.boss ? BALANCE.boss.logs : BALANCE.tree.logsDropped;
    for (let i = 0; i < n; i++) {
      if (collect) {
        collect.push(v);
        continue;
      }
      const a = Math.random() * Math.PI * 2;
      const r = t.boss ? 1.4 + Math.random() * 2.2 : 0.9 + Math.random() * 0.9;
      const to = new THREE.Vector3(t.pos.x + Math.cos(a) * r, 0.17, t.pos.z + Math.sin(a) * r);
      this.collide(to);
      this.spawnGroundLog(new THREE.Vector3(t.pos.x, 1.2, t.pos.z), to, v);
    }
  }

  private updateTrees(dt: number) {
    for (const t of this.trees) {
      const g = t.model.group;
      if (t.shake > 0) {
        t.shake = Math.max(0, t.shake - dt * 4);
        t.model.crown.rotation.z = Math.sin(t.shake * 25) * 0.08 * t.shake;
      }
      if (t.fallT >= 0) {
        t.fallT += dt;
        const k = Math.min(1, t.fallT / 0.6);
        const dir = (g.userData.fallDir as number) ?? 0;
        // inclinar tronco + copa en la dirección de caída
        const ang = k * k * (Math.PI / 2);
        const axis = new THREE.Vector3(Math.cos(dir), 0, -Math.sin(dir));
        const q = new THREE.Quaternion().setFromAxisAngle(axis, ang);
        t.model.crown.quaternion.copy(q);
        t.model.trunk.quaternion.copy(q);
        t.model.crown.position.set(0, 0.9 * t.scale, 0).applyQuaternion(q);
        t.model.trunk.position.set(0, 0.5 * t.scale, 0).applyQuaternion(q);
        t.model.stump.visible = true;
        if (t.fallT > 0.9) {
          t.fallT = -1;
          t.model.crown.visible = false;
          t.model.trunk.visible = false;
          this.dust(new THREE.Vector3(t.pos.x, 0.4, t.pos.z), 0xffffff, 6);
        }
      } else if (!t.alive) {
        t.regrowT -= dt;
        if (t.regrowT <= 0) {
          t.alive = true;
          t.hp = t.maxHp = treeHp(GameState.data.territory) * t.hpMult;
          t.growT = 0;
          t.model.crown.quaternion.identity();
          t.model.trunk.quaternion.identity();
          t.model.crown.position.set(0, 0.9 * t.scale, 0);
          t.model.trunk.position.set(0, 0.5 * t.scale, 0);
          t.model.crown.visible = true;
          t.model.trunk.visible = true;
          t.model.stump.visible = false;
        }
      }
      if (t.growT < 1) {
        t.growT = Math.min(1, t.growT + dt * 2);
        const s = t.growT < 1 ? Math.sin(t.growT * Math.PI * 0.5) * 1.1 : 1;
        g.scale.setScalar(Math.max(0.01, Math.min(1.1, s)));
        if (t.growT >= 1) g.scale.setScalar(1);
      }
    }
  }

  // ---------- Troncos en el piso ----------
  private spawnGroundLog(from: THREE.Vector3, to: THREE.Vector3, v: number) {
    const mesh = M.makeLog(1.0);
    mesh.rotation.y = Math.random() * Math.PI;
    mesh.position.copy(from);
    this.world.add(mesh);
    this.logs.push({ mesh, pos: from.clone(), from: from.clone(), to, dropT: 0, flyTo: null, flyT: 0, v });
  }

  private updateLogs(dt: number) {
    for (let i = this.logs.length - 1; i >= 0; i--) {
      const l = this.logs[i];
      if (l.flyTo) {
        l.flyT += dt / 0.22;
        const target = tmp.copy(l.flyTo.pos).setY(1.3);
        l.pos.lerp(target, Math.min(1, l.flyT));
        l.mesh.position.copy(l.pos);
        l.mesh.scale.setScalar(1 - Math.min(0.5, l.flyT * 0.5));
        if (l.flyT >= 1) {
          l.flyTo.carry++;
          l.flyTo.carryV.push(l.v);
          if (!l.flyTo.helper) Sound.pickup();
          this.world.remove(l.mesh);
          this.logs.splice(i, 1);
        }
        continue;
      }
      if (l.dropT < 1) {
        l.dropT = Math.min(1, l.dropT + dt / 0.45);
        const k = l.dropT;
        l.pos.lerpVectors(l.from, l.to, k);
        l.pos.y = l.from.y * (1 - k) + l.to.y * k + Math.sin(k * Math.PI) * 1.2;
        l.mesh.position.copy(l.pos);
        l.mesh.rotation.x = k * 4;
        if (k >= 1) l.mesh.rotation.x = 0;
      }
    }
  }

  // ---------- Cinta + taladora ----------
  private spawnBeltLog(v: number) {
    const mesh = M.makeLog(1.0);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(this.beltStartX + 0.3, 0.68, 0);
    this.world.add(mesh);
    this.beltLogs.push({ mesh, x: this.beltStartX + 0.3, v });
  }

  /** Taladora: va al mejor árbol abierto, lo corta, junta los troncos y los deja en el aro más cercano. */
  private updateHarvester(dt: number) {
    for (const hv of this.hvs) this.updateMachine(hv, dt);
  }

  private updateMachine(hv: HarvesterBot, dt: number) {
    const lv = GameState.data.levels.harvester;
    if (lv <= 0) return;
    const cap = harvesterLoad(lv);
    const speed = harvesterSpeed(lv) * PX;
    let goal: THREE.Vector3 | null = null;
    switch (hv.state) {
      case 'seek': {
        if (hv.load.length >= cap) {
          hv.state = 'toRing';
          break;
        }
        let best: TreeObj | null = null;
        let bs = Infinity;
        for (const t of this.trees) {
          if (!t.alive || t.claimed || t.growT < 1 || !this.treeOpen(t) || t.golden > 0 || t.boss) continue;
          const sc = dist2D(t.pos, hv.pos) - t.zone * 10; // prefiere la madera más cara
          if (sc < bs) {
            bs = sc;
            best = t;
          }
        }
        if (best) {
          best.claimed = true;
          hv.tree = best;
          hv.state = 'toTree';
        } else if (hv.load.length) hv.state = 'toRing';
        break;
      }
      case 'toTree': {
        const t = hv.tree;
        if (!t || !t.alive) {
          if (t) t.claimed = false;
          hv.tree = null;
          hv.state = 'seek';
          break;
        }
        if (dist2D(t.pos, hv.pos) < 1.6) {
          hv.state = 'cut';
          hv.t = harvesterInterval(lv);
        } else goal = t.pos;
        break;
      }
      case 'cut': {
        const t = hv.tree;
        if (!t || !t.alive) {
          if (t) t.claimed = false;
          hv.tree = null;
          hv.state = 'seek';
          break;
        }
        hv.t -= dt;
        t.shake = Math.max(t.shake, 0.6);
        if (Math.random() < dt * 10) this.dust(new THREE.Vector3(t.pos.x, 0.6, t.pos.z), M.C.woodEnd, 1);
        hv.group.rotation.y = Math.atan2(-(t.pos.z - hv.pos.z), t.pos.x - hv.pos.x);
        if (hv.t <= 0) {
          t.claimed = false;
          hv.tree = null;
          this.fellTree(t, hv.pos, hv.load);
          hv.state = 'seek';
        }
        break;
      }
      case 'toRing': {
        const { ring, d } = this.nearestRing(hv.pos);
        if (d < 1.3) {
          hv.dumpCd -= dt;
          if (hv.load.length && hv.dumpCd <= 0) {
            hv.dumpCd = 0.07;
            this.depositAt(ring, hv.load.pop()!);
          }
          if (!hv.load.length) hv.state = 'seek';
        } else goal = ring.mesh.position;
        break;
      }
    }
    let moving = false;
    if (goal) {
      const dx = goal.x - hv.pos.x;
      const dz = goal.z - hv.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.05) {
        const step = Math.min(d, speed * dt);
        hv.pos.x += (dx / d) * step;
        hv.pos.z += (dz / d) * step;
        hv.group.rotation.y = Math.atan2(-dz, dx);
        moving = true;
      }
    }
    hv.group.position.set(hv.pos.x, moving || hv.state === 'cut' ? Math.abs(Math.sin(this.time * 9)) * 0.05 : 0, hv.pos.z);
  }

  private updateBelts(dt: number) {
    // Cintas de las zonas -> cinta principal (o a otra cinta de zona)
    for (const f of this.feeders) {
      f.items.sort((a, b) => b.x - a.x);
      let last = Infinity;
      for (const it of f.items) {
        it.x = Math.min(it.x + LAYOUT.beltSpeed * dt, last - 0.45);
        last = it.x;
      }
      while (f.items.length && f.items[0].x >= f.len - 0.01) {
        const it = f.items.shift()!;
        if (f.into) {
          it.x = f.into.at;
          f.into.items.push(it);
          this.placeFeederItem(f.into, it);
        } else {
          it.x = Math.max(f.at, this.beltStartX + 0.3);
          it.mesh.rotation.y = Math.PI / 2;
          it.mesh.position.set(it.x, 0.68, 0);
          this.beltLogs.push(it);
        }
      }
      for (const it of f.items) this.placeFeederItem(f, it);
    }

    // Troncos -> aserradero (se encolan si hay muchos)
    const end = LAYOUT.millLeft - 0.2;
    let lastX = Infinity;
    // los más adelantados primero
    this.beltLogs.sort((a, b) => b.x - a.x);
    for (let i = 0; i < this.beltLogs.length; i++) {
      const b = this.beltLogs[i];
      b.x = Math.min(b.x + LAYOUT.beltSpeed * dt, lastX - 0.45);
      b.mesh.position.x = b.x;
      lastX = b.x;
    }
    while (this.beltLogs.length && this.beltLogs[0].x >= end - 0.01) {
      const b = this.beltLogs.shift()!;
      this.world.remove(b.mesh);
      this.millQ.push(b.v);
      this.syncQueuePile();
    }
    // Tablones -> acopio
    const yEnd = LAYOUT.yardLeft + 0.3;
    for (let i = this.beltPlanks.length - 1; i >= 0; i--) {
      const p = this.beltPlanks[i];
      p.x += LAYOUT.plankBeltSpeed * dt;
      p.mesh.position.x = p.x;
      if (p.x >= yEnd) {
        this.world.remove(p.mesh);
        this.beltPlanks.splice(i, 1);
        this.incoming--;
        this.storageV.push(p.v);
        this.syncYardPlanks();
      }
    }
  }

  /** Pila de troncos esperando en la entrada del aserradero. */
  private syncQueuePile() {
    const want = Math.min(21, this.millQueue);
    const pile = this.queuePile;
    while (pile.children.length < want) {
      const i = pile.children.length;
      // pirámide: filas de 6,5,4,3,2,1
      let row = 0;
      let idx = i;
      let rowSize = 6;
      while (idx >= rowSize) {
        idx -= rowSize;
        row++;
        rowSize--;
      }
      const l = M.makeLog(1.3);
      l.rotation.y = Math.PI / 2;
      l.position.set(0, 0.17 + row * 0.3, (idx - (rowSize - 1) / 2) * 0.35);
      pile.add(l);
    }
    while (pile.children.length > want) pile.remove(pile.children[pile.children.length - 1]);
    // adelante del aserradero (atrás pasa la cinta de los robles)
    pile.position.set(LAYOUT.millLeft - 0.9, 0, this.millDepth / 2 + 1.3);
    pile.rotation.y = Math.PI / 2;
  }

  private syncYardPlanks(rebuild = false) {
    const g = this.yardPlanks;
    if (rebuild) g.clear();
    const { w, d } = this.yard;
    const cols = Math.max(1, Math.floor((w - 0.6) / 1.4));
    const rows = Math.max(1, Math.floor((d - 0.6) / 0.55));
    const stacks = cols * rows;
    const per = 5;
    const want = Math.min(this.storage, 400);
    while (g.children.length < want) {
      const i = g.children.length;
      const stack = Math.floor(i / per) % stacks;
      const layer = Math.floor(i / (per * stacks)) * per + (i % per);
      const c = stack % cols;
      const r = Math.floor(stack / cols);
      const p = M.box(1.2, 0.11, 0.44, M.C.plank, -w / 2 + 0.3 + 0.7 + c * 1.4, 0.07 + layer * 0.12, -d / 2 + 0.3 + 0.27 + r * 0.55);
      g.add(p);
    }
    while (g.children.length > want) g.remove(g.children[g.children.length - 1]);
  }

  // ---------- Aserradero ----------
  private updateMill(dt: number) {
    const lv = GameState.data.levels.saw;
    const cap = storageCapacity(GameState.data.levels.storage);
    for (const m of this.mouths) {
      if (m.busy) {
        m.t -= dt;
        m.blade.rotation.z += dt * 25;
        if (Math.random() < dt * 14) {
          const wp = m.blade.getWorldPosition(new THREE.Vector3());
          this.dust(wp.add(new THREE.Vector3(0, 0, 0.3)), M.C.woodEnd, 1);
        }
        if (m.t <= 0) {
          m.busy = false;
          const plank = M.makePlank();
          plank.position.set(this.millRight + 0.1, 0.55, 0);
          plank.rotation.y = Math.PI / 2;
          this.world.add(plank);
          this.beltPlanks.push({ mesh: plank, x: this.millRight + 0.1, v: m.v });
          if (GameState.data.levels.paper > 0) this.sawdust.push(m.v);
          if (dist2D(this.player.pos, new THREE.Vector3(0, 0, 0)) < 10) Sound.saw();
        }
      } else if (this.millQueue > 0 && this.storage + this.incoming < cap) {
        m.busy = true;
        m.t = sawProcessSeconds(lv);
        m.v = this.millQ.shift() ?? 1;
        this.incoming++;
        this.syncQueuePile();
      } else {
        m.blade.rotation.z += dt * 2;
      }
    }

    // Cuellos de botella
    this.warnStorage = this.storage >= cap;
    // si el acopio está lleno, el problema es el acopio, no la sierra
    this.warnSaw = this.millQueue >= BALANCE.upgrades.saw.queueWarning && !this.warnStorage;
    this.millLabel.textContent = this.warnSaw ? `${tr().sawBusy} · 🪵${this.millQueue}` : this.millQueue > 0 ? `🪵 ${this.millQueue}` : '';
    this.millLabel.classList.toggle('warn', this.warnSaw);
    this.millLabel.style.display = this.millLabel.textContent ? '' : 'none';
    this.yardLabel.textContent = this.warnStorage ? `${tr().storageFull} ${this.storage}/${cap}` : `📦 ${this.storage}/${cap}`;
    this.yardLabel.classList.toggle('warn', this.warnStorage);
  }

  // ---------- Camiones ----------
  private updateTrucks(dt: number) {
    const lv = GameState.data.levels.truck;
    const cap = truckCapacity(lv);
    for (const t of this.trucks) {
      if (t.state === 'load') {
        t.loadCd -= dt;
        let loaded = false;
        if (t.load < cap && this.storage > 0 && !this.orderHolds() && !this.furnHungry() && t.loadCd <= 0) {
          t.load++;
          t.loadV += this.storageV.shift() ?? 1;
          t.loadCd = LAYOUT.loadSeconds;
          loaded = true;
          this.syncYardPlanks();
          this.syncCargo(t);
        }
        if (loaded) t.idleT = 0;
        else if (t.load > 0) t.idleT += dt;
        // Primera venta (guía): el camión sale con poca carga, así la primera plata llega rápido.
        const ob = GameState.data.tutorialStep < 4 ? BALANCE.onboarding : null;
        const full = t.load >= (ob ? Math.min(cap, ob.firstLoadPlanks) : cap);
        const idleMax = ob ? ob.firstIdleDepartSeconds : BALANCE.upgrades.truck.idleDepartSeconds;
        if (full || (t.load > 0 && t.idleT >= idleMax)) this.dispatch(t);
        if (t.load === 0 && t.model !== truckModel(lv)) this.replaceTruckModel(t, truckModel(lv));
        t.label.textContent = `🚚 ${t.load}/${cap}`;
        t.label.style.display = '';
      } else {
        t.tripT += dt;
        const k = t.tripT / t.tripDur;
        const far = LAYOUT.roadEnd + 4;
        let x: number;
        if (k < 0.35) {
          const e = k / 0.35;
          x = t.parkX + (far - t.parkX) * e * e;
        } else if (k < 0.65) {
          x = far;
        } else {
          const e = Math.min(1, (k - 0.65) / 0.35);
          x = far + (t.parkX - far) * (1 - (1 - e) * (1 - e));
        }
        t.group.position.x = x;
        t.group.visible = x < far - 0.5;
        t.label.style.display = 'none';
        if (k >= 1) {
          t.state = 'load';
          t.group.position.x = t.parkX;
          t.group.visible = true;
          const value = t.loadV * plankValue(GameState.data.territory, GameState.data.levels.saw) * GameState.saleMult;
          t.load = 0;
          t.loadV = 0;
          this.syncCargo(t);
          if (GameState.data.tutorialStep < 4) {
            // Primera venta: la plata va directo al bolsillo, con festejo (sin caminar hasta la pila).
            this.incomeBy.camiones = (this.incomeBy.camiones ?? 0) + value;
            GameState.addGold(value);
            this.setTutorial(4);
            Sound.fanfare();
            Bridge.hud?.banner(`🎉 ${tr().firstSale} +${fmt(value)} 🪙`);
            this.dust(new THREE.Vector3(t.parkX, 1.2, t.z), 0xffe14d, 18);
          } else {
            this.addCash('yard', value, 'camiones');
            Sound.coin();
          }
          this.floatText(`+${fmt(value)} 🪙`, new THREE.Vector3(t.parkX, 2.5, t.z));
        }
      }
    }
  }

  private dispatch(t: Truck) {
    if (t.state !== 'load' || t.load === 0) return;
    t.state = 'trip';
    t.tripT = 0;
    t.idleT = 0;
    t.tripDur = truckTripSeconds(GameState.data.levels.truck) * (GameState.data.tutorialStep < 4 ? BALANCE.onboarding.firstTripMult : 1);
    Sound.horn();
  }

  private syncCargo(t: Truck) {
    const g = t.cargo;
    const perRow = [2, 3, 4, 5][t.model] ?? 4;
    while (g.children.length < t.load) {
      const i = g.children.length;
      const col = i % perRow;
      const layer = Math.floor(i / perRow);
      const p = M.box(1.0, 0.11, 0.36, M.C.plank, -t.length / 2 + 0.6 + col * 1.05, layer * 0.12, ((layer % 2) - 0.5) * 0.4);
      g.add(p);
    }
    while (g.children.length > t.load) g.remove(g.children[g.children.length - 1]);
  }

  // ---------- Cuadros de compra ----------
  /** Jugador nuevo = todavía no vendió ninguna empresa: los cuadros aparecen de a uno. */
  private get freshPlayer() {
    const d = GameState.data;
    return d.sales === 0 && d.territory === 0;
  }
  /** ¿Este cuadro ya apareció? (los veteranos ven todos) */
  private padRevealed(id: Pad['id']): boolean {
    const d = GameState.data;
    if (!this.freshPlayer) return true;
    if (id !== 'zone' && id !== 'send' && d.levels[id] > 0) return true;
    if (id === 'zone' && d.zones > 0) return true;
    return d.revealed.includes(id);
  }
  /** Primer minuto limpio: hace aparecer el próximo cuadro (uno por vez) cuando casi te alcanza la plata. */
  private revealPads(dt: number) {
    if (!this.freshPlayer) return;
    this.revealCd = Math.max(0, this.revealCd - dt);
    if (this.revealCd > 0) return;
    const d = GameState.data;
    const F = BALANCE.firstMinute;
    const shownCount = this.pads.filter((pd) => this.padRevealed(pd.id)).length;
    let best: Pad | null = null;
    let bestCost = Infinity;
    for (const pd of this.pads) {
      if (this.padRevealed(pd.id) || !this.chainShown(pd.id)) continue;
      let cost: number;
      if (pd.id === 'send') {
        if (shownCount < F.sendPadAfter || d.tutorialStep < 5) continue;
        cost = 0;
      } else if (pd.id === 'zone') {
        const zc = GameState.nextZoneCost;
        if (zc === null) continue;
        cost = zc;
      } else {
        if (GameState.isMaxed(pd.id)) continue;
        cost = GameState.costOf(pd.id);
      }
      // aparece si casi te alcanza, o si la guía lo está pidiendo (cuello de botella)
      if (!pd.warn && d.gold < cost * F.revealFraction) continue;
      if (cost < bestCost) {
        bestCost = cost;
        best = pd;
      }
    }
    if (!best) return;
    d.revealed.push(best.id);
    GameState.save();
    this.revealCd = F.revealGapSeconds;
    best.bump = 1;
    best.pad.mesh.visible = true;
    Sound.coin();
    this.floatText(tr().newPad, new THREE.Vector3(best.x, 1.6, best.z));
    for (const c of [0xffe14d, 0xffffff]) this.dust(new THREE.Vector3(best.x, 0.6, best.z), c, 8);
  }
  /** La cadena de producción aparece de a un edificio: mueblería -> puerto -> papelera. */
  private chainShown(id: Pad['id']) {
    const L0 = GameState.data.levels;
    return id === 'port' ? L0.furniture > 0 : id === 'paper' ? L0.port > 0 : id === 'cart' ? L0.cart === 0 : true;
  }

  private updatePads(dt: number) {
    const gold = GameState.data.gold;
    this.revealPads(dt);
    for (const pd of this.pads) {
      if (pd.id === 'zone' || pd.id === 'send') {
        pd.pad.mesh.visible = this.padRevealed(pd.id);
        if (!pd.pad.mesh.visible) continue;
      }
      const inside = Math.abs(this.player.pos.x - pd.x) < 1.15 && Math.abs(this.player.pos.z - pd.z) < 1.15;
      pd.bump = Math.max(0, pd.bump - dt * 3);
      const s = 1 + (inside ? 0.06 : 0) + Math.sin(pd.bump * Math.PI) * 0.18;
      pd.pad.mesh.scale.setScalar(s);

      if (pd.id === 'zone') {
        const zi = GameState.data.zones;
        const zprice = GameState.nextZoneCost;
        if (zprice === null) continue;
        if (inside) {
          const want = Math.min(zprice - pd.paid, (zprice / BALANCE.pads.secondsToFill) * dt, GameState.data.gold);
          if (want > 0) {
            pd.paid += want;
            GameState.spendGold(want);
            if (Math.random() < dt * 12) Sound.pickup();
          }
          if (pd.paid >= zprice - 0.001) {
            pd.paid = 0;
            GameState.unlockZone();
            GameState.track('zone');
            this.zoneUnlockPending = true;
          }
        }
        pd.inside = inside;
        const z = BALANCE.zones[zi];
        const afford = gold + pd.paid >= zprice;
        pd.pad.draw(
          `🔓${z.icon}`,
          tr().unlock,
          `${zoneName(zi)} · ${tr().woodX(String(z.valueMult))}`,
          `🪙 ${fmt(zprice - pd.paid)}`,
          afford ? '#5be35b' : '#ffd24d',
          pd.paid / zprice,
          false,
        );
        continue;
      }
      if (pd.id === 'send') {
        if (inside && !this.sendInside) {
          let any = false;
          for (const t of this.trucks) {
            if (t.state === 'load' && t.load > 0) {
              this.dispatch(t);
              any = true;
            }
          }
          if (any) pd.bump = 1;
          else Sound.error();
        }
        this.sendInside = inside;
        const loading = this.trucks.some((t) => t.state === 'load' && t.load > 0);
        pd.pad.draw('🚚', tr().send, tr().sendSub, '', loading ? '#ffe14d' : '#ffffff', 0, false);
        continue;
      }

      const id = pd.id;
      const lvl = GameState.data.levels[id];
      const shown = this.chainShown(id) && this.padRevealed(id);
      pd.pad.mesh.visible = shown;
      if (!shown) continue;
      const u = BALANCE.upgrades[id];
      const maxed = GameState.isMaxed(id);
      const price = maxed ? 0 : GameState.costOf(id);
      if (inside && !maxed) {
        const want = Math.min(price - pd.paid, (price / BALANCE.pads.secondsToFill) * dt, GameState.data.gold);
        if (want > 0) {
          pd.paid += want;
          GameState.spendGold(want);
          if (Math.random() < dt * 12) Sound.pickup();
        }
        if (pd.paid >= price - 0.001) {
          pd.paid = 0;
          GameState.levelUp(id);
          GameState.track('upgrades');
          Sound.upgrade();
          pd.bump = 1;
          this.applyUpgrades();
          this.floatText(tr().upgraded, new THREE.Vector3(pd.x, 1.5, pd.z));
          if (GameState.data.tutorialStep === 4) {
            // Primera mejora: festejo grande
            this.setTutorial(5);
            Sound.fanfare();
            Bridge.hud?.banner(`🎉 ${tr().firstUpgrade}`);
            for (const c of [0xffe14d, 0x46b04c, 0xe8543a, 0x4aa3e8]) this.dust(new THREE.Vector3(pd.x, 1, pd.z), c, 8);
          }
        }
      }
      pd.inside = inside;
      pd.warn =
        (id === 'saw' && this.warnSaw) ||
        ((id === 'storage' || id === 'truck') && this.warnStorage) ||
        (id === 'port' && (this.warnDock || (lvl === 0 && this.exportItems.length > 4)));

      let name: string = upgradeName(id);
      let icon: string = u.icon;
      if (id === 'axe') {
        const tier = BALANCE.upgrades.axe.tiers[toolTier(lvl)];
        name = toolName(toolTier(lvl));
        icon = tier.icon;
      }
      const isNew = (id === 'harvester' || id === 'helpers' || CHAIN_IDS.includes(id)) && lvl === 0;
      const verb = CHAIN_IDS.includes(id) ? tr().build : tr().buy;
      const title = isNew ? `${verb} ${name}` : `${name} ${tr().lv} ${lvl}`;
      const sub = maxed ? tr().maxLevel : effectText(id, lvl + 1);
      const afford = !maxed && gold + pd.paid >= price;
      const cost = maxed ? 'MAX' : `🪙 ${fmt(price - pd.paid)}`;
      const border = pd.warn ? '#ff5a4a' : afford ? '#5be35b' : '#ffffff';
      pd.pad.draw(icon, title, sub, cost, border, maxed ? 0 : pd.paid / price, pd.warn);
      pd.pad.mesh.position.y = 0.05 + (pd.warn ? Math.abs(Math.sin(this.time * 5)) * 0.08 : 0);
    }
    if (this.zoneUnlockPending) {
      this.zoneUnlockPending = false;
      this.onZoneUnlocked();
    }
  }

  // ---------- Efectos ----------
  private dust(at: THREE.Vector3, color: number, n: number) {
    for (let i = 0; i < n; i++) {
      const mesh = new THREE.Mesh(chipGeo, M.mat(color));
      mesh.position.copy(at);
      this.world.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 3, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 3),
        life: 0.6 + Math.random() * 0.3,
      });
    }
  }

  private floatText(text: string, pos: THREE.Vector3) {
    const el = this.label('float');
    el.textContent = text;
    this.floats.push({ el, pos: pos.clone(), t: 0 });
  }

  private pop(obj: THREE.Object3D) {
    this.pops.push({ obj, t: 0 });
  }

  private updateFx(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vel.y -= 9 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 8;
      if (p.life <= 0 || p.mesh.position.y < 0) {
        this.world.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.t += dt;
      f.pos.y += dt * 1.6;
      f.el.style.opacity = String(Math.max(0, 1 - Math.max(0, f.t - 0.8) / 0.5));
      if (f.t > 1.3) {
        f.el.remove();
        this.floats.splice(i, 1);
      }
    }
    for (let i = this.pops.length - 1; i >= 0; i--) {
      const p = this.pops[i];
      p.t += dt / 0.5;
      const k = Math.min(1, p.t);
      const s = k < 1 ? 0.3 + 0.7 * (1 - Math.pow(1 - k, 3)) + Math.sin(k * Math.PI) * 0.15 : 1;
      p.obj.scale.setScalar(s);
      if (k >= 1) this.pops.splice(i, 1);
    }
    // aro de entrega titila
    for (const r of this.rings) {
      const ring = r.mesh.material as THREE.MeshBasicMaterial;
      ring.opacity = 0.55 + Math.sin(this.time * 5) * 0.3;
      ring.color.setHex(this.player.carry > 0 ? 0xffe14d : 0xffffff);
    }
  }

  // ---------- Guía ----------
  private setTutorial(step: number) {
    if (GameState.data.tutorialStep >= step) return;
    GameState.data.tutorialStep = step;
    GameState.save();
  }

  private updateGuide() {
    const d = GameState.data;
    const step = d.tutorialStep;
    let target: THREE.Vector3 | null = null;
    const L = tr();
    const touch = window.matchMedia?.('(hover: none) and (pointer: coarse)').matches; // celular/tablet
    const hints = [touch ? L.hint0Touch : L.hint0, L.hint1, L.hint2, L.hint3, L.hint4];
    let hint: string | null = step < hints.length ? hints[step] : null;
    const p = this.player.pos;
    if (step === 0) target = this.nearestTree(p, Infinity)?.pos ?? null;
    else if (step === 1) {
      let bd = Infinity;
      for (const l of this.logs) {
        const dd = dist2D(l.to, p);
        if (!l.flyTo && dd < bd) {
          bd = dd;
          target = l.to;
        }
      }
      if (!target && this.player.carry === 0) target = this.nearestTree(p, Infinity)?.pos ?? null;
    } else if (step === 2) target = this.nearestRing(p).ring.mesh.position;
    else if (step === 3) {
      const pile = this.piles.find((q) => q.amount > 0);
      if (pile) {
        hint = L.hintCash;
        target = new THREE.Vector3(pile.x, 0, pile.z);
      } else target = this.trucks[0] ? new THREE.Vector3(this.trucks[0].parkX, 0, this.trucks[0].z) : null;
    }
    else if (step === 4) {
      const can = this.pads.filter((pd) => pd.id !== 'send' && pd.id !== 'zone' && pd.pad.mesh.visible && GameState.canBuy(pd.id as UpgradeId));
      if (!can.length) hint = L.hintSave;
      let bd = Infinity;
      for (const pd of can) {
        const dd = Math.hypot(pd.x - p.x, pd.z - p.z);
        if (dd < bd) {
          bd = dd;
          target = new THREE.Vector3(pd.x, 0, pd.z);
        }
      }
    } else {
      // después del tutorial: avisar el cuello de botella
      const gold = this.trees.find((t) => t.golden > 0 && t.alive);
      const o = this.order;
      const bigPile = this.piles.filter((q) => q.amount > Math.max(20, d.gold)).sort((a, b) => b.amount - a.amount)[0];
      if (bigPile) {
        hint = L.hintCash;
        target = new THREE.Vector3(bigPile.x, 0, bigPile.z);
      } else if (gold) {
        hint = L.golden;
        target = gold.pos;
      } else if (this.boss && this.boss.alive) {
        hint = L.bossAppear;
        target = this.boss.pos;
      } else if (o) {
        if (o.kind === 'plank') {
          hint = o.need > storageCapacity(d.levels.storage) ? L.orderTooBig : L.orderHint(o.need);
          target = new THREE.Vector3(LAYOUT.yardLeft + this.yard.w / 2, 0, 0);
        } else hint = L.orderHintProduct(o.need, L.orderKinds[o.kind]);
      } else if (this.offers.length) hint = L.orderNew;
      else if (this.warnStorage) hint = L.hintStorageFull;
      else if (this.warnSaw) hint = L.hintSawBusy;
      else {
        const padAt = (id: string) => {
          const pd = this.pads.find((q) => q.id === id);
          return pd ? new THREE.Vector3(pd.x, 0, pd.z) : null;
        };
        // ¿alcanza para la próxima zona? ¿para la cadena de producción?
        const zc = GameState.nextZoneCost;
        if (d.levels.furniture > 0 && d.levels.port === 0 && this.exportItems.length > 4) {
          hint = L.hintPort;
          target = padAt('port');
        } else if (zc !== null && d.gold >= zc) {
          hint = L.hintZone(zoneName(d.zones));
          target = padAt('zone');
        } else if (d.levels.furniture === 0 && GameState.canBuy('furniture')) {
          hint = L.hintFurniture;
          target = padAt('furniture');
        } else if (d.levels.port > 0 && d.levels.paper === 0 && GameState.canBuy('paper')) {
          hint = L.hintPaper;
          target = padAt('paper');
        }
      }
    }
    Bridge.hud?.setHint(hint);

    if (!target) {
      this.arrow.visible = false;
      this.marker.visible = false;
      return;
    }
    const dist = Math.hypot(target.x - p.x, target.z - p.z);
    this.marker.visible = true;
    this.marker.position.set(target.x, 3.4 + Math.sin(this.time * 5) * 0.25, target.z);
    this.marker.rotation.y += 0.05;
    this.arrow.visible = dist > 2.5;
    const ang = Math.atan2(target.z - p.z, target.x - p.x);
    const r = 1.4 + Math.sin(this.time * 6) * 0.12;
    this.arrow.position.set(p.x + Math.cos(ang) * r, 0.3, p.z + Math.sin(ang) * r);
    this.arrow.rotation.y = -ang;
  }

  // ---------- Etiquetas HTML sobre el mundo ----------
  private updateLabels() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const place = (el: HTMLElement, x: number, y: number, z: number) => {
      tmp.set(x, y, z).project(this.camera);
      el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px) translate(-50%, -100%)`;
    };
    if (this.player.label) place(this.player.label, this.player.pos.x, 2.0 + Math.ceil(this.player.carry / 2) * 0.27, this.player.pos.z);
    place(this.millLabel, (LAYOUT.millLeft + this.millRight) / 2, 4.2, 0);
    place(this.yardLabel, LAYOUT.yardLeft + this.yard.w / 2, 2.6, 0);
    for (const t of this.trucks) if (t.state === 'load') place(t.label, t.parkX, 2.4, t.z);
    if (this.orderTruck && this.order) place(this.orderLabel, this.orderTruck.x, 2.8, ORDER_LANE_Z);
    else this.orderLabel.style.display = 'none';
    for (const pl of this.piles) {
      pl.label.style.display = pl.amount > 0 ? '' : 'none';
      if (pl.amount > 0) {
        pl.label.textContent = `💰 ${fmt(pl.amount)}`;
        place(pl.label, pl.x, 1.4 + pl.n * 0.03, pl.z);
      }
    }
    // racha del jugador
    if (this.streakN >= 2) {
      this.streakLabel.style.display = '';
      const txt = tr().streak(streakMult(this.streakN).toFixed(1));
      if (this.streakLabel.textContent !== txt) this.streakLabel.textContent = txt;
      place(this.streakLabel, this.player.pos.x, 2.6 + Math.ceil(this.player.carry / 2) * 0.27 + (this.player.carry > 0 ? 0.55 : 0), this.player.pos.z);
    } else this.streakLabel.style.display = 'none';
    // árbol gigante
    const b = this.boss;
    if (b && b.alive && b.growT >= 1) {
      this.bossLabel.style.display = '';
      this.bossLabel.textContent = tr().bossLabel;
      place(this.bossLabel, b.pos.x, 3.4 * b.scale + 0.7, b.pos.z);
    } else this.bossLabel.style.display = 'none';
    // muelle y barco
    if (GameState.data.levels.port > 0) {
      const max = BALANCE.upgrades.port.dockWaitMax;
      this.dockLabel.textContent = this.warnDock ? `${tr().dockFull} ${this.dockQ.length}/${max}` : `📦 ${this.dockQ.length}/${max}`;
      this.dockLabel.classList.toggle('warn', this.warnDock);
      this.dockLabel.style.display = '';
      place(this.dockLabel, LAYOUT.dockX + 2, 2, LAYOUT.shipZ - 1);
    } else this.dockLabel.style.display = 'none';
    const sh = this.ship;
    if (sh) {
      sh.label.style.display = sh.state === 'dock' ? '' : 'none';
      sh.label.textContent = `🚢 ${sh.n}/${shipCapacity(GameState.data.levels.port)}`;
      if (sh.state === 'dock') place(sh.label, sh.parkX, 3, LAYOUT.shipZ + 3.5);
    }
    for (const hv of this.hvs) {
      hv.label.style.display = hv.load.length ? '' : 'none';
      hv.label.textContent = `🚜 ${hv.load.length}/${harvesterLoad(GameState.data.levels.harvester)}`;
      place(hv.label, hv.pos.x, 2.6, hv.pos.z);
    }
    // cartel de la próxima zona cerrada
    const zi = GameState.data.zones;
    if (zi < ZONE_COUNT) {
      const r = zoneLayout(this.F)[zi].rect;
      const z = BALANCE.zones[zi];
      this.zoneLabel.textContent = `🔒 ${z.icon} ${zoneName(zi)} · ${tr().woodX(String(z.valueMult))}`;
      this.zoneLabel.style.display = '';
      place(this.zoneLabel, (r.x0 + r.x1) / 2, 3, (r.z0 + r.z1) / 2);
    } else this.zoneLabel.style.display = 'none';
    for (const t of this.trees) {
      const show = t.alive && t.hp < t.maxHp && this.treeOpen(t);
      t.bar.style.display = show ? '' : 'none';
      if (show) {
        (t.bar.firstChild as HTMLElement).style.width = `${Math.max(0, (t.hp / t.maxHp) * 100)}%`;
        place(t.bar, t.pos.x, 3.4 * t.scale, t.pos.z);
      }
    }
    for (const f of this.floats) place(f.el, f.pos.x, f.pos.y, f.pos.z);
  }
}
