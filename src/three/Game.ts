/**
 * El juego en 3D (Three.js): mundo, cámara isométrica y toda la lógica
 * (talar, troncos, cinta, aserradero, acopio, camiones, cuadros de compra,
 * ayudantes, etapas de la empresa y guía).
 *
 * Los números de balance están en src/config/balance.ts.
 * Acá sólo hay medidas de "dónde va cada cosa" en el mapa (LAYOUT).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  BALANCE,
  COMPANY_STAGES,
  UPGRADE_IDS,
  UpgradeId,
  axeDamage,
  axeSwingSeconds,
  beltLength,
  carryCapacity,
  companyStage,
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

// ---------- Medidas del mapa (no son balance) ----------
const PX = 1 / 42; // los números de balance están en "píxeles" del juego viejo
const LAYOUT = {
  millLeft: -4.2, // pared izquierda del aserradero (ahí termina la cinta)
  yardLeft: 5.2, // borde izquierdo del acopio
  truckRear: 12.6, // donde estaciona la cola del camión
  bays: [0, -2.7, 2.7, -5.4], // lugares del patio (eje Z)
  padZ: 5.6, // fila de cuadros de compra
  padX: { axe: -10.2, helpers: -7.6, harvester: -5, saw: -1.4, storage: 6.4, truck: 9.4, send: 13.6 } as Record<UpgradeId | 'send', number>,
  beltPxPerUnit: 40,
  beltSpeed: 2.6,
  plankBeltSpeed: 2.4,
  loadSeconds: 0.14,
  forestRight: -7,
  forestHalfDepth: 9.5,
  roadEnd: 40,
  camUnitsTall: 15,
  camUnitsTallPortrait: 21,
};

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const SCREEN_DOWN = new THREE.Vector3(1, 0, 1).normalize();

const HINTS = [
  'Caminá hasta un árbol para talarlo 🪓',
  'Juntá los troncos 🪵',
  'Dejá los troncos en la cinta ⚙️',
  'El camión carga tablones del acopio y los vende 🚚',
  '¡Tenés oro! Pisá un cuadro de compra 👣',
];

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
}
interface GroundLog {
  mesh: THREE.Group;
  pos: THREE.Vector3;
  from: THREE.Vector3;
  to: THREE.Vector3;
  dropT: number; // 0..1 cayendo; 1 = en el piso
  flyTo: Worker | null;
  flyT: number;
}
interface Worker {
  m: M.WorkerModel;
  pos: THREE.Vector3;
  carry: number;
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
}
interface MovingItem {
  mesh: THREE.Object3D;
  x: number;
}
interface Mouth {
  busy: boolean;
  t: number;
  blade: THREE.Group;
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
  loadCd: number;
  idleT: number;
  tripT: number;
  tripDur: number;
  parkX: number;
  label: HTMLDivElement;
}
interface Pad {
  id: UpgradeId | 'send';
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
  switch (id) {
    case 'axe':
      return `Daño ${axeDamage(next).toFixed(1)} · lleva ${carryCapacity(next)}`;
    case 'helpers':
      return `${next} ayudante${next > 1 ? 's' : ''}`;
    case 'harvester':
      return `1 tronco/${harvesterInterval(next).toFixed(1)}s`;
    case 'saw':
      return `${sawMouths(next)} boca${sawMouths(next) > 1 ? 's' : ''} · ${sawProcessSeconds(next).toFixed(2)}s`;
    case 'storage':
      return `Guarda ${storageCapacity(next)}`;
    case 'truck':
      return `${truckCount(next)} camión · ${truckCapacity(next)} c/u`;
  }
}

export class Game {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 400);
  private sun = new THREE.DirectionalLight(0xfff2d8, 2.2);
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
  private harvester: THREE.Group | null = null;
  private depositRing!: THREE.Mesh;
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
  private millQueue = 0;
  private storage = 0;
  private incoming = 0;
  private harvesterT = 0;
  private sendInside = false;
  private saveT = 0;
  private time = 0;

  private keys = new Set<string>();
  private millLabel!: HTMLDivElement;
  private yardLabel!: HTMLDivElement;
  private warnSaw = false;
  private warnStorage = false;

  constructor(container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.labelsRoot = document.createElement('div');
    this.labelsRoot.id = 'labels';
    document.getElementById('hud')!.prepend(this.labelsRoot);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.4));
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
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
    this.millQueue = 0;
    this.storage = 0;
    this.incoming = 0;
    this.harvester = null;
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
    this.scene.background = new THREE.Color(terr.grassDark);

    // Piso
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), M.mat(terr.grass));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.world.add(ground);
    const patches: THREE.Object3D[] = [];
    for (let i = 0; i < 70; i++) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.6 + Math.random() * 1.6, 7), M.mat(terr.grassDark));
      p.rotation.x = -Math.PI / 2;
      p.position.set(this.bounds.minX - 8 + Math.random() * 60, 0.01, -16 + Math.random() * 30);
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
    for (let i = 0; i < 110; i++) {
      const side = Math.random();
      let x: number;
      let z: number;
      if (side < 0.45) {
        x = this.bounds.minX + (Math.random() * (LAYOUT.roadEnd - this.bounds.minX - 10));
        z = this.bounds.minZ - 1.5 - Math.random() * 7;
      } else if (side < 0.7) {
        x = this.bounds.minX - 1.5 - Math.random() * 7;
        z = this.bounds.minZ - 6 + Math.random() * 22;
      } else {
        // franja de adelante: lejos para no tapar los cuadros de compra
        x = this.bounds.minX - 6 + Math.random() * (LAYOUT.forestRight - this.bounds.minX);
        z = this.bounds.maxZ + 4 + Math.random() * 5;
      }
      if (x > 10 && z > -7.5 && z < 5) continue; // no tapar el camino
      const t = M.makeTree(1 + Math.random() * 0.5, terr.leaf, terr.leafLight);
      t.group.position.set(x, 0, z);
      deco.push(t.group);
    }
    this.world.add(mergeStatic(deco, true));

    // Árboles talables
    const n = treeCount(d.territory);
    let tries = 0;
    while (this.trees.length < n && tries++ < 3000) {
      const x = this.bounds.minX + 1 + Math.random() * (LAYOUT.forestRight - this.bounds.minX - 1.5);
      const z = this.bounds.minZ + 1 + Math.random() * (LAYOUT.forestHalfDepth * 2 - 2.5);
      if (Math.abs(z) < 2.2) continue; // pasillo de la cinta
      if (z > LAYOUT.padZ - 1.6) continue; // fila de cuadros
      if (this.trees.some((t) => Math.hypot(t.pos.x - x, t.pos.z - z) < 2.1)) continue;
      this.addTree(x, z);
    }

    this.world.add(this.beltGroup, this.millGroup, this.yardGroup, this.queuePile, this.decor);
    this.yardGroup.add(this.yardPlanks);

    // Círculo de entrega
    this.depositRing = new THREE.Mesh(
      new THREE.RingGeometry(0.75, 1.05, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
    );
    this.depositRing.rotation.x = -Math.PI / 2;
    this.depositRing.position.y = 0.04;
    this.world.add(this.depositRing);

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

    // Jugador
    this.player = this.makeWorker(false, new THREE.Vector3(-5.5, 0, 3));
    this.player.label = this.label('wlabel carry');

    // Cuadros de compra
    for (const id of [...UPGRADE_IDS, 'send'] as (UpgradeId | 'send')[]) {
      const pad = new M.PadMesh(2.3);
      const x = LAYOUT.padX[id];
      pad.mesh.position.set(x, 0.05, LAYOUT.padZ);
      this.world.add(pad.mesh);
      this.pads.push({ id, pad, x, z: LAYOUT.padZ, paid: 0, bump: 0, inside: false, warn: false });
    }

    this.stage = companyStage(d.levels);
    this.applyUpgrades(true);
    this.syncQueuePile();
    this.camTarget.copy(this.player.pos);
  }

  private addTree(x: number, z: number) {
    const terr = territoryInfo(GameState.data.territory);
    const scale = 0.95 + Math.random() * 0.3;
    const model = M.makeTree(scale, terr.leaf, terr.leafLight);
    model.group.rotation.y = 0; // la caída se calcula en ejes del mundo
    model.group.position.set(x, 0, z);
    this.world.add(model.group);
    const hp = treeHp(GameState.data.territory);
    const bar = this.label('hpbar');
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
    });
  }

  private makeWorker(helper: boolean, pos: THREE.Vector3): Worker {
    const m = helper ? M.makeWorker(0x2f7dd1, M.C.yellow) : M.makeWorker(0xd9443a, 0xffffff);
    m.group.position.copy(pos);
    this.world.add(m.group);
    const w: Worker = {
      m,
      pos: pos.clone(),
      carry: 0,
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
    };
    this.setWorkerTool(w, this.teamTier);
    return w;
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
        Bridge.hud?.banner(`${BALANCE.upgrades.axe.tiers[tier].icon} ¡${BALANCE.upgrades.axe.tiers[tier].name} para todo el equipo!`);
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
        const blade = M.makeBlade();
        blade.position.copy(p).add(new THREE.Vector3(0, 0.1, 0.05));
        this.millGroup.add(blade);
        const old = oldMouths[i];
        return { busy: old?.busy ?? false, t: old?.t ?? 0, blade };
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
      this.depositRing.position.set(startX - 1.1, 0.04, 0);
      // los árboles que quedaron debajo de la cinta se mueven
      for (const t of this.trees) {
        if (Math.abs(t.pos.z) < 2.2 && t.pos.x > startX - 2.5) {
          t.pos.z = t.pos.z < 0 ? -2.4 - Math.random() * 2 : 2.4 + Math.random() * 1.5;
          t.model.group.position.z = t.pos.z;
        }
      }
    }

    // Taladora
    if (lv.harvester > 0) {
      if (!this.harvester) {
        this.harvester = M.makeHarvester();
        this.world.add(this.harvester);
        this.pop(this.harvester);
      }
      this.harvester.position.set(this.beltStartX + 0.6, 0, -1.7);
      this.harvester.rotation.y = Math.PI;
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

    // Ayudantes
    while (this.helpers.length < lv.helpers) {
      const h = this.makeWorker(true, new THREE.Vector3(this.beltStartX - 1.5, 0, 1.5 + this.helpers.length * 0.4));
      this.helpers.push(h);
      this.pop(h.m.group);
    }

    // Etapa de la empresa
    const st = companyStage(lv);
    if (st !== this.stage || first) {
      const up = st > this.stage && !first;
      this.stage = st;
      this.buildDecor();
      if (up) {
        const s = COMPANY_STAGES[st];
        Bridge.hud?.banner(`${s.icon} ¡${s.name}!`);
        Sound.fanfare();
        this.pop(this.decor);
      }
      this.resize();
    }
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
      for (let x = -5; x < 17; x += 1.2) this.decor.add(M.box(0.1, 0.7, 0.1, M.C.steel, x, 0, -8.4));
      this.decor.add(M.box(22, 0.06, 0.06, M.C.steel, 6, 0.6, -8.4));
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
    const tall = (aspect < 1 ? LAYOUT.camUnitsTallPortrait : LAYOUT.camUnitsTall) * (1 + this.stage * 0.07);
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
    const dt = Math.min(0.1, this.clock.getDelta());
    if (!this.paused) this.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
    this.updateLabels();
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
    this.updatePads(dt);
    this.updateFx(dt);
    this.updateGuide();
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
    const speed = BALANCE.player.speed * PX;
    p.moving = dir.lengthSq() > 0.01;
    if (p.moving) {
      p.pos.addScaledVector(dir, speed * dt);
      p.m.group.rotation.y = Math.atan2(dir.x, dir.z);
    }
    this.collide(p.pos);

    const cap = carryCapacity(GameState.data.levels.axe);
    // Talar el árbol más cercano (automático)
    p.swingCd -= dt;
    const tree = this.nearestTree(p.pos, BALANCE.player.chopRange * PX + 0.5);
    if (tree && p.swingCd <= 0) {
      this.faceTo(p, tree.pos);
      this.hitTree(tree, axeDamage(GameState.data.levels.axe), p);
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

    // Entregar en la cinta
    p.depositCd -= dt;
    if (p.carry > 0 && dist2D(p.pos, this.depositRing.position) < 1.5 && p.depositCd <= 0) {
      p.carry--;
      p.depositCd = 0.06;
      this.spawnBeltLog();
      Sound.deposit();
      if (GameState.data.tutorialStep === 2) this.setTutorial(3);
    }
    if (GameState.data.tutorialStep === 1 && p.carry > 0) this.setTutorial(2);

    this.animateWorker(p, dt);
    if (p.label) {
      p.label.textContent = p.carry >= cap ? `🪵 ${p.carry}/${cap} LLENO` : `🪵 ${p.carry}/${cap}`;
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
    const b = this.bounds;
    pos.x = Math.min(b.maxX, Math.max(b.minX, pos.x));
    pos.z = Math.min(b.maxZ, Math.max(b.minZ, pos.z));
    const rects = [
      { x0: LAYOUT.millLeft, x1: this.millRight, z0: -this.millDepth / 2, z1: this.millDepth / 2 },
      { x0: LAYOUT.yardLeft, x1: LAYOUT.yardLeft + this.yard.w, z0: -this.yard.d / 2, z1: this.yard.d / 2 },
    ];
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
      if (d < 0.6 && d > 0.0001) {
        pos.x = t.pos.x + (dx / d) * 0.6;
        pos.z = t.pos.z + (dz / d) * 0.6;
      }
    }
  }

  private animateWorker(w: Worker, dt: number) {
    w.m.group.position.set(w.pos.x, 0, w.pos.z);
    if (w.moving) {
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
    const speed = hb.speed * PX;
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
        let best: TreeObj | null = null;
        let bd = Infinity;
        for (const t of this.trees) {
          if (!t.alive || t.claimed || t.growT < 1) continue;
          const d = dist2D(t.pos, h.pos);
          if (d < bd) {
            bd = d;
            best = t;
          }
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
          const fell = this.hitTree(t, axeDamage(axeLv) * hb.damageFactor, h);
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
        const dp = this.depositRing.position;
        if (dist2D(dp, h.pos) < 1.2) {
          if (h.carry > 0 && h.depositCd <= 0) {
            h.carry--;
            h.depositCd = 0.08;
            this.spawnBeltLog();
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
      if (!t.alive || t.growT < 1) continue;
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
    if (!by.helper || dist2D(by.pos, this.player.pos) < 8) Sound.chop();
    this.dust(new THREE.Vector3(t.pos.x, 0.8, t.pos.z), M.C.woodEnd, 4);
    if (t.hp <= 0) {
      t.alive = false;
      t.fallT = 0;
      t.regrowT = BALANCE.tree.respawnSeconds;
      // cae para el lado contrario al que golpea
      t.model.group.userData.fallDir = Math.atan2(t.pos.x - by.pos.x, t.pos.z - by.pos.z);
      Sound.treeFall();
      for (let i = 0; i < BALANCE.tree.logsDropped; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = 0.9 + Math.random() * 0.9;
        const to = new THREE.Vector3(t.pos.x + Math.cos(a) * r, 0.17, t.pos.z + Math.sin(a) * r);
        this.collide(to);
        this.spawnGroundLog(new THREE.Vector3(t.pos.x, 1.2, t.pos.z), to);
      }
      if (!by.helper && GameState.data.tutorialStep === 0) this.setTutorial(1);
      return true;
    }
    return false;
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
          t.hp = t.maxHp = treeHp(GameState.data.territory);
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
  private spawnGroundLog(from: THREE.Vector3, to: THREE.Vector3) {
    const mesh = M.makeLog(1.0);
    mesh.rotation.y = Math.random() * Math.PI;
    mesh.position.copy(from);
    this.world.add(mesh);
    this.logs.push({ mesh, pos: from.clone(), from: from.clone(), to, dropT: 0, flyTo: null, flyT: 0 });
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
  private spawnBeltLog() {
    const mesh = M.makeLog(1.0);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(this.beltStartX + 0.3, 0.68, 0);
    this.world.add(mesh);
    this.beltLogs.push({ mesh, x: this.beltStartX + 0.3 });
  }

  private updateHarvester(dt: number) {
    const lv = GameState.data.levels.harvester;
    if (lv <= 0 || !this.harvester) return;
    this.harvesterT += dt;
    const iv = harvesterInterval(lv);
    const k = this.harvesterT / iv;
    this.harvester.position.y = Math.abs(Math.sin(this.time * 9)) * 0.04;
    if (k >= 1) {
      this.harvesterT = 0;
      this.spawnBeltLog();
      this.dust(new THREE.Vector3(this.beltStartX + 0.4, 0.8, -1), M.C.woodEnd, 3);
    }
  }

  private updateBelts(dt: number) {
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
      this.millQueue++;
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
        this.storage++;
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
    pile.position.set(LAYOUT.millLeft - 1.3, 0, -(this.millDepth / 2) - 0.1 - 1.1);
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
          this.beltPlanks.push({ mesh: plank, x: this.millRight + 0.1 });
          if (dist2D(this.player.pos, new THREE.Vector3(0, 0, 0)) < 10) Sound.saw();
        }
      } else if (this.millQueue > 0 && this.storage + this.incoming < cap) {
        m.busy = true;
        m.t = sawProcessSeconds(lv);
        this.millQueue--;
        this.incoming++;
        this.syncQueuePile();
      } else {
        m.blade.rotation.z += dt * 2;
      }
    }

    // Cuellos de botella
    this.warnStorage = this.storage >= cap;
    this.warnSaw = this.millQueue >= BALANCE.upgrades.saw.queueWarning;
    this.millLabel.textContent = this.warnSaw ? `⚠ Saturado · 🪵${this.millQueue}` : this.millQueue > 0 ? `🪵 ${this.millQueue}` : '';
    this.millLabel.classList.toggle('warn', this.warnSaw);
    this.millLabel.style.display = this.millLabel.textContent ? '' : 'none';
    this.yardLabel.textContent = this.warnStorage ? `⚠ Acopio lleno ${this.storage}/${cap}` : `📦 ${this.storage}/${cap}`;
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
        if (t.load < cap && this.storage > 0 && t.loadCd <= 0) {
          t.load++;
          this.storage--;
          t.loadCd = LAYOUT.loadSeconds;
          loaded = true;
          this.syncYardPlanks();
          this.syncCargo(t);
        }
        if (loaded) t.idleT = 0;
        else if (t.load > 0) t.idleT += dt;
        if (t.load >= cap || (t.load > 0 && t.idleT >= BALANCE.upgrades.truck.idleDepartSeconds)) this.dispatch(t);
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
          const value = t.load * plankValue(GameState.data.territory, GameState.data.levels.saw) * GameState.data.multiplier;
          t.load = 0;
          this.syncCargo(t);
          GameState.addGold(value);
          Sound.coin();
          this.floatText(`+${fmt(value)} 🪙`, new THREE.Vector3(t.parkX, 2.5, t.z));
          if (GameState.data.tutorialStep === 3) this.setTutorial(4);
        }
      }
    }
  }

  private dispatch(t: Truck) {
    if (t.state !== 'load' || t.load === 0) return;
    t.state = 'trip';
    t.tripT = 0;
    t.idleT = 0;
    Sound.horn();
  }

  private syncCargo(t: Truck) {
    const g = t.cargo;
    const perRow = t.model === 0 ? 2 : t.model === 1 ? 3 : 4;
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
  private updatePads(dt: number) {
    const gold = GameState.data.gold;
    for (const pd of this.pads) {
      const inside = Math.abs(this.player.pos.x - pd.x) < 1.15 && Math.abs(this.player.pos.z - pd.z) < 1.15;
      pd.bump = Math.max(0, pd.bump - dt * 3);
      const s = 1 + (inside ? 0.06 : 0) + Math.sin(pd.bump * Math.PI) * 0.18;
      pd.pad.mesh.scale.setScalar(s);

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
        pd.pad.draw('🚚', 'ENVIAR', 'camiones ya', '', loading ? '#ffe14d' : '#ffffff', 0, false);
        continue;
      }

      const id = pd.id;
      const lvl = GameState.data.levels[id];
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
          Sound.upgrade();
          pd.bump = 1;
          this.applyUpgrades();
          this.floatText('¡Mejorado!', new THREE.Vector3(pd.x, 1.5, pd.z));
          if (GameState.data.tutorialStep === 4) this.setTutorial(5);
        }
      }
      pd.inside = inside;
      pd.warn = (id === 'saw' && this.warnSaw) || ((id === 'storage' || id === 'truck') && this.warnStorage);

      let name: string = u.name;
      let icon: string = u.icon;
      if (id === 'axe') {
        const tier = BALANCE.upgrades.axe.tiers[toolTier(lvl)];
        name = tier.name;
        icon = tier.icon;
      }
      const isNew = (id === 'harvester' || id === 'helpers') && lvl === 0;
      const title = isNew ? `Comprar ${name}` : `${name} Nv ${lvl}`;
      const sub = maxed ? 'Nivel máximo' : effectText(id, lvl + 1);
      const afford = !maxed && gold + pd.paid >= price;
      const cost = maxed ? 'MAX' : `🪙 ${fmt(price - pd.paid)}`;
      const border = pd.warn ? '#ff5a4a' : afford ? '#5be35b' : '#ffffff';
      pd.pad.draw(icon, title, sub, cost, border, maxed ? 0 : pd.paid / price, pd.warn);
      pd.pad.mesh.position.y = 0.05 + (pd.warn ? Math.abs(Math.sin(this.time * 5)) * 0.08 : 0);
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
    const ring = this.depositRing.material as THREE.MeshBasicMaterial;
    ring.opacity = 0.55 + Math.sin(this.time * 5) * 0.3;
    ring.color.setHex(this.player.carry > 0 ? 0xffe14d : 0xffffff);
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
    let hint: string | null = step < HINTS.length ? HINTS[step] : null;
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
    } else if (step === 2) target = this.depositRing.position;
    else if (step === 3) target = this.trucks[0] ? new THREE.Vector3(this.trucks[0].parkX, 0, this.trucks[0].z) : null;
    else if (step === 4) {
      const can = this.pads.filter((pd) => pd.id !== 'send' && GameState.canBuy(pd.id as UpgradeId));
      if (!can.length) hint = 'Seguí juntando oro para tu primera mejora 🪙';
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
      if (this.warnStorage) hint = '¡Acopio lleno! Mejorá el Acopio o los Camiones 🏗️';
      else if (this.warnSaw) hint = 'El aserradero no da abasto: mejorá la Sierra ⚙️';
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
    for (const t of this.trees) {
      const show = t.alive && t.hp < t.maxHp;
      t.bar.style.display = show ? '' : 'none';
      if (show) {
        (t.bar.firstChild as HTMLElement).style.width = `${Math.max(0, (t.hp / t.maxHp) * 100)}%`;
        place(t.bar, t.pos.x, 3.4 * t.scale, t.pos.z);
      }
    }
    for (const f of this.floats) place(f.el, f.pos.x, f.pos.y, f.pos.z);
  }
}
