/**
 * Pizza Empire: el mundo 3D y toda la lógica del juego.
 * Loop: hornos hacen pizzas → el jugador (y los chefs) las llevan al mostrador →
 * los clientes pagan → pisás cuadros para comprar → el local crece → nueva ciudad.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as B from './balance';
import * as M from './models';
import * as K from './kenney';
import * as K2 from './kaykit';
import { Save } from './save';
import { Sound } from './sound';
import { Crazy } from './crazy';
import { HUD, fmt } from './hud';
import { Joystick } from './joystick';

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const SCREEN_DOWN = new THREE.Vector3(1, 0, 1).normalize();
const CAM_OFFSET = new THREE.Vector3(30, 34, 30);
const SPAWN = new THREE.Vector3(B.LAYOUT.spawn[0], 0, B.LAYOUT.spawn[1]);
const EXIT = new THREE.Vector3(B.LAYOUT.exit[0], 0, B.LAYOUT.exit[1]);
const BOUNDS = { x0: -16, x1: 17, z0: -8.2, z1: 15 };

interface Oven {
  group: THREE.Group;
  fire: THREE.Mesh;
  pos: THREE.Vector3;
  pilePos: THREE.Vector3;
  pile: number;
  pileGroup: THREE.Group;
  /** Timers de la máquina de preparar y de la cinta. */
  machT: number;
  beltT: number;
  /** Pizzas crudas adentro: segundos horneados de cada una. */
  baking: number[];
  bar: THREE.Group;
  rawGroup: THREE.Group;
}
interface Prep {
  pos: THREE.Vector3;
  /** Dónde se para el que prepara. */
  front: THREE.Vector3;
  bar: THREE.Group;
  /** Prepizzas que dejó la máquina arriba de la mesada (sólo con máquina). */
  raw: number;
  rawGroup: THREE.Group;
  machT: number;
}
interface Customer {
  m: M.PersonModel;
  pos: THREE.Vector3;
  state: 'queue' | 'pay' | 'pickup' | 'leave';
  wait: number;
  /** Segundos esperando lo extra. */
  xw?: number;
  lane: number;
  /** Caja donde paga (-1 = ninguna). */
  reg: number;
  patience: number;
  bar: THREE.Group;
  /** Producto extra que pide (índice en products; -1 = nada). */
  extra: number;
  bubble: THREE.Sprite | null;
}
interface Helper {
  m: M.PersonModel;
  pos: THREE.Vector3;
  carry: number;
  raw: number;
  prepT: number;
  cd: number;
  oven: Oven | null;
  prep: Prep | null;
}
interface Pad {
  def: B.PadDef;
  mesh: M.PadMesh;
  /** Dónde está el cuadro (los de hornos van donde va el horno según la etapa). */
  at: [number, number];
}
interface Cashier {
  m: M.PersonModel;
  pos: THREE.Vector3;
  carry: number;
  cd: number;
  /** Productos extra que lleva (cuántos y de cuál). */
  extra: number;
  extraIdx: number;
}
interface Seat {
  pos: THREE.Vector3;
  table: THREE.Vector3;
  diner: Diner | null;
  /** Caja de pizza sobre la mesa mientras come. */
  plate: THREE.Object3D | null;
  /** Plato sucio que dejó el último (desde NY): la silla no se usa hasta que lo levantan. */
  dirty: THREE.Object3D | null;
  /** Mozo que va a levantar ese plato. */
  busBy: Waiter | null;
  /** Mesa del patio (paga más). */
  patio?: boolean;
}
interface Diner {
  m: M.PersonModel;
  pos: THREE.Vector3;
  state: 'inCar' | 'fromCar' | 'toHost' | 'follow' | 'toSeat' | 'wait' | 'eat' | 'leave' | 'toCar';
  /** Lugar en la fila de la recepción. */
  hostSpot: number;
  seat: Seat;
  t: number;
  patience: number;
  bar: THREE.Group;
  bubble: THREE.Sprite;
  hot: boolean;
  /** Mozo que ya viene con su pizza. */
  claimed: boolean;
  /** Si vinieron en auto. */
  car: ParkedCar | null;
}
interface ParkedCar {
  /** Ya salió de la entrada (al llegar) o del lugar (al irse): ocupa el pasillo. */
  entered?: boolean;
  group: THREE.Group;
  pos: THREE.Vector3;
  spot: number;
  state: 'arrive' | 'parked' | 'leave';
  leg: number;
  members: Diner[];
}
interface Waiter {
  m: M.PersonModel;
  pos: THREE.Vector3;
  carry: number;
  cd: number;
  target: Diner | null;
  /** Clientes que ya le tocan (uno por pizza que lleva). */
  targets: Diner[];
  /** Platos sucios que lleva a la pileta y mesa que va a levantar. */
  dirty: number;
  bus: Seat | null;
  dirtyG: THREE.Group;
}
interface Vehicle {
  group: THREE.Group;
  pos: THREE.Vector3;
  /** delivery: la moto llega y estaciona (arrive), el repartidor camina a la fila (walk), espera (queue), vuelve (back) y se va (leave). */
  state: 'arrive' | 'walk' | 'queue' | 'back' | 'leave';
  /** delivery: repartidor a pie y su lugar de estacionamiento. */
  walker: M.PersonModel | null;
  wpos: THREE.Vector3;
  slot: number;
  seated: THREE.Object3D | null;
  leg: number;
  patience: number;
  bar: THREE.Group;
  bubble: THREE.Sprite;
  /** Qué tan rápido va (las motos más que los autos). */
  speed: number;
}
interface Win {
  kind: 'delivery' | 'drive';
  cfg: (typeof B.WINDOWS)['delivery'];
  vehicles: Vehicle[];
  t: number;
  staff: { m: M.PersonModel; pos: THREE.Vector3; carry: number; cd: number } | null;
}
interface Box2 {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Copia la geometría con atributos en float (los modelos comprimidos usan enteros y se rompen al transformarlos). */
function toFloatGeo(src: THREE.BufferGeometry) {
  const geo = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'uv']) {
    const a = src.getAttribute(k);
    if (!a) continue;
    const arr = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) arr[i * a.itemSize + j] = a.getComponent(i, j);
    geo.setAttribute(k, new THREE.BufferAttribute(arr, a.itemSize));
  }
  if (src.index) geo.setIndex(src.index.clone());
  return geo;
}

export class Game {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  private camTarget = new THREE.Vector3();
  private sun = new THREE.DirectionalLight(B.LOOK.sunColor, B.LOOK.sun);
  private hemi = new THREE.HemisphereLight(B.LOOK.skyColor, B.LOOK.groundColor, B.LOOK.hemi);
  private world = new THREE.Group(); // estático: se rearma al crecer
  private dyn = new THREE.Group(); // cosas que se mueven
  private clock = new THREE.Clock();
  private keys = new Set<string>();
  readonly joy: Joystick;
  readonly hud: HUD;
  paused = false;
  time = 0;

  player = { m: M.makePerson(0xd9443a, { chef: true, pants: 0x2a2f3a, who: 'maleA' }), pos: new THREE.Vector3(-1.4, 0, -0.6), carry: 0, raw: 0, extra: 0, extras: [] as number[], prepT: 0, cd: 0, moving: false };
  ovens: Oven[] = [];
  preps: Prep[] = [];
  counter = { pos: new THREE.Vector3(...[B.COUNTER_AT[0], 0, B.COUNTER_AT[1]]), pile: 0, pileGroup: new THREE.Group(), hot: [] as boolean[], extras: [] as number[], extrasGroups: [] as THREE.Group[] };
  /** Estadísticas para el bot: clientes que se fueron enojados y propinas cobradas. */
  stats = { angry: 0, tips: 0, waiterServed: 0, dinerAngry: 0, rushes: 0, rushWon: 0 };
  customers: Customer[] = [];
  helpers: Helper[] = [];
  /** Ventanillas de delivery y auto-pizza. */
  windows: Win[] = [];
  pads = new Map<B.PadId, Pad>();
  seats: Seat[] = [];
  diners: Diner[] = [];
  waiters: Waiter[] = [];
  cashier: Cashier | null = null;
  /** Autos estacionados de los que vinieron a comer. */
  cars: ParkedCar[] = [];
  /** Cajas registradoras (desde la pizzería). */
  regs: { x: number; cust: Customer | null; staff: M.PersonModel | null; t: number }[] = [];
  receptionist: M.PersonModel | null = null;
  host = { pos: new THREE.Vector3(), mode: 'idle' as 'idle' | 'lead' | 'back', table: null as THREE.Vector3 | null, group: [] as Diner[] };
  /** Teles con las órdenes (restaurante). */
  private tvs: { ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture }[] = [];
  private tvShown = -1;
  /** Mesada en la ventana de la cocina (desde la pizzería). */
  pass = { pos: new THREE.Vector3(B.LAYOUT.pass.x, 0, B.LAYOUT.big.kitchenWall), pile: 0, pileGroup: new THREE.Group() };
  private dinerT = 0;
  private tableHintUntil = 0;
  // ---------- platos (desde NY) ----------
  cleanPlates = 0;
  dirtyPile = 0;
  private dishPool = 0;
  private washT = 0;
  private dish: { bar: THREE.Group; dirtyG: THREE.Group; cleanG: THREE.Group } | null = null;
  private washer: M.PersonModel | null = null;
  private dishHintUntil = 0;
  private dishIntro = false;
  /** ¿Hay que lavar platos? (desde NY, con salón). */
  get dishesOn() {
    return Save.data.city >= B.DISH.minCity && Save.has('dining') && Save.has('pizzeria');
  }
  private platePos(seat: Seat) {
    return new THREE.Vector3(seat.table.x + (seat.pos.x - seat.table.x) * 0.35, 0.73, seat.table.z);
  }
  private syncDish() {
    if (!this.dish) return;
    M.setPlateStack(this.dish.dirtyG, this.dirtyPile, true);
    M.setPlateStack(this.dish.cleanG, this.cleanPlates, false);
  }
  private padPaid: Partial<Record<B.PadId, number>> = {};
  private obstacles: Box2[] = [];
  private spawnT = 0;
  private saveT = 0;
  private arrow = M.makeArrow();
  private stageBuilt = -1;
  /** Hasta cuándo se muestra el aviso de la propina (al contratar el primer chef). */
  private tipHintUntil = 0;
  /** Para el bot de pruebas: segundos de juego en que se hizo cada compra. */
  buyLog: { id: string; t: number }[] = [];

  constructor(container: HTMLElement) {
    const handheld = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    M.OUTLINE.color = B.LOOK.outline;
    M.OUTLINE.width = B.LOOK.outlineWidth;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, handheld ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    // color más vivo y cálido

    this.renderer.shadowMap.type = handheld ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x9fd8f0);
    this.scene.add(this.hemi);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(handheld ? 1024 : 2048, handheld ? 1024 : 2048);
    const s = this.sun.shadow.camera;
    s.left = s.bottom = -26;
    s.right = s.top = 26;
    s.near = 1;
    s.far = 100;
    this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun, this.sun.target, this.world, this.dyn);
    this.arrow.visible = false;
    this.arrow.scale.setScalar(1.5);
    this.dyn.add(this.arrow);

    this.hud = new HUD({ onReset: () => this.resetAll(), onPause: (p) => (this.paused = p) });
    this.hud.onShopOpen = () => this.openMarket();
    this.joy = new Joystick(container, () => {}, () => Sound.unlock());
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.key.toLowerCase());
      Sound.unlock();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => document.hidden && Save.save());

    this.padPaid = { ...Save.data.padPaid };
    this.dyn.add(this.player.m.group, this.counter.pileGroup, this.pass.pileGroup);
    this.player.m.group.add(this.playerRing);
    this.scene.add(this.street);
    this.buildStreet();
    this.build(true);
    // jugador que vuelve: ganancias offline y regalo diario
    if (Save.data.sold > 0) this.welcomeBack();
    this.applyPlayerLook();
    // primera vez: elegir personaje; después el diario de presentación (corto, se saltea tocando)
    if (Save.data.lookWho < 0) {
      this.paused = true;
      this.openLookPicker(() => this.introPaper());
    } else this.introPaper();
    this.hud.onLook = () => {
      this.paused = true;
      this.openLookPicker(() => (this.paused = false));
    };
    this.camTarget.copy(this.player.pos);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  /** Diario del principio (sólo en una partida nueva). */
  private introPaper() {
    if (Save.data.sold === 0 && Save.data.bought.length === 0) {
      const city = B.CITIES[Save.data.city % B.CITIES.length].name;
      this.paused = true;
      this.hud.newspaper(`New pizzeria opens in ${city}!`, '"Tiny shop, big dreams," says the young owner.', true, B.PAPER.introSeconds, () => (this.paused = false));
    } else this.paused = false;
  }

  /** Cambia el modelo del jugador según lo elegido (personaje y color de gorro/delantal). */
  private applyPlayerLook() {
    const L = B.LOOKS;
    const who = L.who[Math.max(0, Save.data.lookWho) % L.who.length];
    const col = L.colors[Save.data.lookColor % L.colors.length];
    const old = this.player.m;
    const m = M.makePerson(col, { who, hat: 'cap', hatColor: col, apron: col, pants: 0x2a2f3a });
    m.group.position.copy(old.group.position);
    m.group.rotation.copy(old.group.rotation);
    if (this.closeUp) m.group.rotation.y = Math.PI / 4;
    this.dyn.remove(old.group);
    old.group.remove(this.playerRing);
    m.group.add(this.playerRing);
    this.dyn.add(m.group);
    this.player.m = m;
    this.syncPlayer();
  }
  /** Ventana para elegir personaje y color (se ve el cambio en vivo). */
  private closeUp = false;
  private openLookPicker(done: () => void) {
    const L = B.LOOKS;
    this.closeUp = true;
    this.resize();
    this.player.m.group.rotation.y = Math.PI / 4;
    if (Save.data.lookWho < 0) Save.data.lookWho = 0;
    this.hud.lookPicker(
      (dw, dc) => {
        Save.data.lookWho = (Save.data.lookWho + dw + L.who.length) % L.who.length;
        Save.data.lookColor = (Save.data.lookColor + dc + L.colors.length) % L.colors.length;
        this.applyPlayerLook();
        return L.colors[Save.data.lookColor];
      },
      () => {
        Save.save();
        this.closeUp = false;
        this.resize();
        done();
      },
    );
  }

  // ===================================================================
  //  Armado del mundo
  // ===================================================================
  get stage() {
    return Save.has('restaurant') ? 2 : Save.has('pizzeria') ? 1 : 0;
  }
  get ovenCount() {
    return B.OVEN_SLOTS.filter((s) => !s.pad || Save.has(s.pad)).length;
  }
  /** ¿Ya hay cocina aparte (desde la pizzería)? */
  get bigShop() {
    return this.stage >= 1;
  }
  /** Dónde va el horno de ese lugar según la etapa. */
  slotAt(slot: (typeof B.OVEN_SLOTS)[number]): [number, number] {
    return this.bigShop || !slot.mini ? slot.kitchen : slot.mini;
  }
  carryCap() {
    let c = B.PLAYER.carryBase;
    if (Save.has('bag1')) c *= B.EFFECTS.bagMult;
    if (Save.has('bag2')) c *= B.EFFECTS.bagMult;
    return c;
  }
  /** Producto extra de esta ciudad (null en la primera). */
  get product() {
    const c = Save.data.city;
    return c >= 1 && c < B.PRODUCTS.length ? B.PRODUCTS[c] : null;
  }
  /** Productos de esta ciudad: se acumulan (cada ciudad suma uno nuevo a los anteriores). */
  get products() {
    return B.PRODUCTS.slice(1, Math.min(Save.data.city, B.PRODUCTS.length - 1) + 1).filter((p): p is NonNullable<typeof p> => !!p);
  }
  stations: { idx: number; pos: THREE.Vector3; pile: number; t: number; pileGroup: THREE.Group }[] = [];
  /** La primera máquina (el bot la usa). */
  get station() {
    return this.stations[0] ?? null;
  }
  /** Dibuja una fila de productos (cada uno de su tipo). */
  private syncProductList(g: THREE.Group, idxs: number[], cols = 4) {
    const key = idxs.join(',');
    if (g.userData.key === key) return;
    g.userData.key = key;
    g.clear();
    const prods = this.products;
    idxs.forEach((k, i) => {
      const prod = prods[k];
      if (!prod) return;
      const it = M.makeProduct(prod.kind, prod.color);
      it.position.set((i % cols) * 0.3, Math.floor(i / cols) * 0.38, 0);
      g.add(it);
    });
  }
  private syncProducts(g: THREE.Group, n: number, idx: number, cols = 4) {
    this.syncProductList(g, Array(n).fill(idx), cols);
  }
  private syncCounterExtras() {
    this.counter.extrasGroups.forEach((g, k) => this.syncProducts(g, this.counter.extras[k] ?? 0, k, 2));
  }
  private updateStation(dt: number) {
    const prods = this.products;
    for (const st of this.stations) {
      const prod = prods[st.idx];
      if (!prod || st.pile >= prod.max) continue;
      st.t += dt;
      if (st.t >= prod.every) {
        st.t = 0;
        st.pile++;
        this.syncProducts(st.pileGroup, st.pile, st.idx);
      }
    }
  }
  /** Pila del jugador: cajas, crudas y productos arriba. */
  private syncPlayer() {
    const p = this.player;
    syncCarry(p.m.stack, p.carry, p.raw);
    let g = p.m.stack.getObjectByName('extras') as THREE.Group | undefined;
    if (!g) {
      g = new THREE.Group();
      g.name = 'extras';
      p.m.stack.add(g);
    }
    // syncCarry limpia la pila: volver a colgar el grupo
    if (g.parent !== p.m.stack) p.m.stack.add(g);
    g.position.set(-0.15, p.carry * M.PIZZA_BOX_H + p.raw * M.RAW_H * 0.6 + 0.02, 0);
    p.extra = p.extras.length;
    this.syncProductList(g, p.extras, 2);
  }

  /** Nivel de una mejora de fama (0 a 3). */
  perk(id: string) {
    return Save.data.perks[id] ?? 0;
  }
  private perkMult(id: string) {
    const p = B.FAME.perks.find((x) => x.id === id)!;
    return 1 + p.mult * this.perk(id);
  }
  get staffMult() {
    return this.perkMult('staff');
  }
  private addFame(n: number) {
    Save.data.fame += n;
  }
  /** Compra una mejora con fama (el bot también la usa). */
  buyPerk(id: string) {
    const p = B.FAME.perks.find((x) => x.id === id);
    if (!p) return false;
    const lv = this.perk(id);
    const cost = p.costs[lv];
    if (cost === undefined || Save.data.fame < cost) return false;
    Save.data.fame -= cost;
    Save.data.perks[id] = lv + 1;
    Sound.buy();
    this.hud.banner(`${p.title} LV${lv + 1}!`, false);
    this.persist();
    return true;
  }
  price() {
    const st = B.STAGES[this.stage];
    return Math.round(B.CUSTOMER.price * st.priceMult * B.cityIncomeMult(Save.data.city) * this.perkMult('quality') * (this.rushLeft > 0 ? B.RUSH.priceMult : 1));
  }
  cost(def: { cost: number }) {
    return Math.round(def.cost * B.cityCostMult(Save.data.city));
  }
  /** Nivel de los hornos (1 a 4): más nivel = hornea más rápido y entran más pizzas. */
  get ovenLevel() {
    return 1 + (['ovenLv2', 'ovenLv3', 'ovenLv4'] as B.PadId[]).filter((id) => Save.has(id)).length;
  }
  get ovenSpec() {
    return B.OVEN.levels[Math.min(this.ovenLevel, B.OVEN.levels.length) - 1];
  }
  /** Segundos para preparar una pizza en la mesada. */
  prepTime(cook: boolean) {
    return B.PREP.time * (cook ? B.PREP.cookMult : 1) * (Save.has('fastPrep') ? B.PREP.fastMult : 1);
  }
  /** Pizzas por segundo que pueden salir de los hornos. */
  /** Pizzas por segundo que se pueden preparar (vos + cocineros). */
  get prepRate() {
    const speed = B.PREP.time / this.prepTime(false);
    return B.CUSTOMER.perWorker * (1 + this.helpers.length) * Math.sqrt(speed) * Math.sqrt(this.ovenLevel);
  }
  get production() {
    const sp = this.ovenSpec;
    return (this.ovenCount * sp.slots) / sp.bake;
  }

  /** Arma (o rearma) todo lo estático. fresh = arranque o ciudad nueva. */
  private build(fresh: boolean) {
    for (const o of this.world.children) if (o.userData.merged) (o as THREE.Mesh).geometry.dispose();
    this.world.clear();
    this.obstacles = [];
    Object.assign(M.UNIFORM, B.UNIFORMS[Save.data.city % B.UNIFORMS.length]);
    this.navGrid = null;
    this.navVer++;
    const city = B.CITIES[Save.data.city % B.CITIES.length];
    const stage = this.stage;
    this.stageBuilt = stage;

    // piso, vereda y calle
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), M.mat(city.ground));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.world.add(ground);
    const walk = M.box(160, 0.04, 3, 0xd8d2c4, 0, 0, 11.6);
    const street = M.box(160, 0.03, 6, city.street, 0, 0, 16);
    this.world.add(walk, street);
    for (let x = -40; x < 40; x += 4) this.world.add(M.box(1.8, 0.05, 0.25, 0xffffff, x, 0, 16));
    // farolas en la vereda y macetas en la puerta
    for (let x = -26; x <= 26; x += 9) {
      if (x > -14 && x < -10 && Save.has('delivery')) continue;
      const l = M.makeLamp();
      l.position.set(x, 0, 13.6);
      this.world.add(l);
    }
    if (this.bigShop) for (const x of [-3.0, 3.0]) {
      const pl = M.makePlanter();
      pl.position.set(x, 0, B.LAYOUT.big.front + 0.7);
      this.world.add(pl);
    }

    this.buildShop(stage);
    this.buildNeighbors();
    this.buildAwards();
    this.buildDecor();

    // mesas de los salones (cada mesa, 2 sillas). Los clientes sentados se conservan.
    const oldSeats = this.seats;
    this.seats = [];
    if (Save.has('dining')) {
      const rest = this.stage >= 2;
      const D = B.DINING;
      // alfombra: un rectángulo grande con todas las mesas
      const rz0 = rest ? D.rug.z0Restaurant : D.rug.z0;
      const rugC = Save.data.city % B.CITY_LOOK.length === 0 ? (rest ? 0xb5303a : 0xc94f4f) : this.look.rug;
      const rug = M.box(D.rug.x1 - D.rug.x0, 0.02, D.rug.z1 - rz0, rugC, (D.rug.x0 + D.rug.x1) / 2, 0.01, (rz0 + D.rug.z1) / 2);
      rug.castShadow = false;
      this.world.add(rug);
      const rf = D.rugFront;
      const rug2 = M.box(D.rug.x0 - rf.x0 + 0.01, 0.02, D.rug.z1 - rf.z0, rugC, (rf.x0 + D.rug.x0) / 2, 0.01, (rf.z0 + D.rug.z1) / 2);
      rug2.castShadow = false;
      this.world.add(rug2);
      const addSeats = (x: number, z: number, spots: [number, number][]) => {
        for (const [sx, sz] of spots) {
          const old = oldSeats[this.seats.length];
          const seat: Seat = { pos: new THREE.Vector3(x + sx, 0, z + sz), table: new THREE.Vector3(x, 0, z), diner: old?.diner ?? null, plate: old?.plate ?? null, dirty: old?.dirty ?? null, busBy: null };
          if (seat.dirty) seat.dirty.position.copy(this.platePos(seat));
          this.seats.push(seat);
        }
      };
      // mesas de 2, de costado
      const addTables = (list: [number, number][], gap = 0.85) => {
        for (const [x, z] of list) {
          const t = M.makeTable(2);
          t.rotation.y = Math.PI / 2;
          t.position.set(x, 0, z);
          this.world.add(t);
          this.obstacles.push({ x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 });
          addSeats(x, z, [[0, -gap], [0, gap]]);
        }
      };
      /** Barra a lo largo de z con banquetas (cada banqueta es un lugar con su plato enfrente). */
      const addBar = (x: number, w: number, z0: number, z1: number, body: number, top: number, sides: [number, number[]][]) => {
        const bar = M.makeBar(z1 - z0, w, body, top);
        bar.position.set(x, 0, (z0 + z1) / 2);
        this.world.add(bar);
        this.obstacles.push({ x0: x - w / 2, x1: x + w / 2, z0, z1 });
        for (const [sx, zs] of sides) {
          for (const z of zs) {
            const st = M.makeStool(this.look.trim);
            st.position.set(sx, 0, z);
            this.world.add(st);
            const tx = x + Math.sign(sx - x) * (w / 2 - 0.12);
            addSeats(tx, z, [[sx - tx, 0]]);
          }
        }
        return bar;
      };
      const plan = this.look.dining;
      const P2 = B.DINING_PLANS;
      if (plan === 'bar') {
        const b = P2.bar;
        addBar(b.x, b.w, b.z0, b.z1, 0xc0392b, 0xd9dde2, [[b.stoolX, b.stools]]);
      } else if (plan === 'belt') {
        const b = P2.belt;
        const bar = addBar(b.x, b.w, b.z0, b.z1, 0x8a5a33, 0xe8d6a8, [[b.left, b.stools], [b.right, b.stools]]);
        const belt = M.makeSushiBelt(b.z1 - b.z0, b.w);
        belt.position.copy(bar.position);
        this.world.add(belt);
      } else if (plan === 'bistro') {
        addTables(P2.bistro.tables, 0.75);
      } else if (plan === 'tiki') {
        const b = P2.tiki;
        addBar(b.x, b.w, b.z0, b.z1, 0xb08850, 0x7a5a32, [[b.stoolX, b.stools]]);
        addTables(b.tables);
      } else addTables(D.tables);
      if (rest) addTables(D.restaurantTables);
      // patio de la ciudad (sector extra)
      if (Save.has('patio')) {
        const n0 = this.seats.length;
        this.buildPatio();
        addTables(B.PATIO.tables);
        for (const st of this.seats.slice(n0)) st.patio = true;
      }
      // boxes familiares contra la pared
      if (Save.has('hall')) {
        for (const [x, z] of rest ? [...D.booths, ...D.restaurantBooths] : D.booths) {
          const bt = M.makeBooth();
          bt.position.set(x, 0, z);
          this.world.add(bt);
          const pd = M.makePendant(2.0, 0xf2c230);
          pd.position.set(x, 0, z);
          this.world.add(pd);
          this.obstacles.push({ x0: x - 0.9, x1: x + 0.9, z0: z - 1.0, z1: z + 1.0 });
          addSeats(x, z, [[-0.45, -0.75], [0.45, -0.75], [-0.45, 0.75], [0.45, 0.75]]);
        }
      }
      // si quedaron clientes de sillas que ya no existen, se van
      for (const o of oldSeats.slice(this.seats.length)) if (o.diner && o.diner.state !== 'leave') this.dinerLeaves(o.diner);
      for (const o of oldSeats.slice(this.seats.length)) {
        if (o.dirty) {
          this.dyn.remove(o.dirty);
          this.dirtyPile++;
        }
      }
    }
    for (const seat of this.seats) if (seat.diner) seat.diner.seat = seat;
    for (const w of this.waiters) w.bus = null;

    // barrio: edificios atrás de la manzana, plaza a la derecha, cebra en la puerta y autos estacionados
    const palette = [0xf4a261, 0xe9c46a, 0x8ecae6, 0xcdb4db, 0xa8dadc, 0xf28482, 0x90be6d];
    let bx = -34;
    let k = 0;
    while (bx < 34) {
      const w = 5 + ((k * 7) % 4);
      const h = 3.5 + ((k * 5) % 3) * 1.2;
      const hs = K.get(K.BUILDINGS[k % K.BUILDINGS.length], w) ?? M.makeTownHouse(w, h, palette[k % palette.length], k);
      hs.position.set(bx + w / 2, 0, -14.5);
      if (this.look.tall !== 1) hs.scale.y *= this.look.tall * (k % 2 ? 1.25 : 0.85);
      hs.userData.static = true;
      if (K.ready('bA')) hs.rotation.y = Math.PI; // la fachada de Kenney mira hacia el local
      this.world.add(hs);
      bx += w + 0.4;
      k++;
    }
    this.buildCityExtra();
    // vereda de atrás
    this.world.add(M.box(80, 0.04, 2.2, 0xd8d2c4, 0, 0, -11.2));
    // plaza a la derecha (se corre si tenés el patio)
    const ps = Save.has('patio') ? B.PATIO.parkShift : 0;
    const park = M.box(9, 0.05, 15, 0x7cc46a, 18.5 + ps, 0, 1.5);
    park.castShadow = false;
    this.world.add(park);
    const fountain = K.get('fountain', 6) ?? M.makeFountain();
    fountain.userData.static = true;
    fountain.position.set(18.5 + ps, 0, 1.5);
    this.world.add(fountain);
    for (const [x, z, r] of [[15.5, 6.5, 0], [21.5, 6.5, 0], [15.5, -3.5, Math.PI], [21.5, -3.5, Math.PI]]) {
      const bn = M.makeBench();
      bn.position.set(x + ps, 0, z);
      bn.rotation.y = r;
      this.world.add(bn);
    }
    // cebra frente a la puerta
    for (let i = 0; i < 6; i++) {
      const zb = M.box(0.5, 0.04, 5, 0xffffff, -2.5 + i, 0, 16);
      zb.castShadow = false;
      this.world.add(zb);
    }
    // parada de colectivo y autos estacionados del otro lado
    const bus = M.makeBusStop();
    bus.position.set(9, 0, 20);
    bus.rotation.y = Math.PI;
    this.world.add(bus);
    this.world.add(M.box(80, 0.05, 2.2, 0xd8d2c4, 0, 0, 20.1));
    for (const [x, c] of [[-16, 0xd9443a], [-8, 0x2f7dd1], [15, 0xf2c230], [22, 0x37b37e]] as [number, number][]) {
      const car = M.makeCar(c);
      car.position.set(x, 0, 18.3);
      car.userData.static = true;
      car.rotation.y = Math.PI / 2;
      this.world.add(car);
    }

    // árboles de decoración
    for (const [x, z, s] of [[-13, -7, 1.2], [-15, 2, 1], [15, -6, 1.3], [22, -6, 1], [-12, 9, 0.9], [14.5, 9.5, 1], [-18, -3, 1.4], [22.5, 9.5, 1.2]]) {
      if (x < -11 && Save.has('delivery')) continue; // ahí va el playón
      if (ps && x > 13 && x < 16 && z > -1) continue; // ahí va el patio
      const t = this.look.tree === 'palm' ? M.makePalm(s) : this.look.tree === 'cherry' ? M.makeCherry(s) : M.makeTree(s);
      t.position.set(x, 0, z);
      this.world.add(t);
    }

    // en la pizzería el retiro queda a la derecha de las cajas
    this.counter.pos.set(this.bigShop ? B.BIG_COUNTER.pickupX : B.COUNTER_AT[0], 0, B.COUNTER_AT[1]);
    // alfombra de entrega detrás del mostrador
    const zone = M.makeDropZone(B.COUNTER.dropZone.w, B.COUNTER.dropZone.d);
    zone.position.set(this.counter.pos.x, 0.03, this.counter.pos.z - 0.5 - B.COUNTER.dropZone.d / 2);
    this.world.add(zone);
    // mostrador
    const counter = M.makeCounter(3.2);
    counter.position.copy(this.counter.pos);
    this.world.add(counter);
    this.obstacles.push({ x0: this.counter.pos.x - 1.7, x1: this.counter.pos.x + 1.7, z0: this.counter.pos.z - 0.5, z1: this.counter.pos.z + 0.5 });
    if (this.bigShop) this.buildBigCounter(fresh);

    // hornos (conservan su pila si ya existían)
    const oldPiles = this.ovens.map((o) => o.pile);
    const oldBaking = this.ovens.map((o) => o.baking);
    for (const o of this.ovens) this.dyn.remove(o.pileGroup);
    this.ovens = [];
    B.OVEN_SLOTS.forEach((slot, i) => {
      if (slot.pad && !Save.has(slot.pad)) return;
      const at = this.slotAt(slot);
      const lv = Math.min(this.ovenLevel, B.OVEN.widths.length);
      const w = B.OVEN.widths[lv - 1];
      const g = M.makeOven(lv, w);
      g.position.set(at[0], 0, at[1]);
      this.world.add(g);
      for (const c of [...g.children]) if ((c as THREE.Mesh).isMesh && (c as THREE.Mesh).material !== undefined && !(c as THREE.Mesh).name.startsWith('fire')) g.add(M.outlineOf(c as THREE.Mesh));
      const pileGroup = new THREE.Group();
      // mesita de las listas al costado derecho (no adelante: así el horno se ve entero)
      const pilePos = new THREE.Vector3(at[0] + w / 2 + B.OVEN.sideGap, 0, at[1] + 0.1);
      pileGroup.position.copy(pilePos);
      pileGroup.position.y = B.OVEN.tableH;
      const side = M.makeSideTable();
      side.position.copy(pilePos);
      this.world.add(side);
      this.dyn.add(pileGroup);
      const startPile = fresh && i === 0 && Save.data.sold === 0 ? B.OVEN.startPile : 0;
      const bar = M.makeProgressBar();
      g.add(bar);
      const rawGroup = new THREE.Group();
      rawGroup.position.set(0, 1.55, 0);
      rawGroup.userData.cols = Math.ceil(this.ovenSpec.slots / 2);
      g.add(rawGroup);
      const old = oldBaking[this.ovens.length] ?? [];
      this.ovens.push({ group: g, fire: g.getObjectByName('fire') as THREE.Mesh, pos: g.position.clone(), pilePos, pile: oldPiles[this.ovens.length] ?? startPile, pileGroup, baking: old, bar, rawGroup, machT: 0, beltT: 0 });
      this.obstacles.push({ x0: at[0] - w / 2, x1: at[0] + w / 2, z0: at[1] - 0.75, z1: at[1] + 0.75 });
    });
    for (const o of this.ovens) syncStack(o.pileGroup, o.pile, 'column');
    // máquinas de preparar (al costado de cada horno) y cinta aérea a la ventana
    if (Save.has('conveyor') && this.bigShop) {
      const y = B.CONVEYOR_Y;
      // riel ATRÁS de los hornos (no tapa nada), baja por el pasillo entre hornos hasta la ventana
      const rz = this.ovens[0].pos.z - B.OVEN.backRail;
      const dx = B.OVEN.dropX;
      const xs = this.ovens.map((o) => o.pilePos.x);
      this.world.add(M.makeRail(Math.min(...xs, dx), rz, Math.max(...xs, dx), rz, y));
      const chuteZ = this.pass.pos.z - B.CONVEYOR.chute;
      this.world.add(M.makeRail(dx, rz, dx, chuteZ, y));
      // tobogán que baja a la ventana y elevador corto desde la mesita (al costado del horno) hacia atrás
      this.world.add(M.makeRamp(new THREE.Vector3(dx, y, chuteZ), new THREE.Vector3(this.pass.pos.x, 1.0, this.pass.pos.z - 0.15)));
      for (const o of this.ovens) this.world.add(M.makeRamp(new THREE.Vector3(o.pilePos.x, B.OVEN.tableH + 0.05, o.pilePos.z - 0.3), new THREE.Vector3(o.pilePos.x, y, rz)));
      for (const x of [Math.min(...xs, dx), Math.max(...xs, dx)]) this.world.add(M.cyl(0.07, y, 0x3a3f47, x, 0, rz, 6));
      this.world.add(M.cyl(0.07, y, 0x3a3f47, dx, 0, chuteZ, 6));
    }
    // máquinas de productos (se suman de ciudad en ciudad), en fila contra la pared
    const oldSt = this.stations.map((s) => s.pile);
    for (const s of this.stations) this.dyn.remove(s.pileGroup);
    this.stations = [];
    const prods = this.products;
    const spots = this.bigShop ? B.STATION.big : B.STATION.mini;
    const face = this.bigShop ? 1 : -1; // hacia dónde mira la máquina (x)
    const rot = (face * Math.PI) / 2;
    prods.slice(0, spots.length).forEach((prod, k) => {
      const at = spots[k];
      const sg = M.makeStation(prod.color, prod.icon);
      sg.position.set(at[0], 0, at[1]);
      sg.rotation.y = rot;
      this.world.add(sg);
      this.obstacles.push({ x0: at[0] - 0.4, x1: at[0] + 0.4, z0: at[1] - 0.5, z1: at[1] + 0.5 });
      const pileGroup = new THREE.Group();
      const off = new THREE.Vector3(-0.45, 0, -0.1).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      pileGroup.position.set(at[0] + off.x, 1.36, at[1] + off.z);
      pileGroup.rotation.y = rot;
      this.dyn.add(pileGroup);
      const st = { idx: k, pos: new THREE.Vector3(at[0] + face * 0.9, 0, at[1]), pile: oldSt[k] ?? 0, t: 0, pileGroup };
      this.stations.push(st);
      this.syncProducts(pileGroup, st.pile, k);
    });
    // productos en el mostrador: un lugarcito por cada uno
    for (const g of this.counter.extrasGroups) this.dyn.remove(g);
    this.counter.extrasGroups = prods.map((_, k) => {
      const g = new THREE.Group();
      g.position.set(this.counter.pos.x - 1.45 + k * 0.62, 1.0, this.counter.pos.z - 0.2);
      this.dyn.add(g);
      return g;
    });
    this.counter.extras = prods.map((_, k) => this.counter.extras[k] ?? 0);
    this.syncCounterExtras();
    // mesadas de preparación
    const oldPreps = this.preps;
    this.preps = [];
    for (const at of this.bigShop ? B.PREP_TABLES.kitchen : B.PREP_TABLES.mini) {
      const g = M.makePrepTable();
      // con la máquina comprada, la mesada tiene la máquina arriba (el cocinero saca la pre-pizza y la lleva al horno)
      if (this.bigShop && Save.has('machine')) g.add(M.makeDoughMachine(Save.has('machine2')));
      g.position.set(at[0], 0, at[1]);
      this.world.add(g);
      const bar = M.makeProgressBar();
      g.add(bar);
      const rawGroup = new THREE.Group();
      const outward = at[0] < 0 ? -1 : 1;
      let front = new THREE.Vector3(at[0], 0, at[1] + 1.0);
      if (this.bigShop && Save.has('machine')) {
        // la máquina deja las prepizzas en una mesita al costado (hacia afuera)
        const rt = M.makeSideTable();
        rt.position.set(outward * B.KITCHEN.rawTableDx, 0, 0);
        g.add(rt);
        rawGroup.position.set(outward * B.KITCHEN.rawTableDx, B.OVEN.tableH + 0.02, 0);
        rawGroup.userData.column = true;
        front = new THREE.Vector3(at[0] + outward * B.KITCHEN.rawTableDx, 0, at[1] + 0.9);
      } else rawGroup.position.set(0.55, 0.98, 0.15);
      g.add(rawGroup);
      const old = oldPreps[this.preps.length];
      const prep: Prep = { pos: g.position.clone(), front, bar, raw: old?.raw ?? 0, rawGroup, machT: 0 };
      syncRaw(rawGroup, prep.raw);
      this.preps.push(prep);
      this.obstacles.push({ x0: at[0] - 0.95, x1: at[0] + 0.95, z0: at[1] - 0.5, z1: at[1] + 0.5 });
    }

    // chefs
    const wantHelpers = (['helper1', 'helper2', 'helper3'] as B.PadId[]).filter((h) => Save.has(h)).length;
    while (this.helpers.length < wantHelpers) {
      const m = M.makePerson(0x2f7dd1, { chef: true, staff: true });
      const pos = new THREE.Vector3(-3 + this.helpers.length, 0, 0);
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      this.helpers.push({ m, pos, carry: 0, raw: 0, prepT: 0, cd: 0, oven: null, prep: null });
    }
    while (this.helpers.length > wantHelpers) this.dyn.remove(this.helpers.pop()!.m.group);
    // si la cocina se mudó atrás, los chefs pasan a la cocina
    if (this.bigShop) {
      this.helpers.forEach((h, i) => {
        if (h.pos.z > B.LAYOUT.big.kitchenWall) h.pos.set(-1 + i, 0, B.LAYOUT.big.kitchenWall - 1.2);
        h.oven = null;
        h.prep = null;
      });
    }

    // empleado de mostrador (lleva de la mesada al mostrador)
    if (Save.has('runner') && !this.cashier) {
      const m = M.makePerson(0xffb703, { pants: 0x2a2f3a, staff: true });
      const pos = new THREE.Vector3(0, 0, B.LAYOUT.big.kitchenWall + 1.2);
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      this.cashier = { m, pos, carry: 0, cd: 0, extra: 0, extraIdx: 0 };
    } else if (!Save.has('runner') && this.cashier) {
      this.dyn.remove(this.cashier.m.group);
      this.cashier = null;
    }

    // mozos
    // el salón viene con un mozo incluido (sin mozo las mesas se enojan enseguida)
    const wantWaiters = (['dining', 'waiter1', 'waiter2', 'waiter3'] as B.PadId[]).filter((h) => Save.has(h)).length;
    while (this.waiters.length < wantWaiters) {
      const m = M.makePerson(0x1f2d3d, { pants: 0x111111, staff: true });
      m.body.add(M.box(0.2, 0.08, 0.04, 0xd9443a, 0, 1.0, 0.21)); // moñito
      const pos = new THREE.Vector3(3 + this.waiters.length, 0, 3.5);
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      const dirtyG = new THREE.Group();
      dirtyG.position.copy(m.stack.position);
      m.stack.parent?.add(dirtyG);
      this.waiters.push({ m, pos, carry: 0, cd: 0, target: null, targets: [], dirty: 0, bus: null, dirtyG });
    }
    while (this.waiters.length > wantWaiters) this.dyn.remove(this.waiters.pop()!.m.group);

    // recepcionista con su atril en la puerta
    if (this.receptionist) {
      this.dyn.remove(this.receptionist.group);
      this.receptionist = null;
    }
    if (Save.has('reception')) {
      const [px, pz] = B.RECEPTION.podium;
      this.world.add(M.box(0.5, 1.1, 0.8, 0x5a3a1b, px - 0.7, 0, pz));
      this.world.add(M.box(0.6, 0.06, 0.9, M.C.yellow, px - 0.7, 1.1, pz));
      this.obstacles.push({ x0: px - 0.95, x1: px - 0.45, z0: pz - 0.4, z1: pz + 0.4 });
      const r = M.makePerson(0xd94f8a, { hair: 0x1b1b1b, pants: 0x2a2f3a, staff: true });
      r.group.position.set(px, 0, pz);
      r.group.rotation.y = -Math.PI / 2;
      this.dyn.add(r.group);
      this.receptionist = r;
      this.host.pos.set(px, 0, pz);
      this.host.mode = 'idle';
      for (const d of this.host.group) if (d.state === 'follow') d.state = 'toSeat';
      this.host.group = [];
    }
    // lavaplatos (desde NY)
    const wantWasher = Save.has('dishwasher') && this.dishesOn;
    if (this.washer && !wantWasher) {
      this.dyn.remove(this.washer.group);
      this.washer = null;
    }
    if (wantWasher && !this.washer) {
      const m = M.makePerson(0x7fc8f8, { pants: 0x2a2f3a, staff: true });
      m.group.position.set(B.DISH.x + 0.35, 0, B.LAYOUT.big.kitchenWall - 0.75);
      m.group.rotation.y = 0;
      this.dyn.add(m.group);
      this.washer = m;
    }

    if (Save.has('delivery')) this.buildParking();
    // ventanillas (las dos en la pared izquierda, dan al playón)
    for (const kind of ['delivery', 'drive'] as const) {
      let w = this.windows.find((x) => x.kind === kind);
      if (!Save.has(kind)) {
        if (w) {
          for (const v of w.vehicles) {
            this.dyn.remove(v.group);
            if (v.walker) this.dyn.remove(v.walker.group);
          }
          if (w.staff) this.dyn.remove(w.staff.m.group);
          this.windows = this.windows.filter((x) => x !== w);
        }
        continue;
      }
      if (!w) {
        w = { kind, cfg: B.WINDOWS[kind], vehicles: [], t: 0, staff: null };
        this.windows.push(w);
      }
      const cfg = w.cfg;
      // marco de la ventanilla y cartel sobre la pared
      const sx = Math.sign(cfg.spot[0]);
      const wx = sx * B.LAYOUT.big.x;
      // ventanilla abierta: mostrador bajo con un toldito, sin pared arriba (se ve todo)
      this.world.add(M.box(0.7, 0.1, 2.0, M.C.yellow, wx, 1.1, cfg.spot[1]));
      for (const dz of [-0.95, 0.95]) this.world.add(M.cyl(0.05, 1.9, M.C.dark, wx + sx * 0.3, 1.1, cfg.spot[1] + dz, 6));
      this.world.add(M.box(0.9, 0.06, 2.2, kind === 'drive' ? 0x2f7dd1 : 0xd9443a, wx + sx * 0.3, 3.0, cfg.spot[1]));
      const sg = M.makeSign(cfg.sign, 2.0, 0.42, kind === 'drive' ? '#2f7dd1' : '#d9443a');
      sg.position.set(wx + sx * 0.75, 2.75, cfg.spot[1]);
      sg.rotation.y = sx * Math.PI / 2;
      this.world.add(sg);
      const staffPad = kind === 'delivery' ? 'deliveryStaff' : 'driveStaff';
      if (Save.has(staffPad) && !w.staff) {
        const m = M.makePerson(kind === 'drive' ? 0x2f7dd1 : 0xd9443a, { pants: 0x2a2f3a, staff: true });
        const pos = new THREE.Vector3(cfg.spot[0], 0, cfg.spot[1]);
        m.group.position.copy(pos);
        this.dyn.add(m.group);
        w.staff = { m, pos, carry: 0, cd: 0 };
      }
    }

    // clientes iniciales
    if (fresh) {
      for (const c of this.customers) this.dyn.remove(c.m.group);
      this.customers = [];
      const n = Save.data.sold === 0 ? B.CUSTOMER.startQueue : 2;
      for (let i = 0; i < n; i++) this.spawnCustomer(this.queueSpot(0, i), 0);
    }
    this.syncCounter();
    this.counter.pileGroup.position.set(this.counter.pos.x, 1.03, this.counter.pos.z);
    this.pass.pileGroup.visible = this.bigShop;
    this.pass.pileGroup.position.set(this.pass.pos.x, 0.98, this.pass.pos.z);
    syncStack(this.pass.pileGroup, this.pass.pile, 'counter');

    this.refreshPads();
    this.mergeStatic();
    this.resize();
  }

  /**
   * Junta en una sola malla todo lo que no se mueve y comparte material (paredes, vecinos, árboles...).
   * Pasa de ~900 dibujos por cuadro a ~150: clave para celulares flojos.
   */
  /** Decoración con modelos KayKit (heladeras, cajones, plantas, hidrantes...). Sin modelos, no pone nada. */
  private buildDecor() {
    const put = (name: string, scale: number, x: number, z: number, rot = 0, y = 0) => {
      const g = K2.get(name, 0, { scale });
      if (!g) return;
      g.rotation.y = rot;
      g.position.set(x, y, z);
      this.world.add(g);
    };
    for (const d of B.DECOR.street) put(d[0], d[1], d[2], d[3], d[4] ?? 0);
    if (this.bigShop) for (const d of B.DECOR.kitchen) put(d[0], d[1], d[2], d[3], d[4] ?? 0, d[5] ?? 0);
    else for (const d of B.DECOR.mini) put(d[0], d[1], d[2], d[3], d[4] ?? 0, d[5] ?? 0);
    if (Save.has('dining')) for (const d of B.DECOR.dining) put(d[0], d[1], d[2], d[3], d[4] ?? 0, d[5] ?? 0);
    const E = B.EXTRAS;
    const at = (o: THREE.Object3D, p: [number, number], rot = 0) => {
      o.position.set(p[0], 0, p[1]);
      o.rotation.y = rot;
      this.world.add(o);
    };
    at(M.makeSidewalkBoard(), E.sidewalkBoard, 0.3);
    if (this.bigShop) {
      at(M.makeMenuBoard(), E.menuBoard);
      at(M.makeDirtyPlates(), E.dirtyPlates, Math.PI / 2);
    }
    if (Save.has('dining')) {
      at(M.makeWC(this.look.trim), E.wc);
      this.obstacles.push({ x0: E.wc[0] - 0.45, x1: E.wc[0] + 0.45, z0: E.wc[1] - 0.45, z1: E.wc[1] + 0.45 });
      at(M.makeCoatRack(), E.coatRack);
    }
  }

  /**
   * Detalles de la cocina: depósito de insumos con puerta (bolsas de harina, latas, cajones de tomate, quesos),
   * estantes con frascos en la pared del fondo, riel de comandas sobre la ventana, tachos y balde.
   */
  private buildKitchenDetails(trim: number, wallC: number) {
    const g = B.LAYOUT.big;
    const S = B.STORAGE;
    const add = (o: THREE.Object3D) => this.world.add(o);
    // depósito: dos paredes y una puerta
    const wall = (x0: number, z0: number, x1: number, z1: number) => {
      const w = Math.max(0.2, Math.abs(x1 - x0));
      const d = Math.max(0.2, Math.abs(z1 - z0));
      add(M.box(w, S.wallH, d, wallC, (x0 + x1) / 2, 0, (z0 + z1) / 2));
      add(M.box(w + 0.04, 0.08, d + 0.04, trim, (x0 + x1) / 2, S.wallH, (z0 + z1) / 2));
      this.obstacles.push({ x0: Math.min(x0, x1) - 0.1, x1: Math.max(x0, x1) + 0.1, z0: Math.min(z0, z1) - 0.1, z1: Math.max(z0, z1) + 0.1 });
    };
    wall(S.x0, g.back, S.x0, S.z1);
    wall(S.x0, S.z1, S.door[0], S.z1);
    wall(S.door[1], S.z1, g.x, S.z1);
    const floor = M.box(g.x - S.x0, 0.025, S.z1 - g.back, 0xb9a58a, (S.x0 + g.x) / 2, 0, (S.z1 + g.back) / 2);
    floor.castShadow = false;
    add(floor);
    const sg = M.makeSign('STORAGE', 1.5, 0.32, '#5a6470');
    sg.position.set((S.door[0] + S.door[1]) / 2, S.wallH + 0.25, S.z1 + 0.12);
    add(sg);
    // estantes con latas (fondo) y bolsas de harina / cajones (costado)
    for (const sx of [S.x0 + 0.9, S.x0 + 2.0]) {
      const sh = M.makeShelf();
      sh.position.set(sx, 0, g.back + 0.35);
      add(sh);
    }
    for (let i = 0; i < 4; i++) add(M.makeFlourSack((S.x0 + 0.45) + (i % 2) * 0.55, S.z1 - 0.5 - Math.floor(i / 2) * 0.6, i * 0.7));
    for (const [n, x, z] of [['crate_tomatoes', g.x - 0.5, S.z1 - 0.5], ['crate_cheese', g.x - 0.5, S.z1 - 1.1], ['crate_onions', g.x - 0.5, S.z1 - 0.5]] as [string, number, number][]) {
      const c = K2.get(n, 0, { scale: 0.4 });
      if (!c) continue;
      c.position.set(x, n === 'crate_onions' ? 0.37 : 0, z);
      c.rotation.y = -Math.PI / 2;
      add(c);
    }
    // estantes con frascos en la pared del fondo de la cocina (entre los hornos)
    for (const x of S.backShelves) {
      const sh = M.makeWallShelf();
      sh.position.set(x, 1.6, g.back + 0.2);
      add(sh);
    }
    // riel de comandas arriba de la ventana de la cocina
    const rail = M.makeTicketRail(B.LAYOUT.pass.len);
    rail.position.set(B.LAYOUT.pass.x, 1.75, g.kitchenWall - 0.1);
    add(rail);
    // tachos y balde
    for (const [x, z] of S.bins) add(M.makeBin(x, z));
  }

  /** Patio al costado del salón: piso, cerco bajo, cartel, sombrillas y decoración de la ciudad. */
  private buildPatio() {
    const P = B.PATIO;
    const lk = P.looks[Save.data.city % P.looks.length];
    const add = (o: THREE.Object3D) => this.world.add(o);
    const floor = M.box(P.x1 - P.x0, 0.04, P.z1 - P.z0, lk.floor, (P.x0 + P.x1) / 2, 0, (P.z0 + P.z1) / 2);
    floor.castShadow = false;
    add(floor);
    // juntas del piso
    for (let x = P.x0 + 1.4; x < P.x1; x += 1.4) {
      const j = M.box(0.03, 0.045, P.z1 - P.z0, 0x000000, x, 0, (P.z0 + P.z1) / 2);
      (j.material as THREE.MeshToonMaterial).transparent = true;
      (j.material as THREE.MeshToonMaterial).opacity = 0.12;
      j.castShadow = false;
      add(j);
    }
    // cerco bajo (atrás, derecha y adelante)
    const fence = (x0: number, z0: number, x1: number, z1: number) => {
      const w = Math.max(0.12, Math.abs(x1 - x0));
      const d = Math.max(0.12, Math.abs(z1 - z0));
      add(M.box(w, P.fenceH, d, lk.fence, (x0 + x1) / 2, 0, (z0 + z1) / 2));
      add(M.box(w + 0.08, 0.08, d + 0.08, 0xffffff, (x0 + x1) / 2, P.fenceH, (z0 + z1) / 2));
      this.obstacles.push({ x0: Math.min(x0, x1) - 0.06, x1: Math.max(x0, x1) + 0.06, z0: Math.min(z0, z1) - 0.06, z1: Math.max(z0, z1) + 0.06 });
    };
    fence(P.x0, P.z0, P.x1, P.z0);
    fence(P.x1, P.z0, P.x1, P.z1);
    fence(P.x0, P.z1, P.x1, P.z1);
    // cartel sobre el cerco de adelante
    const sg = M.makeSign(lk.name, 2.6, 0.5, '#' + lk.fence.toString(16).padStart(6, '0'));
    sg.position.set((P.x0 + P.x1) / 2, 1.2, P.z1 + 0.1);
    add(sg);
    for (const x of [(P.x0 + P.x1) / 2 - 1.2, (P.x0 + P.x1) / 2 + 1.2]) add(M.box(0.08, 1.2, 0.08, lk.fence, x, 0, P.z1 + 0.05));
    // sombrillas en las mesas
    for (const [x, z] of P.tables) {
      const u = M.makeParasol(lk.umbrella[0], lk.umbrella[1]);
      u.position.set(x, 0, z);
      add(u);
    }
    // decoración propia de la ciudad
    if (lk.extra === 'lights') {
      for (const z of [3.9, 6.5]) {
        const l = M.makeStringLights(P.x1 - P.x0 - 0.6);
        l.position.set((P.x0 + P.x1) / 2, 0, z);
        add(l);
      }
    } else if (lk.extra === 'cherry') {
      for (const [x, z] of [[15.0, 1.4], [15.0, 9.8]]) {
        const t = M.makeCherry(0.7);
        t.position.set(x, 0, z);
        add(t);
      }
      for (const z of [3.9, 6.5]) {
        const l = M.makeLantern();
        l.position.set(15.2, 0, z);
        add(l);
      }
    } else if (lk.extra === 'flowers') {
      for (let x = P.x0 + 0.8; x < P.x1 - 0.4; x += 1.5) {
        const f = M.makeFlowerPot(x % 3 < 1.5 ? 0xd9443a : 0xf2c230);
        f.position.set(x, P.fenceH, P.z1);
        add(f);
      }
    } else if (lk.extra === 'palm') {
      for (const [x, z] of [[15.0, 1.4], [15.0, 9.8]]) {
        const t = M.makePalm(0.8);
        t.position.set(x, 0, z);
        add(t);
      }
    }
  }

  // ---------- Caminos en el salón ----------
  private navGrid: Uint8Array | null = null;
  private navVer = 0;
  private navCache = new WeakMap<object, { tx: number; tz: number; ver: number; pts: THREE.Vector3[] }>();
  /** ¿El punto está adentro del salón? */
  private inDining(v: THREE.Vector3) {
    const N = B.NAV;
    return v.x > N.inX && v.x < this.navX1 && v.z > N.z0 && v.z < N.z1 - 0.1;
  }
  get navX1() {
    return Save.has('patio') ? B.PATIO.navX1 : B.NAV.x1;
  }
  private buildNav() {
    const N = B.NAV;
    const nx = Math.ceil((this.navX1 - N.x0) / N.cell);
    const nz = Math.ceil((N.z1 - N.z0) / N.cell);
    const g = new Uint8Array(nx * nz);
    for (let iz = 0; iz < nz; iz++) {
      for (let ix = 0; ix < nx; ix++) {
        const x = N.x0 + (ix + 0.5) * N.cell;
        const z = N.z0 + (iz + 0.5) * N.cell;
        for (const b of this.obstacles) {
          if (x > b.x0 - N.pad && x < b.x1 + N.pad && z > b.z0 - N.pad && z < b.z1 + N.pad) {
            g[iz * nx + ix] = 1;
            break;
          }
        }
      }
    }
    this.navGrid = g;
  }
  /**
   * Próximo punto hacia `target` esquivando los muebles del salón (si los dos puntos están adentro).
   * Devuelve el mismo `target` cuando ya va derecho.
   */
  private nav(key: object, pos: THREE.Vector3, target: THREE.Vector3) {
    if (!this.inDining(pos) || !this.inDining(target)) return target;
    if (!this.navGrid) this.buildNav();
    let c = this.navCache.get(key);
    if (!c || c.ver !== this.navVer || Math.abs(c.tx - target.x) > 0.2 || Math.abs(c.tz - target.z) > 0.2) {
      c = { tx: target.x, tz: target.z, ver: this.navVer, pts: this.navPath(pos, target) };
      this.navCache.set(key, c);
    }
    while (c.pts.length && dist2(pos, c.pts[0]) < 0.1) c.pts.shift();
    // el último tramo va derecho al destino real (no a una copia)
    return c.pts.length > 1 ? c.pts[0] : target;
  }
  private navPath(from: THREE.Vector3, to: THREE.Vector3): THREE.Vector3[] {
    const N = B.NAV;
    const g = this.navGrid!;
    const nx = Math.ceil((this.navX1 - N.x0) / N.cell);
    const nz = Math.ceil((N.z1 - N.z0) / N.cell);
    const cellOf = (v: THREE.Vector3) => {
      const ix = Math.max(0, Math.min(nx - 1, Math.floor((v.x - N.x0) / N.cell)));
      const iz = Math.max(0, Math.min(nz - 1, Math.floor((v.z - N.z0) / N.cell)));
      return iz * nx + ix;
    };
    const s = cellOf(from);
    const t = cellOf(to);
    if (s === t) return [];
    const cost = (i: number) => (g[i] ? N.blockedCost : 1);
    const H = (i: number) => Math.hypot((i % nx) - (t % nx), Math.floor(i / nx) - Math.floor(t / nx));
    const gs = new Float32Array(nx * nz).fill(Infinity);
    const prev = new Int32Array(nx * nz).fill(-1);
    const open: number[] = [s];
    const f = new Float32Array(nx * nz).fill(Infinity);
    gs[s] = 0;
    f[s] = H(s);
    const closed = new Uint8Array(nx * nz);
    let guard = 0;
    while (open.length && guard++ < 6000) {
      let bi = 0;
      for (let k = 1; k < open.length; k++) if (f[open[k]] < f[open[bi]]) bi = k;
      const cur = open.splice(bi, 1)[0];
      if (cur === t) break;
      closed[cur] = 1;
      const cx = cur % nx;
      const cz = Math.floor(cur / nx);
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dz) continue;
          const x = cx + dx;
          const z = cz + dz;
          if (x < 0 || z < 0 || x >= nx || z >= nz) continue;
          const n = z * nx + x;
          if (closed[n]) continue;
          const ng = gs[cur] + (dx && dz ? 1.414 : 1) * cost(n);
          if (ng < gs[n]) {
            gs[n] = ng;
            f[n] = ng + H(n);
            prev[n] = cur;
            if (!open.includes(n)) open.push(n);
          }
        }
      }
    }
    if (prev[t] < 0) return [];
    const cells: number[] = [];
    for (let i = t; i !== s && i >= 0; i = prev[i]) cells.push(i);
    cells.reverse();
    const pt = (i: number) => new THREE.Vector3(N.x0 + ((i % nx) + 0.5) * N.cell, 0, N.z0 + (Math.floor(i / nx) + 0.5) * N.cell);
    // se saltean puntos mientras haya línea libre (camino más natural)
    const free = (a: THREE.Vector3, b: THREE.Vector3) => {
      const d = Math.hypot(b.x - a.x, b.z - a.z);
      const n = Math.ceil(d / (N.cell * 0.5));
      for (let k = 1; k < n; k++) {
        const v = new THREE.Vector3(a.x + ((b.x - a.x) * k) / n, 0, a.z + ((b.z - a.z) * k) / n);
        if (g[cellOf(v)]) return false;
      }
      return true;
    };
    const out: THREE.Vector3[] = [];
    let at = from.clone();
    let k = 0;
    while (k < cells.length) {
      let j = cells.length - 1;
      while (j > k && !free(at, pt(cells[j]))) j--;
      const p = j === cells.length - 1 ? to.clone() : pt(cells[j]);
      out.push(p);
      at = p;
      k = j + 1;
    }
    return out;
  }

  /** Look de la ciudad actual. */
  get look() {
    return B.CITY_LOOK[Save.data.city % B.CITY_LOOK.length];
  }
  /** Lo que hace única a cada ciudad afuera: rascacielos, farolitos, la torre, el mar. */
  private buildCityExtra() {
    const ex = this.look.extra;
    const g = B.LAYOUT.big;
    if (ex === 'lanterns') {
      for (let x = -9; x <= 9; x += 1.8) {
        const l = M.makeLantern();
        l.position.set(x, 3.0, (this.bigShop ? g.front : B.LAYOUT.mini.front) + 0.5);
        this.world.add(l);
      }
    } else if (ex === 'eiffel') {
      const t = M.makeEiffel(18);
      t.position.set(-6, 0, -30);
      this.world.add(t);
    } else if (ex === 'sea') {
      const sea = M.box(200, 0.04, 40, 0x3fb6d9, 0, 0.02, -40);
      sea.castShadow = false;
      this.world.add(sea);
      const sand = M.box(200, 0.03, 6, 0xf3dc9e, 0, 0.01, -18.5);
      sand.castShadow = false;
      this.world.add(sand);
    } else if (ex === 'skyline') {
      for (let i = 0; i < 8; i++) {
        const h = 14 + ((i * 7) % 5) * 3;
        const t = M.box(5, h, 5, [0x8a94a6, 0x6f7b8f, 0xa8b0bd][i % 3], -30 + i * 8.5, 0, -24 - (i % 2) * 4);
        this.world.add(t);
        for (let y = 2; y < h - 1; y += 2.2) this.world.add(M.box(5.05, 0.5, 5.05, 0xcfe6f5, -30 + i * 8.5, y, -24 - (i % 2) * 4));
      }
    }
  }

  private mergeStatic() {
    this.world.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.world.matrixWorld).invert();
    const buckets = new Map<string, { mat: THREE.Material; cast: boolean; recv: boolean; geos: THREE.BufferGeometry[]; meshes: THREE.Mesh[] }>();
    const eligible = (o: THREE.Object3D) => {
      for (let p = o.parent; p && p !== this.world; p = p.parent) if (!p.userData.static || !p.visible) return false;
      return o.visible;
    };
    this.world.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || !mesh.material.userData.shared || !eligible(mesh)) return;
      const key = mesh.material.uuid + (mesh.castShadow ? 'c' : '') + (mesh.receiveShadow ? 'r' : '');
      let b = buckets.get(key);
      if (!b) buckets.set(key, (b = { mat: mesh.material, cast: mesh.castShadow, recv: mesh.receiveShadow, geos: [], meshes: [] }));
      const geo = toFloatGeo(mesh.geometry);
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld));
      for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') geo.deleteAttribute(k);
      b.geos.push(geo.index ? geo : geo);
      b.meshes.push(mesh);
    });
    for (const b of buckets.values()) {
      if (b.meshes.length < 2) continue;
      // todas indexadas o todas sin índice
      const geos = b.geos.map((g) => (g.index ? g.toNonIndexed() : g));
      let merged: THREE.BufferGeometry | null = null;
      try {
        merged = mergeGeometries(geos, false);
      } catch {
        merged = null;
      }
      if (!merged) continue;
      for (const m of b.meshes) m.parent?.remove(m);
      const big = new THREE.Mesh(merged, b.mat);
      big.castShadow = b.cast;
      big.receiveShadow = b.recv;
      big.userData.merged = true;
      this.world.add(big);
      const ol = M.outlineOf(big);
      ol.userData.merged = true;
      this.world.add(ol);
    }
  }

  private playerRing = M.makePlayerRing();
  private street = new THREE.Group();
  private traffic: { g: THREE.Object3D; dir: number; speed: number }[] = [];
  private walkers: { m: M.PersonModel; dir: number; speed: number }[] = [];
  /** Autos que pasan por la calle y gente que camina por la vereda de enfrente (no son clientes). */
  private buildStreet() {
    const S = B.STREET;
    const colors = [0xd9443a, 0x2f7dd1, 0xf2c230, 0x37b37e, 0xffffff, 0x9b5de5];
    for (let i = 0; i < S.cars; i++) {
      const dir = i % 2 ? -1 : 1;
      const g = M.makeCar(colors[i % colors.length]);
      g.rotation.y = (dir * Math.PI) / 2;
      g.position.set(-S.span + ((i * 2 * S.span) / S.cars) % (2 * S.span), 0, dir > 0 ? S.laneA : S.laneB);
      this.street.add(g);
      this.traffic.push({ g, dir, speed: S.carSpeed });
    }
    const shirts = [0x9b5de5, 0xf15bb5, 0x00bbf9, 0x00f5d4, 0xfee440, 0xff924c, 0x6a994e];
    for (let i = 0; i < S.walkers; i++) {
      const dir = i % 2 ? -1 : 1;
      const m = M.makePerson(shirts[i % shirts.length], { hair: i % 3 ? 0x2b1b0e : 0xd9a441 });
      m.group.position.set(-S.span + ((i * 2 * S.span) / S.walkers + i * 3) % (2 * S.span), 0, S.walkZ + (dir > 0 ? -0.4 : 0.4));
      m.group.rotation.y = (dir * Math.PI) / 2;
      this.street.add(m.group);
      this.walkers.push({ m, dir, speed: S.walkSpeed * (0.8 + (i % 4) / 10) });
    }
  }
  private updateStreet(dt: number) {
    const S = B.STREET;
    const wrap = (o: THREE.Object3D, dir: number) => {
      if (dir > 0 && o.position.x > S.span) o.position.x = -S.span;
      if (dir < 0 && o.position.x < -S.span) o.position.x = S.span;
    };
    // autos del juego (clientes, delivery) que están en la calle: el tránsito frena detrás de ellos
    const others: THREE.Vector3[] = [];
    for (const o of this.dyn.children) if (o.userData.vehicle && o.position.z > S.laneA - 2) others.push(o.position);
    for (const c of this.traffic) {
      const p = c.g.position;
      let blocked = false;
      for (const q of [...others, ...this.traffic.filter((t) => t !== c).map((t) => t.g.position)]) {
        const ahead = (q.x - p.x) * c.dir;
        if (Math.abs(q.z - p.z) < 1.6 && ahead > 0 && ahead < S.gap) blocked = true;
      }
      if (!blocked) p.x += c.dir * c.speed * dt;
      wrap(c.g, c.dir);
    }
    for (const w of this.walkers) {
      w.m.group.position.x += w.dir * w.speed * dt;
      wrap(w.m.group, w.dir);
      M.animatePerson(w.m, this.time + w.speed, true);
    }
    const arrow = this.playerRing.getObjectByName('arrow');
    if (arrow) arrow.position.y = 2.35 + Math.sin(this.time * 5) * 0.12;
  }

  private earnAcc = 0;
  private rateT = 0;
  /** Al volver: lo que ganó tu local mientras no estabas y el regalo del día (con racha). */
  private welcomeBack() {
    const O = B.OFFLINE;
    const steps: (() => void)[] = [];
    const away = Save.data.lastSeen ? (Date.now() - Save.data.lastSeen) / 1000 : 0;
    const offline = Math.round(Math.min(away, O.maxHours * 3600) * Save.data.rate * O.share);
    if (away >= O.minSeconds && offline >= O.minMoney) {
      steps.push(() => this.welcomeModal('💤 While you were away', `Your staff kept the ovens hot for ${fmtTime(Math.min(away, O.maxHours * 3600))}.<br><b style="display:inline-block;margin-top:8px;font-size:30px;color:#2a9d3a">+$${fmt(offline)}</b>`, 'COLLECT', offline));
    }
    const day = new Date().toISOString().slice(0, 10);
    if (Save.data.giftDay !== day) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      Save.data.streak = Save.data.giftDay === yesterday ? Math.min(Save.data.streak + 1, O.streakMax) : 1;
      Save.data.giftDay = day;
      const gift = Math.round(Math.max(O.giftMin, Save.data.rate * O.giftSeconds) * Save.data.streak);
      const dots = Array.from({ length: O.streakMax }, (_, i) => (i < Save.data.streak ? '🍕' : '⚪')).join('');
      steps.push(() => this.welcomeModal(`🎁 Daily gift · day ${Save.data.streak}`, `Come back every day for a bigger gift!<br>${dots}<br><b style="display:inline-block;margin-top:8px;font-size:30px;color:#2a9d3a">+$${fmt(gift)}</b>`, 'CLAIM', gift));
    }
    if (!steps.length) return;
    this.paused = true;
    const next = () => {
      const s = steps.shift();
      if (s) s();
      else {
        this.paused = false;
        Save.save();
      }
    };
    this.welcomeNext = next;
    next();
  }
  private welcomeNext: () => void = () => {};
  private welcomeModal(title: string, body: string, button: string, money: number) {
    this.hud.modal(title, body, button, () => {
      Save.data.money += money;
      Sound.fanfare();
      this.welcomeNext();
    });
  }

  /** Los negocios vecinos que todavía no compraste (con FOR SALE si es el próximo). */
  private buildNeighbors() {
    const next = new Set(this.visiblePadIds());
    for (const lot of Object.values(B.LOTS)) {
      if (Save.has(lot.pad)) continue;
      const alley = lot === B.LOTS.back ? B.ALLEY : 0; // el de atrás deja un pasillo
      const w = lot.x1 - lot.x0 - 0.6;
      const d = lot.z1 - lot.z0 - 0.6 - alley;
      const near = (lot.x0 + lot.x1) / 2 + (lot.z0 + lot.z1) / 2 > 4; // queda entre la cámara y tu local
      const which = lot === B.LOTS.back ? 'back' : lot === B.LOTS.left ? 'left' : 'right';
      const own = B.CITY_LOTS[Save.data.city % B.CITY_LOTS.length][which];
      const n = M.makeNeighbor(w, d, own[1], own[0], next.has(lot.pad), near, lot === B.LOTS.back);
      n.position.set((lot.x0 + lot.x1) / 2, 0, (lot.z0 + lot.z1) / 2 - alley / 2);
      if (alley) {
        const ground = M.box(lot.x1 - lot.x0, 0.03, alley + 0.8, 0x8f8a80, (lot.x0 + lot.x1) / 2, 0, lot.z1 - (alley + 0.8) / 2 + 0.3);
        ground.castShadow = false;
        this.world.add(ground);
        for (const [x, c] of [[-6, 0x2f7d4f], [-4.8, 0x3a6fb0], [6.5, 0x2f7d4f]] as [number, number][]) this.world.add(M.box(0.9, 0.9, 0.7, c, x, 0, lot.z1 - alley / 2 - 0.2)); // contenedores
        for (const x of [5, 5.6]) this.world.add(M.box(0.5, 0.4, 0.5, 0xc89b6d, x, 0, lot.z1 - alley / 2));
      }
      this.world.add(n);
      this.obstacles.push({ x0: lot.x0 + 0.3, x1: lot.x1 - 0.3, z0: lot.z0 + 0.3, z1: lot.z1 - 0.3 - alley });
    }
  }

  /** Paredes, pisos y muebles fijos del local según la etapa. */
  private buildShop(stage: number) {
    const L = B.LAYOUT;
    const look = this.look;
    const napoli = Save.data.city % B.CITY_LOOK.length === 0;
    const wallC = stage >= 2 || !napoli ? look.wall : M.C.wall;
    const trim = stage >= 2 || !napoli ? look.trim : M.C.roof;
    const signBg = stage >= 2 || !napoli ? look.signBg : '#c8362e';
    const floorC: [string, string] = napoli ? ['#f6c843', '#fff6dc'] : look.floor;
    /** Pared de (x0,z0) a (x1,z1) (sólo horizontales o verticales). También frena al jugador. */
    const wall = (x0: number, z0: number, x1: number, z1: number, h: number, color = wallC) => {
      const w = Math.max(0.3, Math.abs(x1 - x0));
      const d = Math.max(0.3, Math.abs(z1 - z0));
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      this.world.add(M.box(w, h, d, color, cx, 0, cz));
      this.world.add(M.box(w + 0.06, 0.12, d + 0.06, trim, cx, h, cz));
      this.obstacles.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
    };
    const sign = (text: string, w: number, x: number, z: number, h: number) => {
      const sg = M.makeSign(text, w, w * 0.18, signBg);
      sg.position.set(x, h + w * 0.12, z + 0.18);
      this.world.add(sg);
    };
    if (stage === 0) {
      // local chico: horno a la vista, mostrador al frente
      const m = L.mini;
      this.world.add(checkerFloor(m.x * 2, m.front - m.back, 0, (m.front + m.back) / 2, floorC));
      wall(-m.x, m.back, m.x, m.back, 2.6);
      wall(-m.x, m.back, -m.x, -0.3, 2.6);
      wall(m.x, m.back, m.x, -0.3, 2.6);
      // costados y frente bajitos hasta la vereda, con la puerta de entrada
      wall(-m.x, -0.3, -m.x, m.front, 1.1);
      wall(m.x, -0.3, m.x, m.front, 1.1);
      wall(-m.x, m.front, L.frontDoor[0], m.front, 1.1);
      wall(L.frontDoor[1], m.front, m.x, m.front, 1.1);
      const portal = M.makeEntrance(L.frontDoor[1] - L.frontDoor[0], trim, wallC, 'PIZZA EMPIRE', signBg);
      portal.position.set((L.frontDoor[0] + L.frontDoor[1]) / 2, 0, m.front);
      this.world.add(portal);
      sign('PIZZA', 4.2, 0, m.back, 2.6);
      const awn = M.box(m.x * 2 + 0.4, 0.1, 1.2, M.C.yellow, 0, 2.6, m.back + 0.5);
      this.world.add(awn);
      return;
    }
    const g = L.big;
    const own = { left: Save.has('orderHall'), right: Save.has('dining') };
    const xL = own.left ? -g.x : B.LOTS.left.x1;
    const xR = own.right ? g.x : B.LOTS.right.x0;
    // piso del salón (a cuadros, sólo lo que es tuyo) y de la cocina (gris)
    this.world.add(checkerFloor(xR - xL, g.front - g.kitchenWall, (xL + xR) / 2, (g.front + g.kitchenWall) / 2, floorC));
    this.world.add(tileFloor(g.x * 2, g.kitchenWall - g.back, 0, (g.kitchenWall + g.back) / 2));
    // pared del fondo con el cartel
    wall(-g.x, g.back, g.x, g.back, 3.4);
    sign(stage >= 2 ? look.sign : 'PIZZERIA', 8, 0, g.back, 3.4);
    // pared de la cocina: ventana con la mesada en el medio y puerta a la derecha
    const pl = L.pass.len / 2;
    // pared de la cocina bajita para ver todo lo que pasa adentro
    wall(-g.x, g.kitchenWall, L.pass.x - pl, g.kitchenWall, B.KITCHEN.frontWallH);
    wall(L.pass.x + pl, g.kitchenWall, L.kitchenDoor[0], g.kitchenWall, B.KITCHEN.frontWallH);
    this.dish = null;
    if (this.dishesOn) {
      // ventanita de la pileta en la pared de la cocina
      const D = B.DISH;
      const hl = D.len / 2;
      wall(L.kitchenDoor[1], g.kitchenWall, D.x - hl, g.kitchenWall, B.KITCHEN.frontWallH);
      wall(D.x + hl, g.kitchenWall, g.x, g.kitchenWall, B.KITCHEN.frontWallH);
      const pit = M.makeDishPit(D.len);
      pit.position.set(D.x, 0, g.kitchenWall);
      this.world.add(pit);
      this.obstacles.push({ x0: D.x - hl, x1: D.x + hl, z0: g.kitchenWall - 0.45, z1: g.kitchenWall + 0.45 });
      const dirtyG = new THREE.Group();
      dirtyG.position.set(D.x - hl + 0.25, 0.97, g.kitchenWall + 0.22);
      const cleanG = new THREE.Group();
      cleanG.position.set(D.x + hl - 0.25, 0.97, g.kitchenWall - 0.2);
      const bar = M.makeProgressBar();
      bar.position.set(D.x, 2.4, g.kitchenWall);
      bar.visible = false;
      this.world.add(dirtyG, cleanG, bar);
      this.dish = { bar, dirtyG, cleanG };
      const want = D.start + (this.stage >= 2 ? D.restaurantExtra : 0);
      if (this.dishPool < want) {
        this.cleanPlates += want - this.dishPool;
        this.dishPool = want;
      }
      this.syncDish();
      if (!this.dishIntro) {
        this.dishIntro = true;
        this.dishHintUntil = this.time + 8;
      }
    } else wall(L.kitchenDoor[1], g.kitchenWall, g.x, g.kitchenWall, B.KITCHEN.frontWallH);
    const pass = M.makeCounter(L.pass.len);
    pass.position.set(L.pass.x, 0, g.kitchenWall);
    this.world.add(pass);
    this.obstacles.push({ x0: L.pass.x - pl, x1: L.pass.x + pl, z0: g.kitchenWall - 0.5, z1: g.kitchenWall + 0.5 });
    // costados de la cocina (altos) y del salón (bajitos, para ver adentro)
    wall(-g.x, g.back, -g.x, g.kitchenWall, 3.4);
    wall(g.x, g.back, g.x, g.kitchenWall, B.KITCHEN.frontWallH); // el costado cercano a la cámara, bajo
    // el costado izquierdo queda lejos de la cámara: alto como los vecinos, con ventanas
    if (own.left) wall(xL, g.kitchenWall, xL, g.front, 1.1);
    else {
      wall(xL, g.kitchenWall, xL, g.front, 3.4);
      for (let z = g.kitchenWall + 2; z < g.front - 1; z += 2.6) this.world.add(M.box(0.08, 1.1, 1.3, 0x9fd3ee, xL + 0.2, 1.6, z));
    }
    // cocina con baldosas chicas y depósito de insumos
    this.buildKitchenDetails(trim, wallC);
    if (Save.has('patio')) {
      wall(xR, g.kitchenWall, xR, B.PATIO.door[0], 1.1);
      wall(xR, B.PATIO.door[1], xR, g.front, 1.1);
    } else wall(xR, g.kitchenWall, xR, g.front, 1.1);
    // frente con la puerta
    wall(xL, g.front, L.frontDoor[0], g.front, 1.1);
    wall(L.frontDoor[1], g.front, xR, g.front, 1.1);
    // portal de entrada: columnas, dintel con cartel grande, toldo y puertas de vidrio abiertas
    const dw = L.frontDoor[1] - L.frontDoor[0];
    const dc = (L.frontDoor[0] + L.frontDoor[1]) / 2;
    const portal = M.makeEntrance(dw, trim, wallC, stage >= 2 ? look.sign : 'PIZZA EMPIRE', signBg);
    portal.position.set(dc, 0, g.front);
    this.world.add(portal);
    // esquinas del frente con columna alta para que el local tenga volumen
    for (const x of [xL, xR]) this.world.add(M.box(0.5, 3.4, 0.5, wallC, x, 0, g.front));
    // canteros que separan los salones del pasillo del medio
    const P = B.PARTITION;
    for (const [room, sx] of [['dining', 1]] as [B.PadId, number][]) {
      if (!Save.has(room)) continue;
      const x = sx * P.x;
      const len = P.z1 - P.z0;
      this.world.add(M.box(0.5, 0.6, len, 0x8a5a33, x, 0, P.z0 + len / 2));
      for (let z = P.z0 + 0.4; z < P.z1 - 0.2; z += 0.9) this.world.add(M.makeBush(x, z));
      this.obstacles.push({ x0: x - 0.25, x1: x + 0.25, z0: P.z0, z1: P.z1 });
    }
    // teles con las órdenes arriba del mostrador (restaurante)
    this.tvs = [];
    this.tvShown = -1;
    if (stage >= 2) {
      for (const sx of [-1, 1]) {
        const tv = M.makeTV();
        tv.group.position.set(this.counter.pos.x + sx * 2.1, 0, this.counter.pos.z);
        this.world.add(tv.group);
        this.tvs.push(tv);
      }
    }
  }

  /**
   * Las personas de afuera entran y salen por la puerta del frente.
   * Devuelve el próximo punto al que ir (la puerta, o el destino si ya pasó).
   */
  private viaDoor(pos: THREE.Vector3, target: THREE.Vector3) {
    const f = B.LAYOUT.big.front;
    const outside = pos.z > f + 0.2;
    const tOutside = target.z > f + 0.2;
    if (outside === tOutside) return target;
    const [d0, d1] = B.LAYOUT.frontDoor;
    const inDoor = pos.x > d0 + 0.5 && pos.x < d1 - 0.5;
    if (inDoor && Math.abs(pos.z - f) < 1.4) return new THREE.Vector3(pos.x, 0, tOutside ? f + 1.5 : f - 1.5);
    return new THREE.Vector3(Math.max(d0 + 0.8, Math.min(d1 - 0.8, target.x)), 0, outside ? f + 1.2 : f - 1.2);
  }

  /** Para entrar/salir del salón (derecha) se pasa por adelante del cantero, junto a la recepción. */
  private viaPartition(pos: THREE.Vector3, target: THREE.Vector3) {
    const P = B.PARTITION;
    const f = B.LAYOUT.big.front;
    const side = (v: THREE.Vector3) => (v.z <= f && v.x > P.x && v.z > P.z0 - 0.6 ? 1 : 0);
    const a = side(pos);
    const b = side(target);
    if (a === b) return target;
    const here = new THREE.Vector3(a ? P.x + 0.9 : P.x - 0.9, 0, P.openZ);
    const there = new THREE.Vector3(b ? P.x + 0.9 : P.x - 0.9, 0, P.openZ);
    // ya en el pasaje (entre un lado y otro del cantero): seguir hacia el otro lado
    const inGap = Math.abs(pos.z - P.openZ) < 0.3 && Math.abs(pos.x - P.x) < 1.0;
    return inGap || dist2(pos, here) < 0.3 ? there : here;
  }

  /** ¿Está del lado de adelante de la mesada, a mano para agarrar? */
  private nearPassFront(pos: THREE.Vector3, r: number) {
    const p = this.pass.pos;
    const dx = Math.max(0, Math.abs(pos.x - p.x) - B.LAYOUT.pass.len / 2);
    const dz = pos.z - (p.z + 0.5);
    return dx < 0.3 && dz > -0.1 && dz < r;
  }

  private updateCashier(dt: number) {
    const c = this.cashier;
    if (!c) return;
    c.cd -= dt;
    let target: THREE.Vector3;
    // productos: si faltan en el mostrador, los trae de la máquina
    // la máquina cuyo producto falta más en el mostrador
    const st = c.extra > 0 ? this.stations[c.extraIdx] : [...this.stations].filter((s) => s.pile >= 2 && (this.counter.extras[s.idx] ?? 0) < 3).sort((a, b) => (this.counter.extras[a.idx] ?? 0) - (this.counter.extras[b.idx] ?? 0))[0];
    if (st && (c.extra > 0 || c.carry === 0)) {
      if (c.extra === 0) {
        target = st.pos;
        if (dist2(c.pos, target) < 0.35 && c.cd <= 0) {
          const n = Math.min(3, st.pile);
          st.pile -= n;
          c.extra = n;
          c.extraIdx = st.idx;
          c.cd = B.CASHIER.pickInterval;
          this.syncProducts(st.pileGroup, st.pile, st.idx);
        }
      } else {
        target = this.counterDropSpot(-0.6);
        if (dist2(c.pos, target) < 0.35 && c.cd <= 0) {
          if ((this.counter.extras[c.extraIdx] ?? 0) < B.STATION.counterMax) this.counter.extras[c.extraIdx]++;
          c.extra--;
          c.cd = B.CASHIER.pickInterval;
          this.syncCounterExtras();
        }
      }
      const mv = moveTo(c.pos, target, B.CASHIER.speed * this.staffMult, dt);
      if (mv) c.m.group.rotation.y = Math.atan2(target.x - c.pos.x, target.z - c.pos.z);
      c.m.group.position.copy(c.pos);
      M.animatePerson(c.m, this.time + 3, mv);
      return;
    }
    const kw = B.LAYOUT.big.kitchenWall;
    const passFree = this.pass.pile - this.waiterReserve();
    if (c.carry === 0 || (passFree > 0 && c.carry < B.CASHIER.carry && c.pos.z < kw + 1.5)) {
      target = new THREE.Vector3(this.pass.pos.x - 0.6, 0, kw + 1.1);
      if (dist2(c.pos, target) < 0.35 && c.cd <= 0 && passFree > 0 && c.carry < B.CASHIER.carry) {
        this.pass.pile--;
        c.carry++;
        c.cd = B.CASHIER.pickInterval;
        syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
        syncStack(c.m.stack, c.carry, 'carry');
      }
      if (c.carry > 0 && this.pass.pile === 0) target = this.counterDropSpot(0.6);
    } else {
      target = this.counterDropSpot(0.6);
      if (dist2(c.pos, target) < 0.35 && c.cd <= 0 && this.counter.pile < B.COUNTER.pileMax) {
        c.carry--;
        this.addToCounter(false);
        c.cd = B.CASHIER.pickInterval;
        syncStack(c.m.stack, c.carry, 'carry');
      }
    }
    const moving = moveTo(c.pos, target, B.CASHIER.speed * this.staffMult, dt);
    if (moving) c.m.group.rotation.y = Math.atan2(target.x - c.pos.x, target.z - c.pos.z);
    c.m.group.position.copy(c.pos);
    M.animatePerson(c.m, this.time + 3, moving);
  }

  /** Las teles muestran el número de orden que sale y el que sigue. */
  private updateTVs() {
    if (!this.tvs.length || this.tvShown === Save.data.sold) return;
    this.tvShown = Save.data.sold;
    const n = 100 + (Save.data.sold % 900);
    this.tvs.forEach((tv, i) => {
      const c = tv.ctx;
      c.fillStyle = '#10223a';
      c.fillRect(0, 0, 256, 144);
      c.fillStyle = i === 0 ? '#5be35b' : '#ffe14d';
      c.font = '900 26px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText(i === 0 ? 'READY' : 'PREPARING', 128, 36);
      c.fillStyle = '#fff';
      c.font = '900 64px system-ui, sans-serif';
      c.fillText(`#${i === 0 ? n : n + 1}`, 128, 112);
      tv.tex.needsUpdate = true;
    });
  }

  /** Punto parado en la alfombra de entrega (dx corre a los costados para no pisarse). */
  private counterDropSpot(dx: number) {
    return new THREE.Vector3(this.counter.pos.x + dx, 0, this.counter.pos.z - 0.5 - B.COUNTER.dropZone.d / 2);
  }

  private refreshPads() {
    const visible = new Set(this.visiblePadIds());
    for (const [id, p] of this.pads) {
      const slot = B.OVEN_SLOTS.find((o) => o.pad === id);
      const moved = slot && this.slotAt(slot)[0] !== p.at[0];
      if (!visible.has(id) || moved || (slot && this.slotAt(slot)[1] !== p.at[1])) {
        this.dyn.remove(p.mesh.mesh);
        this.pads.delete(id);
      }
    }
    for (const id of visible) {
      if (this.pads.has(id)) continue;
      const def = B.PADS.find((d) => d.id === id)!;
      const mesh = new M.PadMesh(def.size ?? (def.id === 'newCity' ? 2.6 : 2.2));
      const slot = B.OVEN_SLOTS.find((o) => o.pad === id);
      const at = slot ? this.slotAt(slot) : def.at;
      mesh.mesh.position.set(at[0], 0.04, at[1]);
      mesh.mesh.scale.setScalar(0.01);
      this.dyn.add(mesh.mesh);
      this.pads.set(id, { def, mesh, at });
    }
  }

  /** Cuadros que se ven ahora: al principio de a uno (primer minuto limpio). */
  visiblePadIds(): B.PadId[] {
    const left = B.PADS.filter((d) => !Save.has(d.id) && (!d.needs || Save.has(d.needs)) && Save.data.city >= (d.minCity ?? 0));
    const n = Save.data.bought.length < B.FIRST_MINUTE.oneAtATimeUntil ? 1 : B.FIRST_MINUTE.maxVisible;
    return left.slice(0, n).map((d) => d.id);
  }

  private queueSpot(lane: number, i: number) {
    const lanes = B.STAGES[this.stage].lanes;
    const x = lanes[Math.max(0, Math.min(lane, lanes.length - 1))];
    return new THREE.Vector3(this.counter.pos.x + x, 0, this.counter.pos.z + 1.25 + i * B.CUSTOMER.queueGap);
  }

  private spawnCustomer(at: THREE.Vector3 | undefined, lane: number) {
    const m = M.makePerson(randomShirt(), { hair: randomHair(), pants: Math.random() < 0.5 ? 0x2a3a5a : 0x3a3f47 });
    const pos = (at ?? SPAWN).clone();
    m.group.position.copy(pos);
    this.dyn.add(m.group);
    const bar = M.makePatienceBar();
    m.group.add(bar);
    const prods = this.products;
    const S = B.STATION;
    const wants = prods.length > 0 && Math.random() < Math.min(S.chanceMax, S.chanceBase + S.chancePer * prods.length);
    const extra = wants ? Math.floor(Math.random() * prods.length) : -1;
    const prod = prods[extra];
    let bubble: THREE.Sprite | null = null;
    if (prod) {
      bubble = M.makeBubble(prod.icon);
      bubble.position.y = 2.6;
      bubble.scale.multiplyScalar(0.7);
      m.group.add(bubble);
    }
    this.customers.push({ m, pos, state: 'queue', wait: 0, lane, reg: -1, patience: B.CUSTOMER.patience, bar, extra, bubble });
  }

  // ===================================================================
  //  Bucle
  // ===================================================================
  private frame() {
    const dt = Math.min(0.1, this.clock.getDelta());
    Crazy.setPlaying(!this.paused && !document.hidden);
    if (!this.paused) this.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** Avanza la simulación (público para el bot de pruebas). */
  update(dt: number) {
    this.time += dt;
    Save.data.playTime += dt;
    this.updatePlayer(dt);
    this.updateStreet(dt);
    this.updateRush(dt);
    this.rateT += dt;
    if (this.rateT >= 10) {
      const r = this.earnAcc / this.rateT;
      Save.data.rate = Save.data.rate ? Save.data.rate * 0.7 + r * 0.3 : r;
      this.rateT = 0;
      this.earnAcc = 0;
    }
    this.updateOvens(dt);
    this.updateStation(dt);
    this.updateBelt(dt);
    for (const h of this.helpers) this.updateHelper(h, dt);
    this.updateCustomers(dt);
    for (const w of this.windows) this.updateWindow(w, dt);
    this.updatePads(dt);
    this.updateGuide();
    this.animateStacks(dt);
    this.updateDiners(dt);
    for (const w of this.waiters) this.updateWaiter(w, dt);
    this.updateDishes(dt);
    this.updateCashier(dt);
    this.updateRegisters();
    this.updateTVs();
    this.updateHost(dt);
    this.hud.setMoney(Save.data.money);
    this.refreshShop();
    this.saveT += dt;
    if (this.saveT > B.SAVE_EVERY) {
      this.saveT = 0;
      this.persist();
    }
  }

  /** Hora pico: tiempo hasta la próxima, segundos que quedan, enojados al empezar y plata ganada. */
  rushT: number = B.RUSH.firstAt;
  rushLeft = 0;
  get rushPatience() {
    return this.rushLeft > 0 ? B.RUSH.patienceMult : 1;
  }
  private rushAngry0 = 0;
  private rushEarn = 0;
  private updateRush(dt: number) {
    const R = B.RUSH;
    if (!Save.has(R.needs)) return;
    if (this.rushLeft > 0) {
      this.rushLeft -= dt;
      this.hud.setRush(Math.ceil(Math.max(0, this.rushLeft)));
      if (this.rushLeft <= 0) {
        this.rushLeft = 0;
        this.hud.setRush(null);
        const angry = this.stats.angry - this.rushAngry0;
        this.stats.rushes = (this.stats.rushes || 0) + 1;
        if (angry <= R.maxAngry) {
          const bonus = Math.round(this.rushEarn * R.bonusShare);
          Save.data.money += bonus;
          this.stats.rushWon = (this.stats.rushWon || 0) + 1;
          this.hud.banner(`RUSH SURVIVED! +$${fmt(bonus)}`, true);
          Sound.fanfare();
        } else this.hud.banner(`Rush over · ${angry} left angry`);
      }
      return;
    }
    this.rushT -= dt;
    if (this.rushT <= 0) {
      this.rushT = R.every;
      this.rushLeft = R.duration;
      this.rushAngry0 = this.stats.angry;
      this.rushEarn = 0;
      this.hud.banner('🔥 RUSH HOUR! 🔥', true);
      this.hud.setRush(R.duration);
      Sound.fanfare();
    }
  }

  private persist() {
    Save.data.padPaid = this.padPaid;
    Save.save();
  }

  /** Dirección de movimiento (teclado o joystick), en el piso. Público para el bot. */
  steer: THREE.Vector3 | null = null;
  private inputDir() {
    if (this.steer) return this.steer.clone();
    let ix = this.joy.x;
    let iy = this.joy.y;
    const k = this.keys;
    if (k.has('a') || k.has('arrowleft')) ix -= 1;
    if (k.has('d') || k.has('arrowright')) ix += 1;
    if (k.has('w') || k.has('arrowup')) iy -= 1;
    if (k.has('s') || k.has('arrowdown')) iy += 1;
    const v = SCREEN_RIGHT.clone().multiplyScalar(ix).add(SCREEN_DOWN.clone().multiplyScalar(iy));
    if (v.lengthSq() > 1) v.normalize();
    return v;
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    const dir = this.inputDir();
    p.moving = dir.lengthSq() > 0.01;
    if (p.moving) {
      p.pos.addScaledVector(dir, B.PLAYER.speed * dt);
      p.m.group.rotation.y = lerpAngle(p.m.group.rotation.y, Math.atan2(dir.x, dir.z), 1 - Math.exp(-dt * 14));
    }
    this.collide(p.pos);
    p.m.group.position.copy(p.pos);
    M.animatePerson(p.m, this.time, p.moving);

    // preparar en la mesada (la barrita se va llenando)
    const prep = this.preps.find((t) => dist2(p.pos, t.front) < B.PREP.reach);
    if (prep && prep.raw > 0 && p.carry + p.raw < this.carryCap() && p.cd <= 0) {
      prep.raw--;
      syncRaw(prep.rawGroup, prep.raw);
      p.raw++;
      p.cd = B.PLAYER.pickInterval;
      this.syncPlayer();
      Sound.pickup();
    } else if (prep && p.carry + p.raw < this.carryCap()) {
      p.prepT += dt;
      if (p.prepT >= this.prepTime(false)) {
        p.prepT = 0;
        p.raw++;
        this.syncPlayer();
        Sound.pickup();
      }
    } else p.prepT = 0;

    p.cd -= dt;
    if (p.cd > 0) return;
    // si el mostrador ya está lleno de ese producto, lo que tenés en la mano vuelve a su máquina
    const full = (k: number) => (this.counter.extras[k] ?? 0) >= B.STATION.counterMax;
    const back = this.stations.find((s) => dist2(p.pos, s.pos) < B.STATION.reach && p.extras.includes(s.idx) && full(s.idx) && s.pile < (this.products[s.idx]?.max ?? 12));
    if (back) {
      p.extras.splice(p.extras.indexOf(back.idx), 1);
      back.pile++;
      p.cd = B.PLAYER.dropInterval;
      this.syncProducts(back.pileGroup, back.pile, back.idx);
      this.syncPlayer();
      Sound.drop();
      return;
    }
    // agarrar productos de la máquina (hasta 3 a la vez, y no más de los que entran en el mostrador)
    const room = (k: number) => (this.counter.extras[k] ?? 0) + p.extras.filter((x) => x === k).length < B.STATION.counterMax;
    const st = this.stations.filter((s) => s.pile > 0 && room(s.idx) && dist2(p.pos, s.pos) < B.STATION.reach).sort((a, b) => dist2(p.pos, a.pos) - dist2(p.pos, b.pos))[0];
    if (st && p.extras.length < B.PLAYER.extraMax && p.carry + p.raw + p.extras.length < this.carryCap() + B.PLAYER.extraMax) {
      st.pile--;
      p.extras.push(st.idx);
      p.cd = B.PLAYER.pickInterval;
      this.syncProducts(st.pileGroup, st.pile, st.idx);
      this.syncPlayer();
      Sound.pickup();
      return;
    }
    // meter crudas al horno / agarrar las listas
    for (const o of this.ovens) {
      if (dist2(p.pos, o.pilePos) >= B.PLAYER.reach) continue;
      if (p.raw > 0 && o.baking.length < this.ovenSpec.slots) {
        p.raw--;
        o.baking.push(0);
        p.cd = B.PLAYER.dropInterval * 2;
        this.syncPlayer();
        Sound.drop();
        return;
      }
      if (o.pile > 0 && p.carry + p.raw < this.carryCap()) {
        o.pile--;
        p.carry++;
        p.cd = B.PLAYER.pickInterval;
        syncStack(o.pileGroup, o.pile, 'column');
        this.syncPlayer();
        Sound.pickup();
        return;
      }
    }
    if (p.carry + p.raw < this.carryCap()) {
      // agarrar de la mesada de la cocina (desde la pizzería)
      if (this.bigShop && this.pass.pile > this.waiterReserve() && this.nearPassFront(p.pos, B.PLAYER.reach)) {
        this.pass.pile--;
        p.carry++;
        p.cd = B.PLAYER.pickInterval;
        syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
        this.syncPlayer();
        Sound.pickup();
        return;
      }
    }
    // si los mozos esperan pizzas y pasás por la ventana con pizzas, les dejás
    if (this.bigShop && p.carry > 0 && this.waiters.length && this.pass.pile < this.waiterReserve() && this.nearPassFront(p.pos, B.PLAYER.reach)) {
      p.carry--;
      this.pass.pile++;
      p.cd = B.PLAYER.pickInterval;
      syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
      this.syncPlayer();
      Sound.drop();
      return;
    }
    // llevarle la pizza a un cliente sentado (paga más y con propina)
    if (p.carry > 0) {
      const d = this.diners.find((d) => d.state === 'wait' && !d.claimed && dist2(p.pos, d.pos) < B.DINING.reach);
      if (d && (!this.dishesOn || this.cleanPlates > 0)) {
        p.carry--;
        p.cd = B.PLAYER.dropInterval * 2;
        this.syncPlayer();
        this.serveDiner(d, true);
        return;
      }
    }
    // atender una ventanilla (delivery / auto-pizza)
    if (p.carry > 0) {
      for (const w of this.windows) {
        if (dist2(p.pos, new THREE.Vector3(w.cfg.spot[0], 0, w.cfg.spot[1])) < B.WINDOWS.reach && this.windowHead(w)) {
          p.carry--;
          p.cd = B.PLAYER.dropInterval * 3;
          this.syncPlayer();
          this.serveWindow(w, true);
          return;
        }
      }
    }
    // dejar productos en el mostrador
    const dropK = p.extras.findIndex((k) => (this.counter.extras[k] ?? 0) < B.STATION.counterMax);
    if (dropK >= 0 && this.nearCounter(p.pos, B.PLAYER.reach + 0.2)) {
      const k = p.extras.splice(dropK, 1)[0];
      this.counter.extras[k]++;
      this.syncCounterExtras();
      p.cd = B.PLAYER.dropInterval;
      this.syncPlayer();
      Sound.drop();
      return;
    }
    // dejar en el mostrador
    if (p.carry > 0 && this.counter.pile < B.COUNTER.pileMax && this.nearCounter(p.pos, B.PLAYER.reach + 0.2)) {
      p.carry--;
      this.addToCounter(true);
      p.cd = B.PLAYER.dropInterval;
      this.syncPlayer();
      Sound.drop();
    }
  }

  /** ¿Está parado en la alfombra de entrega (detrás del mostrador)? */
  private nearCounter(pos: THREE.Vector3, _r?: number) {
    const c = this.counter.pos;
    const z = B.COUNTER.dropZone;
    return Math.abs(pos.x - c.x) < z.w / 2 && pos.z < c.z - 0.45 && pos.z > c.z - 0.5 - z.d;
  }

  /** Empuja fuera de hornos/mostrador/mesas y dentro de los bordes. */
  private collide(pos: THREE.Vector3) {
    const r = 0.35;
    for (const b of this.obstacles) {
      const cx = Math.max(b.x0, Math.min(pos.x, b.x1));
      const cz = Math.max(b.z0, Math.min(pos.z, b.z1));
      const dx = pos.x - cx;
      const dz = pos.z - cz;
      const d = Math.hypot(dx, dz);
      if (d < r) {
        if (d > 1e-4) {
          pos.x = cx + (dx / d) * r;
          pos.z = cz + (dz / d) * r;
        } else {
          // adentro: salir por el lado más cercano
          const opts = [
            [b.x0 - r - pos.x, 0],
            [b.x1 + r - pos.x, 0],
            [0, b.z0 - r - pos.z],
            [0, b.z1 + r - pos.z],
          ].sort((a, c) => Math.abs(a[0] + a[1]) - Math.abs(c[0] + c[1]));
          pos.x += opts[0][0];
          pos.z += opts[0][1];
        }
      }
    }
    pos.x = Math.max(BOUNDS.x0, Math.min(BOUNDS.x1, pos.x));
    pos.z = Math.max(BOUNDS.z0, Math.min(BOUNDS.z1, pos.z));
  }

  /** Humo de las chimeneas (sprites que suben y se desvanecen). */
  private smoke: { s: THREE.Sprite; t: number; v: THREE.Vector3 }[] = [];
  private smokeT = 0;
  private updateSmoke(dt: number) {
    this.smokeT += dt;
    if (this.smokeT >= B.LOOK.smokeEvery) {
      this.smokeT = 0;
      for (const o of this.ovens) {
        if (!o.baking.length) continue;
        o.group.traverse((c) => {
          if (c.name !== 'chimney') return;
          const s = new THREE.Sprite(M.smokeMaterial());
          c.getWorldPosition(s.position);
          s.position.y += 0.45;
          s.scale.setScalar(0.35);
          this.dyn.add(s);
          this.smoke.push({ s, t: 0, v: new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.9, (Math.random() - 0.5) * 0.2) });
        });
      }
    }
    for (let i = this.smoke.length - 1; i >= 0; i--) {
      const p = this.smoke[i];
      p.t += dt;
      const k = p.t / B.LOOK.smokeLife;
      if (k >= 1) {
        this.dyn.remove(p.s);
        this.smoke.splice(i, 1);
        continue;
      }
      p.s.position.addScaledVector(p.v, dt);
      p.s.scale.setScalar(0.35 + k * 0.9);
      p.s.material.opacity = 0.55 * (1 - k);
    }
  }

  private updateOvens(dt: number) {
    this.updateSmoke(dt);
    const sp = this.ovenSpec;
    for (const o of this.ovens) {
      const on = o.baking.length > 0;
      (o.fire.material as THREE.MeshBasicMaterial).color.setHSL(0.07 + Math.sin(this.time * 9 + o.pos.x) * 0.02, 1, on ? 0.55 : 0.25);
      for (let i = 0; i < o.baking.length; i++) o.baking[i] = Math.min(sp.bake, o.baking[i] + dt);
      // salen las que están listas (si hay lugar en la pila)
      while (o.baking.length && o.baking[0] >= sp.bake && o.pile < B.OVEN.pileMax) {
        o.baking.shift();
        o.pile++;
        syncStack(o.pileGroup, o.pile, 'column');
      }
      o.bar.visible = on;
      if (on) {
        M.setProgress(o.bar, o.baking[0] / sp.bake);
        o.bar.quaternion.copy(this.camera.quaternion);
      }
      syncRaw(o.rawGroup, o.baking.length);
    }
    // máquinas de masa: dejan prepizzas solas arriba de la mesada
    if (this.bigShop && Save.has('machine')) {
      const every = B.MACHINE.every * (Save.has('machine2') ? B.MACHINE.lv2Mult : 1);
      for (const t of this.preps) {
        if (t.raw >= B.MACHINE.stock) continue;
        t.machT += dt;
        if (t.machT >= every) {
          t.machT = 0;
          t.raw++;
          syncRaw(t.rawGroup, t.raw);
        }
      }
    }
    // barritas de las mesadas: la del que esté preparando ahí
    for (const t of this.preps) {
      let f = 0;
      if (dist2(this.player.pos, t.front) < B.PREP.reach) f = this.player.prepT / this.prepTime(false);
      for (const h of this.helpers) if (h.prep === t && h.prepT > 0) f = Math.max(f, h.prepT / this.prepTime(true));
      t.bar.visible = f > 0.01;
      if (t.bar.visible) {
        M.setProgress(t.bar, f);
        t.bar.quaternion.copy(this.camera.quaternion);
      }
    }
  }

  /** Cajas viajando por la cinta aérea. */
  private beltItems: { mesh: THREE.Object3D; path: THREE.Vector3[]; t: number }[] = [];
  private nearestOven(p: THREE.Vector3) {
    let best: Oven | null = null;
    for (const o of this.ovens) if (!best || dist2(p, o.pos) < dist2(p, best.pos)) best = o;
    return best;
  }
  private sendOnBelt(o: Oven) {
    const y = B.CONVEYOR_Y + 0.15;
    const rz = o.pos.z - B.OVEN.backRail;
    const dx = B.OVEN.dropX;
    const path = [
      new THREE.Vector3(o.pilePos.x, B.OVEN.tableH + 0.15, o.pilePos.z - 0.3),
      new THREE.Vector3(o.pilePos.x, y, rz),
      new THREE.Vector3(dx, y, rz),
      new THREE.Vector3(dx, y, this.pass.pos.z - B.CONVEYOR.chute),
      new THREE.Vector3(this.pass.pos.x, 1.15, this.pass.pos.z - 0.15),
    ];
    const mesh = M.makePizzaBox();
    mesh.scale.setScalar(0.4);
    mesh.position.copy(path[0]);
    this.dyn.add(mesh);
    this.beltItems.push({ mesh, path, t: 0 });
  }
  private updateBelt(dt: number) {
    for (let i = this.beltItems.length - 1; i >= 0; i--) {
      const it = this.beltItems[i];
      it.t += dt / B.CONVEYOR.travel;
      // velocidad pareja: avanza según el largo de cada tramo (no salta en los cortos)
      const lens = it.path.slice(1).map((p, j) => p.distanceTo(it.path[j]));
      let d = Math.min(it.t, 1) * lens.reduce((a, b) => a + b, 0);
      let k = 0;
      while (k < lens.length - 1 && d > lens[k]) d -= lens[k++];
      it.mesh.position.lerpVectors(it.path[k], it.path[k + 1], Math.min(1, d / Math.max(lens[k], 1e-4)));
      if (it.t >= 1) {
        this.dyn.remove(it.mesh);
        this.beltItems.splice(i, 1);
        this.pass.pile++;
        syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
      }
    }
  }

  /** Lugares libres en los hornos, descontando las crudas que ya llevan los cocineros. */
  private freeOvenSlots() {
    const cap = this.ovens.length * this.ovenSpec.slots;
    const used = this.ovens.reduce((n, o) => n + o.baking.length, 0);
    const coming = this.helpers.reduce((n, h) => n + h.raw, 0) + this.player.raw;
    return cap - used - coming;
  }

  /** Cocinero: prepara en la mesada → mete al horno → saca las listas → a la ventana (o al mostrador). */
  private updateHelper(h: Helper, dt: number) {
    h.cd -= dt;
    const idx = this.helpers.indexOf(h);
    let target: THREE.Vector3 | null = null;
    if (h.carry > 0) {
      // llevar las listas
      const toPass = this.bigShop;
      const belt = toPass && Save.has('conveyor') ? this.nearestOven(h.pos) : null;
      target = belt
        ? belt.pilePos.clone().add(new THREE.Vector3(-0.4 + (idx % 3) * 0.4, 0, 0.75))
        : toPass ? new THREE.Vector3(this.pass.pos.x - 1.0 + (idx % 3) * 1.0, 0, this.pass.pos.z - 1.0) : this.counterDropSpot(-0.6 + idx * 0.6);
      const room = toPass ? this.pass.pile + this.beltItems.length < B.LAYOUT.pass.max : this.counter.pile < B.COUNTER.pileMax;
      if (belt && dist2(h.pos, target) < 0.35 && h.cd <= 0 && room) {
        h.carry--;
        this.sendOnBelt(belt);
        h.cd = B.CONVEYOR.every;
        syncCarry(h.m.stack, h.carry, h.raw);
      } else if (!belt && dist2(h.pos, target) < 0.35 && h.cd <= 0 && room) {
        h.carry--;
        if (toPass) {
          this.pass.pile++;
          syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
        } else this.addToCounter(false);
        h.cd = B.HELPER.pickInterval;
        syncCarry(h.m.stack, h.carry, h.raw);
      }
    } else if (h.raw > 0 && !h.prep) {
      // al horno con más lugar
      if (!h.oven || h.oven.baking.length >= this.ovenSpec.slots) {
        h.oven = [...this.ovens].sort((a, b) => a.baking.length - b.baking.length)[0] ?? null;
      }
      if (h.oven) {
        target = h.oven.pilePos.clone().add(new THREE.Vector3(-0.5 + (idx % 3) * 0.5, 0, 0.6));
        if (dist2(h.pos, target) < 0.35 && h.cd <= 0 && h.oven.baking.length < this.ovenSpec.slots) {
          h.raw--;
          h.oven.baking.push(0);
          h.cd = B.HELPER.pickInterval;
          // ya que está en el horno, se lleva las listas de la mesita (un solo viaje)
          if (h.raw === 0 && h.oven.pile > 0) {
            const n = Math.min(B.HELPER.carry, h.oven.pile);
            h.oven.pile -= n;
            h.carry += n;
            syncStack(h.oven.pileGroup, h.oven.pile, 'column');
          }
          syncCarry(h.m.stack, h.carry, h.raw);
        }
      }
    } else {
      const ready = [...this.ovens].sort((a, b) => b.pile - a.pile)[0];
      const busyGetting = this.helpers.filter((o) => o !== h && o.carry === 0 && o.raw === 0 && o.oven === ready && !o.prep).length;
      if (ready && ready.pile > busyGetting * B.HELPER.carry && !h.prep) {
        // sacar las listas
        h.prep = null;
        h.oven = ready;
        target = ready.pilePos.clone().add(new THREE.Vector3(-0.5 + (idx % 3) * 0.5, 0, 0.6));
        if (dist2(h.pos, target) < 0.35 && h.cd <= 0) {
          const n = Math.min(B.HELPER.carry, ready.pile);
          ready.pile -= n;
          h.carry += n;
          h.oven = null;
          h.cd = B.HELPER.pickInterval;
          syncStack(ready.pileGroup, ready.pile, 'column');
          syncCarry(h.m.stack, h.carry, h.raw);
        }
      } else if (this.freeOvenSlots() > 0 || h.prep) {
        // preparar en la mesada
        h.oven = null;
        if (!h.prep) h.prep = this.preps[idx % this.preps.length] ?? null;
        // con máquina: ir a la mesada que tenga más prepizzas listas
        // se elige una mesada y se queda con esa (la más cercana con prepizzas), para no ir y venir
        if (Save.has('machine') && (!h.prep || h.prep.raw === 0)) {
          const withRaw = this.preps.filter((t) => t.raw > 0).sort((a, b) => dist2(h.pos, a.front) - dist2(h.pos, b.front));
          if (withRaw.length) h.prep = withRaw[0];
        }
        if (h.prep && h.prep.raw > 0) {
          target = h.prep.front.clone().add(new THREE.Vector3(-0.5 + Math.floor(idx / this.preps.length) * 0.6, 0, 0));
          if (dist2(h.pos, target) < 0.35 && h.cd <= 0) {
            h.prep.raw--;
            syncRaw(h.prep.rawGroup, h.prep.raw);
            h.raw++;
            h.cd = B.HELPER.pickInterval;
            syncCarry(h.m.stack, h.carry, h.raw);
            if (h.raw >= B.HELPER.carry || this.freeOvenSlots() <= h.raw || h.prep.raw === 0) h.prep = null;
          }
        } else if (h.prep) {
          target = h.prep.front.clone().add(new THREE.Vector3(-0.5 + Math.floor(idx / this.preps.length) * 0.6, 0, 0));
          if (dist2(h.pos, target) < 0.35) {
            h.prepT += dt;
            if (h.prepT >= this.prepTime(true)) {
              h.prepT = 0;
              h.raw++;
              syncCarry(h.m.stack, h.carry, h.raw);
              if (h.raw >= B.HELPER.carry || this.freeOvenSlots() <= 0) h.prep = null;
            }
          }
        }
      } else {
        h.prep = null;
        target = null;
      }
    }
    const moving = target ? moveTo(h.pos, target, B.HELPER.speed * this.staffMult, dt) : false;
    if (moving && target) h.m.group.rotation.y = Math.atan2(target.x - h.pos.x, target.z - h.pos.z);
    h.m.group.position.copy(h.pos);
    M.animatePerson(h.m, this.time + idxSeed(h), moving);
  }

  // ---------- Salón ----------
  private updateDiners(dt: number) {
    this.updateCars(dt);
    // llegan grupos (familias con FAMILY TABLES) a una mesa libre
    const free = this.seats.filter((s) => !s.diner && !s.dirty);
    this.dinerT += dt;
    const rec = !!this.receptionist;
    const every = B.DINING.spawnEvery / (rec ? B.RECEPTION.dinerSpawnMult : 1) / (Save.has('patio') ? B.PATIO.spawnMult : 1);
    const hostLine = this.diners.filter((d) => d.state === 'toHost');
    if (free.length && this.dinerT >= every && hostLine.length < 4) {
      this.dinerT = 0;
      // mesa con más sillas libres
      const byTable = new Map<THREE.Vector3, Seat[]>();
      for (const st of free) byTable.set(st.table, [...(byTable.get(st.table) ?? []), st]);
      const best = [...byTable.values()].sort((a, b) => b.length - a.length)[0];
      const n = best.length > 2 ? 2 + Math.floor(Math.random() * (best.length - 1)) : best.length;
      const car = Save.has('delivery') && Math.random() < B.PARKING.carChance ? this.newCar() : null;
      for (let k = 0; k < n; k++) {
        const seat = best[k];
        const m = M.makePerson(randomShirt(), { hair: randomHair(), pants: Math.random() < 0.5 ? 0x2a3a5a : 0x3a3f47 });
        if (k >= 2) m.group.scale.setScalar(0.72); // chicos
        const bar = M.makePatienceBar();
        const bubble = M.makeBubble('🍕');
        bubble.visible = false;
        m.group.add(bar, bubble);
        const pos = SPAWN.clone().add(new THREE.Vector3(k * 0.6, 0, 0));
        m.group.position.copy(pos);
        this.dyn.add(m.group);
        const d: Diner = { m, pos, state: car ? 'inCar' : rec ? 'toHost' : 'toSeat', hostSpot: 0, seat, t: 0, patience: B.DINING.patience, bar, bubble, hot: false, claimed: false, car };
        if (car) {
          car.members.push(d);
          m.group.visible = false;
        }
        seat.diner = d;
        this.diners.push(d);
      }
    }
    // fila de la recepción (afuera del salón, a la izquierda del atril)
    this.diners.filter((d) => d.state === 'toHost').forEach((d, i) => (d.hostSpot = i));
    for (let i = this.diners.length - 1; i >= 0; i--) {
      const d = this.diners[i];
      if (d.state === 'inCar') {
        d.pos.copy(d.car!.pos);
      } else if (d.state === 'fromCar' || d.state === 'toCar') {
        // del auto a la vereda (o al revés)
        const gate = new THREE.Vector3(B.PARKING.gate[0], 0, B.PARKING.gate[1]);
        const car = d.car!;
        const goal = d.state === 'fromCar' ? gate : d.t > 0 ? car.pos : gate;
        const moving = moveTo(d.pos, goal, B.CUSTOMER.speed, dt);
        d.m.group.rotation.y = Math.atan2(goal.x - d.pos.x, goal.z - d.pos.z);
        M.animatePerson(d.m, this.time + i, true);
        if (!moving) {
          if (d.state === 'fromCar') d.state = this.receptionist ? 'toHost' : 'toSeat';
          else if (d.t <= 0) d.t = 1; // ya en la vereda: ahora al auto
          else {
            this.dyn.remove(d.m.group);
            this.diners.splice(i, 1);
            car.members = car.members.filter((x) => x !== d);
            if (!car.members.length) car.state = 'leave';
            continue;
          }
        }
      } else if (d.state === 'toHost') {
        const [px, pz] = B.RECEPTION.podium;
        const spot = new THREE.Vector3(px - 1.8 - (d.hostSpot % 4) * 0.7, 0, pz + 0.2 - Math.floor(d.hostSpot / 4) * 0.7);
        const to = this.viaDoor(d.pos, spot);
        const moving = moveTo(d.pos, to, B.CUSTOMER.speed, dt) || to !== spot;
        d.m.group.rotation.y = moving ? Math.atan2(to.x - d.pos.x, to.z - d.pos.z) : Math.PI / 2;
        M.animatePerson(d.m, this.time + i, moving);
      } else if (d.state === 'follow') {
        // sigue a la recepcionista en fila
        const k = this.host.group.indexOf(d);
        const back = new THREE.Vector3(B.RECEPTION.podium[0], 0, B.RECEPTION.podium[1]).sub(this.host.pos);
        if (back.lengthSq() > 0.01) back.normalize();
        const spot = this.host.pos.clone().addScaledVector(back, 0.75 * (k + 1));
        const st = this.nav(d, d.pos, spot);
        const moving = moveTo(d.pos, st, B.RECEPTION.speed * this.staffMult * 1.15, dt);
        if (moving) d.m.group.rotation.y = Math.atan2(st.x - d.pos.x, st.z - d.pos.z);
        M.animatePerson(d.m, this.time + i, moving);
      } else if (d.state === 'toSeat') {
        let to = this.viaDoor(d.pos, d.seat.pos);
        to = this.inDining(d.pos) && this.inDining(to) ? this.nav(d, d.pos, to) : this.viaPartition(d.pos, to);
        const moving = moveTo(d.pos, to, B.CUSTOMER.speed, dt) || to !== d.seat.pos;
        d.m.group.rotation.y = Math.atan2(to.x - d.pos.x, to.z - d.pos.z);
        M.animatePerson(d.m, this.time + i, moving);
        if (!moving) {
          d.state = 'wait';
          M.sitPerson(d.m, true);
          d.m.group.rotation.y = Math.atan2(d.seat.table.x - d.pos.x, d.seat.table.z - d.pos.z);
          d.bubble.visible = true;
        }
      } else if (d.state === 'wait') {
        d.patience -= dt * this.rushPatience;
        d.bubble.position.y = 2.5 + Math.sin(this.time * 4 + i) * 0.08;
        const frac = d.patience / B.DINING.patience;
        d.bar.visible = frac < B.CUSTOMER.patienceShowBelow;
        if (d.bar.visible) {
          M.setPatience(d.bar, frac);
          d.bar.quaternion.copy(this.camera.quaternion).premultiply(d.m.group.quaternion.clone().invert());
        }
        if (d.patience <= 0) {
          this.dinerLeaves(d);
          this.stats.dinerAngry++;
          this.stats.angry++;
          this.rate(1);
          Sound.angry();
          const sp = this.toScreen(d.pos.clone().add(new THREE.Vector3(0, 2.2, 0)));
          this.hud.float('😡', sp.x, sp.y, 'angry');
        }
      } else if (d.state === 'eat') {
        d.t -= dt;
        d.m.body.rotation.x = Math.sin(this.time * 8 + i) * 0.06;
        if (d.t <= 0) {
          d.m.body.rotation.x = 0;
          const amount = this.price() * B.DINING.priceMult * (d.hot ? B.TIP.mult : 1) * (d.seat.patio ? B.PATIO.priceMult : 1);
          if (d.hot) this.stats.tips++;
          this.earn(amount, d.pos, d.hot);
          this.served(d.patience / B.DINING.patience);
          this.dinerLeaves(d, true);
        }
      } else {
        const exit = d.car ? new THREE.Vector3(B.PARKING.gate[0], 0, B.PARKING.gate[1]) : EXIT;
        const door = this.viaDoor(d.pos, exit);
        const to = this.inDining(d.pos) && this.inDining(door) ? this.nav(d, d.pos, door) : this.viaDoor(d.pos, this.viaPartition(d.pos, exit));
        const moving = moveTo(d.pos, to, B.CUSTOMER.speed * 1.2, dt) || to !== exit;
        if (!moving && d.car) {
          d.state = 'toCar';
          d.t = 1;
          d.m.group.position.copy(d.pos);
          continue;
        }
        d.m.group.rotation.y = Math.atan2(to.x - d.pos.x, to.z - d.pos.z);
        M.animatePerson(d.m, this.time + i, true);
        if (!moving) {
          this.dyn.remove(d.m.group);
          this.diners.splice(i, 1);
        }
      }
      d.m.group.position.copy(d.pos);
    }
  }

  private serveDiner(d: Diner, hot: boolean) {
    if (!hot) this.stats.waiterServed++;
    d.state = 'eat';
    d.t = B.DINING.eatTime;
    d.hot = hot;
    d.bubble.visible = false;
    d.bar.visible = false;
    if (hot && this.dishesOn) this.cleanPlates = Math.max(0, this.cleanPlates - 1);
    this.syncDish();
    const plate = M.makePlatePizza();
    plate.position.copy(this.platePos(d.seat));
    this.dyn.add(plate);
    d.seat.plate = plate;
    Sound.drop();
  }

  private dinerLeaves(d: Diner, ate = false) {
    d.state = 'leave';
    d.bubble.visible = false;
    d.bar.visible = false;
    M.sitPerson(d.m, false);
    const had = !!d.seat.plate;
    if (d.seat.plate) this.dyn.remove(d.seat.plate);
    d.seat.plate = null;
    if (had && this.dishesOn) {
      if (ate && !d.seat.dirty) {
        const dp = M.makeDirtyPlate();
        dp.position.copy(this.platePos(d.seat));
        dp.rotation.y = Math.random() * 6;
        this.dyn.add(dp);
        d.seat.dirty = dp;
      } else this.dirtyPile++;
    }
    d.seat.diner = null;
  }

  /** Recepcionista: lleva al primer grupo de la fila hasta su mesa y vuelve al atril. */
  private updateHost(dt: number) {
    const r = this.receptionist;
    if (!r) return;
    const h = this.host;
    const podium = new THREE.Vector3(B.RECEPTION.podium[0], 0, B.RECEPTION.podium[1]);
    let target = podium;
    if (h.mode === 'idle') {
      const first = this.diners.find((d) => d.state === 'toHost' && d.hostSpot === 0 && dist2(d.pos, podium) < 2.6);
      if (first) {
        h.group = this.diners.filter((d) => d.state === 'toHost' && d.seat.table === first.seat.table);
        for (const d of h.group) d.state = 'follow';
        h.table = first.seat.table;
        h.mode = 'lead';
        Sound.pickup();
      }
    }
    if (h.mode === 'lead' && h.table) {
      target = h.table.clone().add(new THREE.Vector3(h.table.x < 7 ? -1.4 : 1.4, 0, 0));
      if (dist2(h.pos, target) < 0.3) {
        for (const d of h.group) if (d.state === 'follow') d.state = 'toSeat';
        h.group = [];
        h.mode = 'back';
      }
    } else if (h.mode === 'back' && dist2(h.pos, podium) < 0.2) h.mode = 'idle';
    const step = this.nav(h, h.pos, target);
    const moving = moveTo(h.pos, step, B.RECEPTION.speed * this.staffMult, dt) || step !== target;
    if (moving) target = step;
    r.group.position.copy(h.pos);
    r.group.rotation.y = moving ? Math.atan2(target.x - h.pos.x, target.z - h.pos.z) : -Math.PI / 2;
    M.animatePerson(r, this.time + 5, moving);
  }

  /** ¿Tiene lo extra que pidió (o no pidió nada)? */
  /** Si lo extra que pidió no está, espera un poco y se lleva sólo la pizza (no se traba la fila). */
  private giveUpExtra(c: Customer, dt: number) {
    c.xw = (c.xw ?? 0) + dt;
    if (c.xw < B.STATION.extraWait) return false;
    c.extra = -1;
    if (c.bubble) c.bubble.visible = false;
    return true;
  }
  private extraReady(c: Customer) {
    return c.extra < 0 || (this.counter.extras[c.extra] ?? 0) > 0;
  }
  /** Le da el producto extra y cobra. */
  private giveExtra(c: Customer) {
    const prod = this.products[c.extra];
    if (c.bubble) c.bubble.visible = false;
    if (c.extra < 0 || !prod) return;
    this.counter.extras[c.extra]--;
    this.syncCounterExtras();
    const it = M.makeProduct(prod.kind, prod.color);
    it.position.set(0.25, 0.6, 0.1);
    c.m.stack.add(it);
    this.earn(prod.price * B.cityIncomeMult(Save.data.city), c.pos.clone().add(new THREE.Vector3(0.6, 0.3, 0)));
  }

  /** Pizzas del mostrador que quedan para los mozos (si hay mesas esperando). */
  private waiterReserve() {
    const free = this.waiters.filter((w) => w.carry === 0).length;
    if (!free) return 0;
    const waiting = this.diners.filter((d) => d.state === 'wait' && !d.claimed).length;
    return Math.min(waiting, free * B.WAITER.carry);
  }

  /** Detrás del mostrador grande sólo se entra y sale por la puertita (x del gate). */
  private viaGate(pos: THREE.Vector3, target: THREE.Vector3) {
    if (!this.bigShop) return target;
    const cz = this.counter.pos.z;
    const [g0, g1] = B.BIG_COUNTER.gate;
    const behind = (v: THREE.Vector3) => v.z < cz && v.x < g1 + 0.3;
    if (behind(pos) === behind(target)) {
      // afuera de la caja, hacia una mesa del fondo del salón: rodear la pared de la caja por la esquina
      const corner = new THREE.Vector3(g1 + 0.8, 0, cz + 0.5);
      if (!behind(pos) && pos.x < g1 + 0.5 && target.x > g1 + 0.3 && target.z < cz + 0.3 && dist2(pos, corner) > 0.1) return corner;
      return target;
    }
    const gx = (g0 + g1) / 2;
    if (Math.abs(pos.x - gx) > 0.35 || Math.abs(pos.z - cz) > 1.2) return new THREE.Vector3(gx, 0, behind(pos) ? cz - 1.0 : cz + 1.0);
    return new THREE.Vector3(gx, 0, behind(pos) ? cz + 1.2 : cz - 1.2);
  }

  /** Mozo: agarra tantas pizzas como clientes esperando (y ya se los reserva), las reparte y vuelve. */
  private updateWaiter(w: Waiter, dt: number) {
    w.cd -= dt;
    const idx = this.waiters.indexOf(w);
    let target: THREE.Vector3;
    w.targets = w.targets.filter((d) => d.state === 'wait');
    if (w.carry > 0 && w.targets.length < w.carry) {
      // se fue alguno: buscar otro que espere
      const more = this.diners.filter((d) => d.state === 'wait' && !d.claimed).sort((a, b) => a.patience - b.patience);
      for (const d of more.slice(0, w.carry - w.targets.length)) {
        d.claimed = true;
        w.targets.push(d);
      }
    }
    if (w.carry === 0 && this.dishesOn && this.busTables(w, idx, dt)) return;
    if (w.carry === 0) {
      // buscan en la ventana de la cocina (del lado del salón), no en el mostrador de las cajas
      target = new THREE.Vector3(this.pass.pos.x + 0.6 + idx * 0.5, 0, B.LAYOUT.big.kitchenWall + 1.1);
      const waiting = this.diners.filter((d) => d.state === 'wait' && !d.claimed).sort((a, b) => a.patience - b.patience);
      if (!waiting.length) target = new THREE.Vector3(0.8 + idx * 0.6, 0, -0.9); // espera en el salón
      else if (dist2(w.pos, target) < 0.4 && w.cd <= 0 && this.pass.pile > 0 && (!this.dishesOn || this.cleanPlates > 0)) {
        const n = Math.min(B.WAITER.carry, waiting.length, this.pass.pile, this.dishesOn ? this.cleanPlates : 99);
        if (this.dishesOn) {
          this.cleanPlates -= n;
          this.syncDish();
        }
        this.pass.pile -= n;
        syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
        w.carry = n;
        w.targets = waiting.slice(0, n);
        for (const d of w.targets) d.claimed = true;
        w.cd = B.WAITER.pickInterval;
        syncStack(w.m.stack, w.carry, 'plate');
      }
    } else if (w.targets.length) {
      // el más cercano primero
      w.targets.sort((a, b) => dist2(w.pos, a.pos) - dist2(w.pos, b.pos));
      const d = w.targets[0];
      const off = d.seat.pos.clone().sub(d.seat.table).normalize().multiplyScalar(0.7);
      target = d.pos.clone().add(new THREE.Vector3(off.z, 0, -off.x)).add(off);
      if (dist2(w.pos, target) < 0.45) {
        w.carry--;
        syncStack(w.m.stack, w.carry, 'plate');
        this.serveDiner(d, false);
        w.targets.shift();
      }
    } else target = new THREE.Vector3(0.8 + idx * 0.6, 0, -0.9);
    target = this.nav(w, w.pos, this.viaGate(w.pos, target));
    const moving = moveTo(w.pos, target, B.WAITER.speed * this.staffMult, dt);
    if (moving) w.m.group.rotation.y = Math.atan2(target.x - w.pos.x, target.z - w.pos.z);
    w.m.group.position.copy(w.pos);
    M.animatePerson(w.m, this.time + idxSeed(w), moving);
  }

  /**
   * Mozo sin pizzas: si no puede servir, levanta platos sucios de las mesas y los lleva a la pileta.
   * Devuelve true si se ocupó de platos este frame.
   */
  private busTables(w: Waiter, idx: number, dt: number) {
    const D = B.DISH;
    const waiting = this.diners.some((d) => d.state === 'wait' && !d.claimed);
    const canServe = waiting && this.pass.pile > 0 && this.cleanPlates > 0;
    if (w.bus && (!w.bus.dirty || w.bus.busBy !== w || canServe)) {
      if (w.bus.busBy === w) w.bus.busBy = null;
      w.bus = null;
    }
    if (!canServe && !w.bus && w.dirty < D.waiterCarry) {
      let best: Seat | null = null;
      let bd = Infinity;
      for (const st of this.seats) {
        if (!st.dirty || st.busBy) continue;
        const dd = dist2(w.pos, st.pos);
        if (dd < bd) {
          bd = dd;
          best = st;
        }
      }
      if (best) {
        best.busBy = w;
        w.bus = best;
      }
    }
    let to: THREE.Vector3 | null = null;
    if (w.bus) {
      const st = w.bus;
      const off = st.pos.clone().sub(st.table).normalize().multiplyScalar(0.7);
      to = st.pos.clone().add(new THREE.Vector3(off.z, 0, -off.x)).add(off);
      if (dist2(w.pos, to) < 0.45) {
        this.dyn.remove(st.dirty!);
        st.dirty = null;
        st.busBy = null;
        w.bus = null;
        w.dirty++;
        M.setPlateStack(w.dirtyG, w.dirty, true);
        Sound.pickup();
      }
    } else if (w.dirty > 0) {
      to = new THREE.Vector3(D.x - 0.35 + (idx % 3) * 0.35, 0, B.LAYOUT.big.kitchenWall + 0.8);
      if (dist2(w.pos, to) < 0.3) {
        this.dirtyPile += w.dirty;
        w.dirty = 0;
        M.setPlateStack(w.dirtyG, 0, true);
        this.syncDish();
        Sound.drop();
      }
    }
    if (!to) return false;
    const t = this.nav(w, w.pos, this.viaGate(w.pos, to));
    const moving = moveTo(w.pos, t, B.WAITER.speed * this.staffMult, dt);
    if (moving) w.m.group.rotation.y = Math.atan2(t.x - w.pos.x, t.z - w.pos.z);
    w.m.group.position.copy(w.pos);
    M.animatePerson(w.m, this.time + idxSeed(w), moving);
    return true;
  }

  /** Pileta: vos (parado del lado de la cocina) y el lavaplatos lavan los platos sucios. */
  private updateDishes(dt: number) {
    if (!this.dishesOn || !this.dish) {
      this.hud.setPlates(null, 0);
      return;
    }
    const D = B.DISH;
    const wall = B.LAYOUT.big.kitchenWall;
    const me = dist2(this.player.pos, new THREE.Vector3(D.x, 0, wall - 0.8)) < D.reach;
    let rate = 0;
    if (me) rate += 1 / D.washTime;
    if (this.washer) rate += this.staffMult / D.staffTime;
    const washing = rate > 0 && this.dirtyPile > 0;
    if (washing) {
      this.washT += dt * rate;
      while (this.washT >= 1 && this.dirtyPile > 0) {
        this.washT -= 1;
        this.dirtyPile--;
        this.cleanPlates++;
        if (me) Sound.pickup();
        this.syncDish();
      }
    } else this.washT = 0;
    const bar = this.dish.bar;
    bar.visible = washing;
    if (washing) {
      M.setProgress(bar, this.washT);
      bar.quaternion.copy(this.camera.quaternion);
    }
    if (this.washer) M.animatePerson(this.washer, this.time * (washing ? 2 : 1), false);
    const onTables = this.seats.filter((st) => st.dirty).length + this.waiters.reduce((a, w) => a + w.dirty, 0);
    this.hud.setPlates(this.cleanPlates, this.dirtyPile + onTables);
  }

  /** Clientes por segundo: un poco más que lo que producen los hornos. */
  spawnRate() {
    const base = Math.max(B.CUSTOMER.minRate, B.CUSTOMER.demandFactor * Math.min(this.production, this.prepRate));
    // buena fama = viene más gente
    return base * (B.RATING.demandBase + B.RATING.demandPerStar * this.rating) * this.perkMult('ads') * (this.rushLeft > 0 ? B.RUSH.spawnMult : 1);
  }

  private updateCustomers(dt: number) {
    if (this.bigShop) return this.updateCustomersBig(dt);
    const lanes = B.STAGES[this.stage].lanes.length;
    const rec = Save.has('reception');
    const perLane = rec ? B.RECEPTION.insidePerLane : B.CUSTOMER.queueMax;
    const byLane: Customer[][] = Array.from({ length: lanes }, () => []);
    const outside: Customer[] = [];
    for (const c of this.customers) {
      if (c.state !== 'queue') continue;
      if (c.lane < 0) outside.push(c);
      else byLane[Math.min(c.lane, lanes - 1)].push(c);
    }
    const shortest = () => {
      let best = 0;
      for (let l = 1; l < lanes; l++) if (byLane[l].length < byLane[best].length) best = l;
      return best;
    };
    // la recepcionista hace pasar al primero de la vereda cuando hay lugar adentro
    while (outside.length && byLane[shortest()].length < perLane) {
      const c = outside.shift()!;
      const l = shortest();
      c.lane = l;
      byLane[l].push(c);
    }
    this.spawnT += dt;
    if (this.spawnT >= 1 / this.spawnRate()) {
      const l = shortest();
      if (byLane[l].length < perLane) {
        this.spawnT = 0;
        this.spawnCustomer(undefined, l);
        byLane[l].push(this.customers[this.customers.length - 1]);
      } else if (rec && outside.length < B.RECEPTION.outsideMax) {
        this.spawnT = 0;
        this.spawnCustomer(undefined, -1);
        outside.push(this.customers[this.customers.length - 1]);
      }
    }
    // fila en la vereda, ordenada
    outside.forEach((c, i) => {
      const spot = new THREE.Vector3(B.RECEPTION.outsideX0 + i * B.CUSTOMER.queueGap, 0, B.RECEPTION.outsideZ);
      const moving = moveTo(c.pos, spot, B.CUSTOMER.speed, dt);
      c.m.group.rotation.y = moving ? Math.atan2(spot.x - c.pos.x, spot.z - c.pos.z) : -Math.PI / 2;
      M.animatePerson(c.m, this.time + i, moving);
      c.m.group.position.copy(c.pos);
    });
    byLane.forEach((queue, lane) =>
      queue.forEach((c, i) => {
        const spot = this.queueSpot(lane, i);
        const to = this.viaDoor(c.pos, spot);
        const moving = moveTo(c.pos, to, B.CUSTOMER.speed, dt) || to !== spot;
        c.m.group.rotation.y = moving ? Math.atan2(to.x - c.pos.x, to.z - c.pos.z) : Math.PI;
        M.animatePerson(c.m, this.time + i, moving);
        if (i === 0 && !moving && this.counter.pile > 0 && (this.extraReady(c) || this.giveUpExtra(c, dt))) {
          c.wait += dt;
          if (c.wait >= B.CUSTOMER.serveTime) {
            const hot = this.takeFromCounter(1) > 0;
            c.state = 'leave';
            c.bar.visible = false;
            syncStack(c.m.stack, 1, 'carry');
            this.giveExtra(c);
            if (hot) this.stats.tips++;
            this.earn(this.price() * (hot ? B.TIP.mult : 1), c.pos, hot);
            this.served(c.patience / B.CUSTOMER.patience);
            return;
          }
        }
        // paciencia: baja mientras el mostrador está vacío
        if (Save.data.bought.length > 0 && this.counter.pile === 0) c.patience -= dt;
        const frac = c.patience / B.CUSTOMER.patience;
        c.bar.visible = frac < B.CUSTOMER.patienceShowBelow;
        if (c.bar.visible) {
          M.setPatience(c.bar, frac);
          c.bar.quaternion.copy(this.camera.quaternion).premultiply(c.m.group.quaternion.clone().invert());
        }
        if (c.patience <= 0) {
          c.state = 'leave';
          c.bar.visible = false;
          this.stats.angry++;
          this.rate(1);
          Sound.angry();
          const sp = this.toScreen(c.pos.clone().add(new THREE.Vector3(0, 2.2, 0)));
          this.hud.float('😡', sp.x, sp.y, 'angry');
        }
      }),
    );
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.state !== 'leave') continue;
      const to = this.viaDoor(c.pos, EXIT);
      const moving = moveTo(c.pos, to, B.CUSTOMER.speed * 1.2, dt) || to !== EXIT;
      c.m.group.rotation.y = Math.atan2(to.x - c.pos.x, to.z - c.pos.z);
      M.animatePerson(c.m, this.time + i, true);
      if (!moving) {
        this.dyn.remove(c.m.group);
        this.customers.splice(i, 1);
      }
    }
    for (const c of this.customers) c.m.group.position.copy(c.pos);
  }

  /** Mostrador grande: cajas, cintas y paredes de la "caja" (sólo sale el jugador). */
  private buildBigCounter(fresh: boolean) {
    const BC = B.BIG_COUNTER;
    const z = B.COUNTER_AT[1];
    const own = { left: Save.has('orderHall'), right: Save.has('dining') };
    const regFrom = own.left ? BC.regFrom : B.LOTS.left.x1;
    const pickupL = this.counter.pos.x - 1.6;
    const len = pickupL - regFrom;
    const regC = M.makeCounter(len);
    regC.position.set(regFrom + len / 2, 0, z);
    this.world.add(regC);
    this.obstacles.push({ x0: regFrom, x1: pickupL, z0: z - 0.5, z1: z + 0.5 });
    // paredes bajas que cierran la caja a los costados (la puertita queda libre)
    const lowWall = (x0: number, x1: number) => {
      this.world.add(M.box(x1 - x0, 1.0, 0.3, 0x8a5a33, (x0 + x1) / 2, 0, z));
      this.obstacles.push({ x0, x1, z0: z - 0.2, z1: z + 0.2 });
    };
    if (own.left) lowWall(-B.LAYOUT.big.x, BC.regFrom);
    if (own.right) {
      // la caja de empleados se cierra hacia el salón con una pared vertical (el salón queda entero)
      const gx = BC.gate[1];
      const kw = B.LAYOUT.big.kitchenWall;
      this.world.add(M.box(0.3, 1.0, z - kw, 0x8a5a33, gx + 0.15, 0, (z + kw) / 2));
      this.obstacles.push({ x0: gx, x1: gx + 0.3, z0: kw, z1: z + 0.2 });
      if (this.counter.pos.x + 1.6 < BC.gate[0]) lowWall(this.counter.pos.x + 1.6, BC.gate[0]);
      const gate = M.box(BC.gate[1] - BC.gate[0] - 0.1, 0.06, 0.6, 0xffc93c, (BC.gate[0] + BC.gate[1]) / 2, 0, z);
      gate.castShadow = false;
      this.world.add(gate);
    } else lowWall(this.counter.pos.x + 1.6, B.LOTS.right.x0);
    // cajas registradoras
    const prev = this.regs;
    this.regs = B.REGISTERS.xs.filter((_, i) => i === 0 || own.left).map((x, i) => {
      const r = M.makeRegister();
      r.position.set(x, 1.0, z - 0.1);
      this.world.add(r);
      const old = prev[i];
      return { x, cust: fresh ? null : old?.cust ?? null, staff: old?.staff ?? null, t: 0 };
    });
    this.regs.forEach((r, i) => {
      const want = Save.has(B.REGISTERS.pads[i]);
      if (want && !r.staff) {
        r.staff = M.makePerson(0x7b2cbf, { pants: 0x2a2f3a, staff: true });
        r.staff.group.position.set(r.x, 0, B.REGISTERS.staffZ);
        r.staff.group.rotation.y = 0;
        this.dyn.add(r.staff.group);
      }
      if (!want && r.staff) {
        this.dyn.remove(r.staff.group);
        r.staff = null;
      }
    });
    // cintas de la fila en zigzag
    const S = B.SNAKE;
    const rows = this.snakeRows;
    const xL = S.x0 - (S.perRow - 1) * S.gap;
    for (let r = -1; r < rows; r++) {
      const bz = S.z0 + r * S.rowGap + S.rowGap / 2;
      // abierta del lado donde se dobla
      if (r === -1) this.world.add(M.makeBelt(xL - 0.6, S.x0 - 0.7, bz));
      else if (r === rows - 1) this.world.add(M.makeBelt(xL - 0.6, S.x0 - 0.7, bz));
      else if (r % 2 === 0) this.world.add(M.makeBelt(xL + 0.5, S.x0 + 0.6, bz));
      else this.world.add(M.makeBelt(xL - 0.6, S.x0 - 0.5, bz));
    }
  }

  /** Lugar i de la fila en zigzag. */
  /** Filas del zigzag: 0 hasta comprar el local de la izquierda (fila derecha simple). */
  private get snakeRows() {
    const S = B.SNAKE;
    return Save.has('orderHall') ? S.rows[Math.min(this.stage, S.rows.length - 1)] : 0;
  }
  private snakeSpot(i: number) {
    const S = B.SNAKE;
    if (!this.snakeRows) return new THREE.Vector3(B.REGISTERS.xs[0] - 0.4, 0, S.z0 - 0.2 + i * S.gap);
    const row = Math.floor(i / S.perRow);
    const k = i % S.perRow;
    const x = row % 2 === 0 ? S.x0 - k * S.gap : S.x0 - (S.perRow - 1 - k) * S.gap;
    return new THREE.Vector3(x, 0, S.z0 + row * S.rowGap);
  }
  private get snakeMax() {
    const S = B.SNAKE;
    return this.snakeRows ? S.perRow * this.snakeRows : S.smallMax;
  }
  /** ¿Quién cobra en la caja i? 'staff', 'player' o null. */
  private regCharger(i: number): 'staff' | 'player' | null {
    const r = this.regs[i];
    if (!r) return null;
    if (r.staff) return 'staff';
    const p = this.player.pos;
    if (Math.abs(p.x - r.x) < B.REGISTERS.playerReach && Math.abs(p.z - B.REGISTERS.staffZ) < B.REGISTERS.playerReach) return 'player';
    return null;
  }
  private updateRegisters() {
    for (const r of this.regs) {
      if (r.staff) M.animatePerson(r.staff, this.time + r.x, false);
    }
  }

  /** Pizzería: entran → zigzag → pagan en la caja → retiran al costado del mostrador. */
  private updateCustomersBig(dt: number) {
    const snake: Customer[] = [];
    const outside: Customer[] = [];
    const pickup: Customer[] = [];
    for (const c of this.customers) {
      if (c.state === 'queue') (c.lane < 0 ? outside : snake).push(c);
      else if (c.state === 'pickup') pickup.push(c);
    }
    // de la vereda a la fila
    while (outside.length && snake.length < this.snakeMax) {
      const c = outside.shift()!;
      c.lane = 0;
      snake.push(c);
    }
    this.spawnT += dt;
    if (this.spawnT >= 1 / this.spawnRate()) {
      if (snake.length < this.snakeMax) {
        this.spawnT = 0;
        this.spawnCustomer(undefined, 0);
        snake.push(this.customers[this.customers.length - 1]);
      } else if (outside.length < B.RECEPTION.outsideMax) {
        this.spawnT = 0;
        this.spawnCustomer(undefined, -1);
        outside.push(this.customers[this.customers.length - 1]);
      }
    }
    // la cabeza de la fila pasa a una caja libre que esté abierta (la 1 siempre)
    this.regs.forEach((r, i) => {
      if (r.cust && r.cust.state !== 'pay') r.cust = null;
      const open = i === 0 || r.staff;
      if (!r.cust && open && snake.length && pickup.length + this.regs.filter((x) => x.cust).length < B.REGISTERS.pickupMax) {
        const c = snake.shift()!;
        c.state = 'pay';
        c.reg = i;
        c.wait = 0;
        r.cust = c;
      }
    });
    const anyCharging = this.regs.some((_, i) => this.regCharger(i));
    const walk = (c: Customer, spot: THREE.Vector3, i: number, face: number) => {
      const to = this.viaDoor(c.pos, spot);
      const moving = moveTo(c.pos, to, B.CUSTOMER.speed, dt) || to !== spot;
      c.m.group.rotation.y = moving ? Math.atan2(to.x - c.pos.x, to.z - c.pos.z) : face;
      M.animatePerson(c.m, this.time + i, moving);
      return moving;
    };
    const patience = (c: Customer, rate: number, max: number) => {
      c.patience -= dt * rate * this.rushPatience;
      const frac = c.patience / max;
      c.bar.visible = frac < B.CUSTOMER.patienceShowBelow;
      if (c.bar.visible) {
        M.setPatience(c.bar, frac);
        c.bar.quaternion.copy(this.camera.quaternion).premultiply(c.m.group.quaternion.clone().invert());
      }
      if (c.patience <= 0) {
        c.state = 'leave';
        c.bar.visible = false;
        this.stats.angry++;
        this.rate(1);
        Sound.angry();
        const sp = this.toScreen(c.pos.clone().add(new THREE.Vector3(0, 2.2, 0)));
        this.hud.float('😡', sp.x, sp.y, 'angry');
      }
    };
    outside.forEach((c, i) => {
      walk(c, new THREE.Vector3(B.RECEPTION.outsideX0 + i * B.CUSTOMER.queueGap, 0, B.RECEPTION.outsideZ), i, -Math.PI / 2);
    });
    snake.forEach((c, i) => {
      walk(c, this.snakeSpot(i), i, Math.floor(i / B.SNAKE.perRow) % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
      // sólo pierden paciencia los de la primera fila: los de atrás recién llegan
      if (Save.data.bought.length > 0 && i < B.SNAKE.perRow) patience(c, anyCharging ? B.SNAKE.patienceRate : B.SNAKE.idleRate, B.CUSTOMER.patience);
      else if (i >= B.SNAKE.perRow) c.bar.visible = false;
    });
    // pagando
    this.regs.forEach((r, i) => {
      const c = r.cust;
      if (!c) return;
      const moving = walk(c, new THREE.Vector3(r.x, 0, B.REGISTERS.frontZ), i, Math.PI);
      const who = this.regCharger(i);
      if (!moving && who) {
        c.wait += dt;
        if (c.wait >= (who === 'player' ? B.REGISTERS.playerPay : B.REGISTERS.staffPay)) {
          this.earn(this.price(), c.pos);
          c.state = 'pickup';
          c.wait = 0;
          c.patience = B.CUSTOMER.pickupPatience;
          c.bar.visible = false;
          r.cust = null;
          pickup.push(c);
        }
      } else if (!moving && Save.data.bought.length > 0) patience(c, 0.5, B.CUSTOMER.patience);
    });
    // retiro: esperan al costado y se llevan la pizza en orden
    pickup.forEach((c, i) => {
      const spot = new THREE.Vector3(this.counter.pos.x - 1.1 + (i % 4) * 0.75, 0, B.REGISTERS.frontZ + Math.floor(i / 4) * 0.85);
      const moving = walk(c, spot, i + 7, Math.PI);
      if (!moving && i === 0 && this.counter.pile > 0 && (this.extraReady(c) || this.giveUpExtra(c, dt))) {
        c.wait += dt;
        if (c.wait >= B.CUSTOMER.serveTime) {
          const hot = this.takeFromCounter(1) > 0;
          c.state = 'leave';
          c.bar.visible = false;
          syncStack(c.m.stack, 1, 'carry');
          this.giveExtra(c);
          if (hot) {
            this.stats.tips++;
            this.earn(this.price() * (B.TIP.mult - 1), c.pos, true);
          }
          this.served(c.patience / B.CUSTOMER.pickupPatience);
          return;
        }
      }
      if (this.counter.pile === 0 || (i === 0 && !this.extraReady(c))) patience(c, 1, B.CUSTOMER.pickupPatience);
    });
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.state !== 'leave') continue;
      const to = this.viaDoor(c.pos, EXIT);
      const moving = moveTo(c.pos, to, B.CUSTOMER.speed * 1.2, dt) || to !== EXIT;
      c.m.group.rotation.y = Math.atan2(to.x - c.pos.x, to.z - c.pos.z);
      M.animatePerson(c.m, this.time + i, true);
      if (!moving) {
        this.dyn.remove(c.m.group);
        this.customers.splice(i, 1);
      }
    }
    for (const c of this.customers) c.m.group.position.copy(c.pos);
  }

  // ---------- Ventanillas (delivery y auto-pizza) ----------
  private updateWindow(w: Win, dt: number) {
    const cfg = w.cfg;
    const P = B.PARKING;
    const deliv = w.kind === 'delivery';
    const active = w.vehicles.filter((v) => v.state !== 'leave');
    w.t += dt;
    const usedSlots = new Set(active.map((v) => v.slot));
    const freeSlot = deliv ? P.motoZ.findIndex((_, i) => !usedSlots.has(i)) : 0;
    if (w.t >= cfg.every && active.length < cfg.queueMax && freeSlot >= 0) {
      w.t = 0;
      let seated: THREE.Object3D | null = null;
      let group: THREE.Group;
      if (deliv) {
        const color = pick(B.WINDOWS.appColors);
        group = this.makeRiderScooter(color);
        seated = group.getObjectByName('rider') ?? null;
      } else group = M.makeCar(pick(B.WINDOWS.carColors));
      const bar = M.makePatienceBar();
      bar.position.y = 2.4;
      const bubble = M.makeBubble(deliv ? '📦' : '🍕');
      bubble.position.y = 2.9;
      bubble.visible = false;
      const pos = new THREE.Vector3(cfg.spawn[0], 0, cfg.spawn[1]);
      group.position.copy(pos);
      this.dyn.add(group);
      let walker: M.PersonModel | null = null;
      if (deliv) {
        walker = M.makePerson(group.userData.color ?? 0xd9443a, { hair: 0x222222 });
        walker.group.visible = false;
        walker.group.add(bar, bubble);
        this.dyn.add(walker.group);
      } else group.add(bar, bubble);
      const v: Vehicle = { group, pos, state: deliv ? 'arrive' : 'queue', patience: cfg.patience, bar, bubble, speed: deliv ? 6 : 5, walker, wpos: pos.clone(), slot: deliv ? freeSlot : -1, seated, leg: 0 };
      w.vehicles.push(v);
    }
    const queued = w.vehicles.filter((v) => v.state === 'queue');
    // motos: llegan por el pasillo del playón y estacionan
    for (const v of w.vehicles) {
      if (!deliv || !v.walker) continue;
      const slot = new THREE.Vector3(P.motoX, 0, P.motoZ[v.slot]);
      const aisle = new THREE.Vector3(P.motoAisle, 0, P.motoZ[v.slot]);
      if (v.state === 'arrive') {
        const to = v.leg === 0 ? aisle : slot;
        const moving = moveTo(v.pos, to, P.driveSpeed, dt);
        v.group.rotation.y = Math.atan2(to.x - v.pos.x, to.z - v.pos.z);
        if (!moving) {
          if (v.leg === 0) v.leg = 1;
          else {
            // se baja y camina a la ventanilla
            v.state = 'walk';
            if (v.seated) v.seated.visible = false;
            v.wpos.copy(v.pos).add(new THREE.Vector3(0.6, 0, 0));
            v.walker.group.visible = true;
            Sound.scooter();
          }
        }
      } else if (v.state === 'walk') {
        const i = w.vehicles.filter((x) => x.state === 'queue').length;
        const spot = new THREE.Vector3(cfg.head[0] + cfg.step[0] * i, 0, cfg.head[1] + cfg.step[1] * i);
        if (!moveTo(v.wpos, spot, B.CUSTOMER.speed, dt)) {
          v.state = 'queue';
          queued.push(v);
        }
        v.walker.group.rotation.y = Math.atan2(spot.x - v.wpos.x, spot.z - v.wpos.z);
        M.animatePerson(v.walker, this.time + v.slot, true);
      } else if (v.state === 'back') {
        const to = slot.clone().add(new THREE.Vector3(0.6, 0, 0));
        const moving = moveTo(v.wpos, to, B.CUSTOMER.speed, dt);
        v.walker.group.rotation.y = Math.atan2(to.x - v.wpos.x, to.z - v.wpos.z);
        M.animatePerson(v.walker, this.time + v.slot, true);
        if (!moving) {
          // se sube con la caja y se va
          v.walker.group.visible = false;
          if (v.seated) v.seated.visible = true;
          const box = M.makePizzaBox();
          box.position.set(0, 1.2, -0.35);
          v.group.add(box);
          v.state = 'leave';
          v.leg = 0;
          Sound.scooter();
        }
      }
      v.walker.group.position.copy(v.wpos);
    }
    queued.forEach((v, i) => {
      const spot = new THREE.Vector3(cfg.head[0] + cfg.step[0] * i, 0, cfg.head[1] + cfg.step[1] * i);
      let moving: boolean;
      if (deliv && v.walker) {
        moving = moveTo(v.wpos, spot, B.CUSTOMER.speed, dt);
        v.walker.group.rotation.y = moving ? Math.atan2(spot.x - v.wpos.x, spot.z - v.wpos.z) : Math.PI / 2;
        M.animatePerson(v.walker, this.time + i, moving);
        v.walker.group.position.copy(v.wpos);
      } else {
        moving = moveTo(v.pos, spot, v.speed, dt);
        v.group.rotation.y = Math.PI; // mirando hacia el fondo (-Z)
      }
      v.bubble.visible = i === 0 && !moving;
      if (i === 0 && !moving) {
        v.bubble.position.y = 2.9 + Math.sin(this.time * 4) * 0.08;
        v.patience -= dt * this.rushPatience;
      } else if (!moving) v.patience -= dt * 0.5;
      const frac = v.patience / cfg.patience;
      v.bar.visible = frac < B.CUSTOMER.patienceShowBelow;
      const holder = deliv && v.walker ? v.walker.group : v.group;
      if (v.bar.visible) {
        M.setPatience(v.bar, frac);
        v.bar.quaternion.copy(this.camera.quaternion).premultiply(holder.quaternion.clone().invert());
      }
      if (v.patience <= 0) {
        v.state = deliv ? 'back' : 'leave';
        v.bar.visible = v.bubble.visible = false;
        this.stats.angry++;
        this.rate(1);
        Sound.angry();
        const sp = this.toScreen((deliv ? v.wpos : v.pos).clone().add(new THREE.Vector3(0, 2.2, 0)));
        this.hud.float('😡', sp.x, sp.y, 'angry');
      }
    });
    // empleado de la ventanilla: va a buscar de a poco (de la ventana de la cocina o del mostrador) y atiende
    const st = w.staff;
    if (st) {
      st.cd -= dt;
      const spot = new THREE.Vector3(cfg.spot[0], 0, cfg.spot[1]);
      let target = spot;
      const waiting = w.vehicles.filter((v) => v.state === 'queue' || v.state === 'walk').length;
      if (st.carry === 0 && waiting > 0) {
        const fromPass = this.pass.pile > this.waiterReserve() || this.counter.pile === 0;
        target = fromPass ? new THREE.Vector3(this.pass.pos.x - 1.0, 0, B.LAYOUT.big.kitchenWall + 1.1) : this.counterDropSpot(-1.0);
        if (dist2(st.pos, target) < 0.35 && st.cd <= 0) {
          const have = fromPass ? Math.max(0, this.pass.pile - this.waiterReserve()) : this.counter.pile;
          const n = Math.min(B.WINDOW_STAFF.carry, waiting, have);
          if (n > 0) {
            if (fromPass) {
              this.pass.pile -= n;
              syncStack(this.pass.pileGroup, this.pass.pile, 'counter');
            } else this.takeFromCounter(n);
            st.carry = n;
            st.cd = 0.3;
            syncStack(st.m.stack, st.carry, 'carry');
          }
        }
      } else if (st.carry > 0 && dist2(st.pos, spot) < 0.35 && st.cd <= 0 && this.windowHead(w)) {
        st.carry--;
        st.cd = 0.4;
        syncStack(st.m.stack, st.carry, 'carry');
        this.serveWindow(w, false);
      }
      const moving = moveTo(st.pos, target, B.WINDOW_STAFF.speed * this.staffMult, dt);
      st.m.group.rotation.y = moving ? Math.atan2(target.x - st.pos.x, target.z - st.pos.z) : -Math.PI / 2;
      st.m.group.position.copy(st.pos);
      M.animatePerson(st.m, this.time + 7, moving);
    }
    // los que se van
    for (let i = w.vehicles.length - 1; i >= 0; i--) {
      const v = w.vehicles[i];
      if (v.state === 'leave') {
        let to: THREE.Vector3;
        if (deliv) to = v.leg === 0 ? new THREE.Vector3(P.motoAisle, 0, v.pos.z) : new THREE.Vector3(cfg.leave[0], 0, cfg.leave[1]);
        else to = new THREE.Vector3(cfg.leave[0], 0, cfg.leave[1]);
        const moving = moveTo(v.pos, to, v.speed * 1.3, dt);
        v.group.rotation.y = Math.atan2(to.x - v.pos.x, to.z - v.pos.z);
        if (!moving) {
          if (deliv && v.leg === 0) v.leg = 1;
          else {
            this.dyn.remove(v.group);
            if (v.walker) this.dyn.remove(v.walker.group);
            w.vehicles.splice(i, 1);
          }
        }
      }
      v.group.position.copy(v.pos);
    }
  }

  /** Playón: piso, carril del auto-pizza, lugares para motos y autos. */
  private buildParking() {
    const P = B.PARKING;
    const A = P.area;
    const lot = M.box(A.x1 - A.x0, 0.03, A.z1 - A.z0, 0x5b5f66, (A.x0 + A.x1) / 2, 0, (A.z0 + A.z1) / 2);
    lot.receiveShadow = true;
    lot.castShadow = false;
    this.world.add(lot);
    const lane = M.box(P.lane.w, 0.035, 34, 0x4a4e55, P.lane.x, 0, 1);
    lane.castShadow = false;
    this.world.add(lane);
    // flechas del carril (hacia el fondo) y bordes
    for (let z = 13; z > -14; z -= 4) {
      const ar = M.box(0.25, 0.04, 1.1, 0xffffff, P.lane.x, 0, z);
      ar.castShadow = false;
      this.world.add(ar);
    }
    for (const x of [P.lane.x - P.lane.w / 2, P.lane.x + P.lane.w / 2]) {
      const e = M.box(0.12, 0.05, 34, 0xffc93c, x, 0, 1);
      e.castShadow = false;
      this.world.add(e);
    }
    // senda peatonal (cebra) de las motos a la ventanilla de delivery
    for (let k = 0; k < 5; k++) {
      const zb = M.box(1.9, 0.045, 0.25, 0xffffff, P.lane.x, 0, 0.9 + k * 0.45);
      zb.castShadow = false;
      this.world.add(zb);
    }
    // lugares de motos y de autos (líneas blancas)
    for (const z of P.motoZ) {
      const l = M.box(1.4, 0.04, 0.06, 0xffffff, P.motoX, 0, z - 0.6);
      l.castShadow = false;
      this.world.add(l);
    }
    for (const x of P.carX) {
      for (const z of P.carZ) {
        const l = M.box(3.4, 0.04, 0.08, 0xffffff, x, 0, z - 1.4);
        l.castShadow = false;
        this.world.add(l);
      }
    }
    const sg = M.makeSign('PARKING', 3, 0.6, '#2f7dd1');
    sg.position.set(-19, 2.2, A.z1 - 0.4);
    this.world.add(sg);
    for (const x of [-20.4, -17.6]) this.world.add(M.cyl(0.08, 2.2, 0x3a3f47, x, 0, A.z1 - 0.4, 6));
  }

  /** Auto de un grupo que viene a comer (null si no hay lugar). */
  private newCar(): ParkedCar | null {
    const P = B.PARKING;
    const total = P.carX.length * P.carZ.length;
    const used = new Set(this.cars.map((c) => c.spot));
    const free = Array.from({ length: total }, (_, i) => i).filter((i) => !used.has(i));
    if (!free.length) return null;
    const spot = free[Math.floor(Math.random() * free.length)];
    const group = M.makeCar(pick(B.WINDOWS.carColors));
    // si ya hay autos esperando en la entrada, se pone atrás (no encima)
    const waiting = this.cars.filter((c) => c.state === 'arrive' && !c.entered).length;
    const pos = new THREE.Vector3(P.carAisle, 0, P.area.z1 + 2 + waiting * P.carGap);
    group.position.copy(pos);
    this.dyn.add(group);
    const car: ParkedCar = { group, pos, spot, state: 'arrive', leg: 0, members: [] };
    this.cars.push(car);
    return car;
  }
  private carSpot(c: ParkedCar) {
    const P = B.PARKING;
    const x = P.carX[Math.floor(c.spot / P.carZ.length)];
    return new THREE.Vector3(x, 0, P.carZ[c.spot % P.carZ.length]);
  }
  private updateCars(dt: number) {
    const P = B.PARKING;
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i];
      const spot = this.carSpot(c);
      const aisle = new THREE.Vector3(P.carAisle, 0, spot.z);
      let to: THREE.Vector3 | null = null;
      if (c.state === 'arrive') to = c.leg === 0 ? aisle : spot;
      else if (c.state === 'leave') to = c.leg === 0 ? aisle : new THREE.Vector3(P.carAisle, 0, P.area.z1 + 3);
      // pasillo de una sola mano: los que se van tienen prioridad; y nadie se le mete encima al de adelante
      let hold = false;
      if (to && !c.entered) {
        if (c.state === 'arrive') hold = this.cars.some((o) => o.state === 'leave') || this.cars.some((o) => o !== c && o.state === 'arrive' && !o.entered && o.pos.z < c.pos.z - 0.1);
        else hold = this.cars.some((o) => o.state === 'arrive' && o.entered);
      }
      if (to && !hold) {
        const dir = to.clone().sub(c.pos).setY(0);
        if (dir.lengthSq() > 1e-4) {
          dir.normalize();
          for (const o of this.cars) {
            if (o === c || o.state === 'parked') continue;
            const rel = o.pos.clone().sub(c.pos);
            const ahead = rel.dot(dir);
            if (ahead > 0.05 && ahead < P.carGap && Math.abs(rel.x * dir.z - rel.z * dir.x) < 1.3) hold = true;
          }
        }
      }
      if (to && hold) {
        c.group.position.copy(c.pos);
        continue;
      }
      if (to) {
        c.entered = true;
        const moving = moveTo(c.pos, to, P.driveSpeed, dt);
        if (moving) c.group.rotation.y = Math.atan2(to.x - c.pos.x, to.z - c.pos.z);
        if (!moving) {
          if (c.leg === 0) c.leg = 1;
          else if (c.state === 'arrive') {
            c.state = 'parked';
            c.leg = 0;
            c.entered = false;
            c.members.forEach((d, k) => {
              d.pos.copy(c.pos).add(new THREE.Vector3((spot.x < P.carAisle ? 1 : -1) * 1.2, 0, k * 0.5 - 0.5));
              d.m.group.visible = true;
              d.state = 'fromCar';
            });
          } else {
            this.dyn.remove(c.group);
            this.cars.splice(i, 1);
            continue;
          }
        }
      }
      c.group.position.copy(c.pos);
    }
  }

  /** El vehículo que está esperando en la ventanilla (si llegó). */
  windowHead(w: Win) {
    const v = w.vehicles.find((x) => x.state === 'queue');
    if (!v) return null;
    const at = v.walker ? v.wpos : v.pos;
    return dist2(at, new THREE.Vector3(w.cfg.head[0], 0, w.cfg.head[1])) < 0.2 ? v : null;
  }

  private serveWindow(w: Win, hot: boolean) {
    const v = this.windowHead(w);
    if (!v) return;
    v.bar.visible = v.bubble.visible = false;
    if (v.walker) {
      v.state = 'back';
      syncStack(v.walker.stack, 1, 'carry');
    } else {
      v.state = 'leave';
      const box = M.makePizzaBox();
      box.position.set(0, 1.25, 0);
      v.group.add(box);
    }
    if (hot) this.stats.tips++;
    this.earn(this.price() * w.cfg.priceMult * (hot ? B.TIP.mult : 1), v.pos, hot);
    this.served(v.patience / w.cfg.patience);
    Sound.scooter();
  }

  private makeRiderScooter(color: number) {
    const g = M.makeScooter(color);
    const rider = M.makePerson(color, { hair: 0x222222 });
    rider.group.name = 'rider';
    M.sitPerson(rider, true);
    rider.group.position.set(-0.05, 0.3, 0);
    rider.group.rotation.y = Math.PI / 2;
    g.add(rider.group);
    // la moto mira a +X: la giramos para que el grupo mire a +Z como los demás
    const wrap = new THREE.Group();
    g.rotation.y = -Math.PI / 2;
    wrap.add(g);
    wrap.userData.color = color;
    wrap.userData.vehicle = true;
    return wrap;
  }

  // ---------- Rating y premios ----------
  /** Puntaje del servicio: promedio de las últimas atenciones (1 a 5 estrellas). */
  get rating() {
    const r = Save.data.ratings;
    return r.length ? r.reduce((a, b) => a + b, 0) / r.length : 5;
  }
  private rate(stars: number) {
    const r = Save.data.ratings;
    r.push(stars);
    while (r.length > B.RATING.window) r.shift();
  }
  /** Alguien se fue atendido. frac = paciencia que le quedaba (0 a 1). */
  private served(frac: number) {
    Save.data.sold++;
    const stars = frac >= B.RATING.five ? 5 : frac >= B.RATING.four ? 4 : 3;
    this.rate(stars);
    if (stars === 5) Save.data.happy++;
    this.checkAwards();
  }
  private checkAwards() {
    for (const a of B.AWARDS) {
      if (Save.data.awards.includes(a.id)) continue;
      const v = a.kind === 'sold' ? Save.data.sold : a.kind === 'happy' ? Save.data.happy : Save.data.ratings.length >= B.RATING.window ? this.rating : 0;
      if (v < a.goal) continue;
      Save.data.awards.push(a.id);
      const bonus = Math.round(a.bonus * B.cityIncomeMult(Save.data.city));
      Save.data.money += bonus;
      Sound.fanfare();
      this.hud.banner(`🏆 +$${fmt(bonus)}`, false);
      this.addFame(B.FAME.perAward);
      this.hud.newspaper(a.title, `${pick(B.PAPER.awardLines)}<br><b>+${B.FAME.perAward} 🌟 FAME</b>`, false, B.PAPER.noteSeconds);
      this.buildAwards();
      this.persist();
      return;
    }
  }
  /** Cuadros de los premios colgados en la pared del fondo. */
  private awardsGroup = new THREE.Group();
  private buildAwards() {
    this.awardsGroup.clear();
    if (!this.awardsGroup.parent) this.world.add(this.awardsGroup);
    const big = this.bigShop;
    const z = (big ? B.LAYOUT.big.back : B.LAYOUT.mini.back) + 0.2;
    const maxX = big ? B.LAYOUT.big.x - 1 : B.LAYOUT.mini.x - 0.6;
    const list = B.AWARDS.filter((a) => Save.data.awards.includes(a.id));
    // en el local chico entran pocos: se ven los últimos
    const slots = Math.floor((maxX * 2) / 1.3);
    list.slice(-slots).forEach((a, i) => {
      const f = M.makeFrame(a.icon, a.short);
      const x = -maxX + 0.65 + i * 1.3;
      f.position.set(x, big ? 1.3 : 1.15, z);
      this.awardsGroup.add(f);
    });
  }

  private earn(amount: number, at: THREE.Vector3, tip = false) {
    amount = Math.round(amount);
    Save.data.money += amount;
    this.earnAcc += amount;
    if (this.rushLeft > 0) this.rushEarn += amount;
    if (tip) Sound.tip();
    else Sound.coin();
    const sp = this.toScreen(at.clone().add(new THREE.Vector3(0, 2, 0)));
    this.hud.float(tip ? `+$${fmt(amount)} TIP!` : `+$${fmt(amount)}`, sp.x, sp.y, tip ? 'tip' : '');
  }

  /** Saca n cajas de arriba del mostrador. Devuelve cuántas eran calentitas (de propina). */
  private takeFromCounter(n: number) {
    let hot = 0;
    for (let i = 0; i < n && this.counter.pile > 0; i++) {
      this.counter.pile--;
      if (this.counter.hot.pop()) hot++;
    }
    this.syncCounter();
    return hot;
  }
  private addToCounter(hot: boolean) {
    this.counter.pile++;
    this.counter.hot.push(hot);
    this.syncCounter();
  }
  private syncCounter() {
    syncStack(this.counter.pileGroup, this.counter.pile, 'counter');
    this.counter.pileGroup.children.forEach((b, i) => M.setBoxHot(b, !!this.counter.hot[i]));
  }

  private updatePads(dt: number) {
    const p = this.player;
    for (const [id, pad] of this.pads) {
      const cost = this.cost(pad.def);
      const paid = this.padPaid[id] ?? 0;
      // aparecer con un "pop"
      const sc = pad.mesh.mesh.scale.x;
      if (sc < 1) pad.mesh.mesh.scale.setScalar(Math.min(1, sc + dt * 4));
      const half = (pad.def.size ?? (pad.def.id === 'newCity' ? 2.6 : 2.2)) / 2;
      const on = Math.abs(p.pos.x - pad.at[0]) < half && Math.abs(p.pos.z - pad.at[1]) < half;
      if (on && Save.data.money > 0 && paid < cost) {
        const rate = Math.max(cost / B.FIRST_MINUTE.payTime, 20);
        const pay = Math.min(Save.data.money, rate * dt, cost - paid);
        Save.data.money -= pay;
        this.padPaid[id] = paid + pay;
        Sound.pay();
        if (paid + pay >= cost - 1e-6) {
          this.buy(pad.def, pad.at);
          return;
        }
      }
      pad.mesh.draw(pad.def.icon, pad.def.title, '$' + fmt(Math.ceil(cost - (this.padPaid[id] ?? 0))), (this.padPaid[id] ?? 0) / cost, Save.data.money + (this.padPaid[id] ?? 0) >= cost);
    }
  }

  /** Ítems del mercado que ya se pueden ver. */
  marketItems() {
    return B.MARKET.filter((m) => (!m.needs || Save.has(m.needs)) && Save.data.city >= (m.minCity ?? 0));
  }
  private refreshShop() {
    const items = this.marketItems();
    const canBuy = items.some((m) => !Save.has(m.id) && Save.data.money >= this.cost(m)) || B.FAME.perks.some((p) => (p.costs[this.perk(p.id)] ?? 1e9) <= Save.data.fame);
    this.hud.setShop(Save.has('pizzeria'), canBuy);
  }
  private openMarket() {
    this.paused = true;
    for (const m of this.marketItems()) if (!Save.data.seenMarket.includes(m.id) && Save.data.money >= this.cost(m)) Save.data.seenMarket.push(m.id);
    const render = () =>
      this.hud.showMarket(
        this.marketItems().map((m) => ({
          id: m.id as string,
          icon: m.icon,
          title: m.title,
          desc: m.desc,
          cost: fmt(this.cost(m)),
          state: Save.has(m.id) ? 'owned' : Save.data.money >= this.cost(m) ? 'buy' : ('poor' as 'buy' | 'poor' | 'owned'),
        })).concat(
          B.FAME.perks.map((p) => {
            const lv = this.perk(p.id);
            const cost = p.costs[lv];
            return {
              id: 'perk:' + p.id,
              icon: p.icon,
              title: `${p.title} ${'★'.repeat(lv)}${'☆'.repeat(p.costs.length - lv)}`,
              desc: p.desc,
              cost: cost === undefined ? '' : `🌟${cost}`,
              state: cost === undefined ? 'owned' : Save.data.fame >= cost ? 'buy' : 'poor',
            };
          }),
        ),
        Save.data.fame,
        (id) => {
          if (id.startsWith('perk:')) this.buyPerk(id.slice(5));
          else this.buyMarket(id as B.PadId);
          render();
        },
        () => (this.paused = false),
      );
    render();
  }
  /** Compra en el mercado (el bot también la usa). */
  buyMarket(id: B.PadId) {
    const m = B.MARKET.find((x) => x.id === id);
    if (!m || Save.has(id) || (m.needs && !Save.has(m.needs))) return false;
    const cost = this.cost(m);
    if (Save.data.money < cost) return false;
    Save.data.money -= cost;
    Save.data.bought.push(id);
    this.buyLog.push({ id, t: Math.round(this.time) });
    Sound.buy();
    this.hud.banner(`${m.title}!`, false);
    this.build(false);
    this.persist();
    return true;
  }
  private signing = false;
  private productHintUntil = 0;
  private buy(def: B.PadDef, at: [number, number]) {
    if (!this.signing) {
      delete this.padPaid[def.id];
      this.buyLog.push({ id: def.id, t: Math.round(this.time) });
    }
    if (def.id === 'newCity') {
      this.persist();
      this.paused = true;
      Sound.fanfare();
      const next = B.CITIES[(Save.data.city + 1) % B.CITIES.length].name;
      this.hud.modal(
        '🍕 Your pizza is famous!',
        `Open a new restaurant in <b>${next}</b>.<br>Earnings <b>x${B.cityIncomeMult(Save.data.city + 1).toFixed(1)}</b> forever!`,
        `FLY TO ${next.toUpperCase()} ✈️`,
        () => this.moveCity(),
      );
      return;
    }
    if (def.lot && !this.signing) {
      // contrato para firmar
      this.signing = true;
      this.paused = true;
      Sound.buy();
      this.hud.modal(
        '📜 CONTRACT',
        `You are buying ${def.lot}.<br><br><i>Price: $${fmt(this.cost(def))}</i><br><br><span class="sig">✍️ sign here</span>`,
        'SIGN ✍️',
        () => {
          this.paused = false;
          this.buy(def, at);
          this.signing = false;
          Sound.fanfare();
          Crazy.happytime();
          this.hud.newspaper(`Pizzeria buys ${def.lot!.replace(/^the /, 'the ')}`, 'The business keeps growing on the block.<br><b>+1 🌟 FAME</b>', false, B.PAPER.noteSeconds);
          this.addFame(B.FAME.perLot);
        },
      );
      return;
    }
    Save.data.bought.push(def.id);
    if (def.id === 'helper1') this.tipHintUntil = this.time + B.TIP.hintSeconds;
    if (def.id === 'dining') this.tableHintUntil = this.time + B.DINING.hintSeconds;
    // si aparece un horno donde estás parado, quedás adelante (al lado de su pila), no atrás
    if (B.OVEN_SLOTS.some((o) => o.pad === def.id)) this.player.pos.set(at[0], 0, at[1] + 1.9);
    // al agrandar el local, el jugador queda frente al mostrador (no adentro de una pared)
    if (def.id === 'pizzeria') this.player.pos.set(0, 0, B.LAYOUT.big.kitchenWall + 1.6);
    Sound.buy();
    this.hud.banner(def.msg, def.id === 'pizzeria' || def.id === 'restaurant');
    this.build(false);
    this.persist();
  }

  private moveCity() {
    Save.data.city++;
    Save.data.bought = [];
    Save.data.money = 0;
    this.padPaid = {};
    this.counter.pile = 0;
    this.counter.hot = [];
    this.player.carry = 0;
    this.player.raw = 0;
    this.player.extra = 0;
    this.player.extras = [];
    this.counter.extras = [];
    this.syncPlayer();
    this.player.pos.set(-1.4, 0, -0.6);
    this.clearOvens();
    this.build(true);
    this.ovens[0].pile = B.OVEN.startPile;
    for (const h of this.helpers) {
      h.carry = h.raw = h.prepT = 0;
      h.oven = h.prep = null;
      syncCarry(h.m.stack, 0, 0);
    }
    syncStack(this.ovens[0].pileGroup, this.ovens[0].pile, 'column');
    this.persist();
    this.paused = false;
    const cname = B.CITIES[Save.data.city % B.CITIES.length].name;
    this.addFame(B.FAME.perCity);
    const np = this.product;
    Crazy.happytime();
    this.hud.newspaper(`Famous pizza chain arrives in ${cname}!`, np ? `New on the menu: ${np.icon} ${np.name}! Grab it from the machine.` : 'Locals already lining up around the block.', true, B.PAPER.introSeconds + 1);
    if (np) this.productHintUntil = this.time + 10;
  }

  /** Saca hornos, pilas de cajas y el salón (al mudarse o reiniciar). */
  private clearOvens() {
    for (const o of this.ovens) this.dyn.remove(o.pileGroup);
    this.ovens = [];
    for (const it of this.beltItems) this.dyn.remove(it.mesh);
    this.beltItems = [];
    // también el salón: clientes sentados y pizzas en las mesas
    for (const d of this.diners) this.dyn.remove(d.m.group);
    for (const seat of this.seats) {
      if (seat.plate) this.dyn.remove(seat.plate);
      if (seat.dirty) this.dyn.remove(seat.dirty);
    }
    this.cleanPlates = 0;
    this.dirtyPile = 0;
    this.dishPool = 0;
    this.dishIntro = false;
    for (const w of this.waiters) {
      w.dirty = 0;
      w.bus = null;
      M.setPlateStack(w.dirtyG, 0, true);
    }
    this.diners = [];
    this.seats = [];
    for (const c of this.cars) this.dyn.remove(c.group);
    this.cars = [];
    for (const w of this.windows) {
      for (const v of w.vehicles) {
        this.dyn.remove(v.group);
        if (v.walker) this.dyn.remove(v.walker.group);
      }
      if (w.staff) this.dyn.remove(w.staff.m.group);
    }
    this.windows = [];
    for (const r of this.regs) if (r.staff) this.dyn.remove(r.staff.group);
    this.regs = [];
    this.host.group = [];
    this.host.mode = 'idle';
    for (const w of this.waiters) w.targets = [];
  }

  private resetAll() {
    Save.reset();
    this.padPaid = {};
    this.counter.pile = 0;
    this.counter.hot = [];
    this.player.carry = 0;
    this.player.raw = 0;
    this.player.extra = 0;
    this.player.extras = [];
    this.counter.extras = [];
    this.syncPlayer();
    this.player.pos.set(-1.4, 0, -0.6);
    this.clearOvens();
    for (const h of this.helpers) this.dyn.remove(h.m.group);
    this.helpers = [];
    for (const p of this.pads.values()) this.dyn.remove(p.mesh.mesh);
    this.pads.clear();
    this.time = 0;
    this.build(true);
  }

  /** Qué tiene que hacer el jugador en la cocina: preparar, hornear o sacar. */
  private kitchenHint(): { target: THREE.Vector3 | null; text: string | null } {
    const p = this.player;
    const o = [...this.ovens].sort((a, b) => b.pile - a.pile)[0];
    if (p.raw > 0) {
      const free = this.ovens.find((x) => x.baking.length < this.ovenSpec.slots);
      return free ? { target: free.pilePos.clone(), text: 'Put it in the oven!' } : { target: null, text: 'Oven is full, wait!' };
    }
    if (o && o.pile > 0) return { target: o.pilePos.clone(), text: 'Grab the pizzas!' };
    if (this.freeOvenSlots() > 0 && this.preps[0]) return { target: this.preps[0].front.clone(), text: 'Make pizzas!' };
    return { target: o ? o.pilePos.clone() : null, text: 'Baking...' };
  }

  /** Flecha + texto guía. Sólo ayuda de verdad hasta la primera compra. */
  private updateGuide() {
    const p = this.player;
    let target: THREE.Vector3 | null = null;
    let text: string | null = null;
    const firstPad = this.pads.values().next().value as Pad | undefined;
    if (Save.data.bought.length === 0 && Save.data.city === 0) {
      const affordable = firstPad && Save.data.money + (this.padPaid[firstPad.def.id] ?? 0) >= this.cost(firstPad.def);
      if (affordable && firstPad) {
        target = new THREE.Vector3(firstPad.at[0], 0, firstPad.at[1]);
        text = 'Step on the square to buy!';
      } else if (p.carry > 0) {
        target = this.counter.pos.clone().add(new THREE.Vector3(0, 0.9, -0.2));
        text = 'Serve the customers!';
      } else if (this.counter.pile === 0) {
        ({ target, text } = this.kitchenHint());
      }
    } else if (Save.data.city === 0 && this.helpers.length === 0 && p.carry === 0 && this.counter.pile < 3) {
      ({ target, text } = this.kitchenHint());
    } else if (firstPad && Save.data.money + (this.padPaid[firstPad.def.id] ?? 0) >= this.cost(firstPad.def)) {
      // después: la flecha marca cuando te alcanza para el próximo cuadro
      target = new THREE.Vector3(firstPad.at[0], 0, firstPad.at[1]);
    }
    // pizzería sin cajera: hay que ir a cobrar
    const r0 = this.regs[0];
    if (r0 && !r0.staff && r0.cust && this.regCharger(0) !== 'player' && dist2(r0.cust.pos, new THREE.Vector3(r0.x, 0, B.REGISTERS.frontZ)) < 0.5) {
      target = new THREE.Vector3(r0.x, 0, B.REGISTERS.staffZ);
      text = '💵 Charge the customer!';
    }
    // sin platos limpios: a lavar
    if (this.dishesOn && this.cleanPlates === 0 && this.dirtyPile > 0 && !this.washer) {
      target = new THREE.Vector3(B.DISH.x, 0, B.LAYOUT.big.kitchenWall - 0.8);
      text = '🍽 No clean plates! Wash them at the sink';
    }
    // mercado: avisar cuando hay una mejora nueva que te alcanza
    const fresh = this.marketItems().find((m) => !Save.has(m.id) && !Save.data.seenMarket.includes(m.id) && Save.data.money >= this.cost(m));
    this.hud.pointShop(!!fresh);
    if (fresh && !text) text = `🛒 New in the MARKET: ${fresh.title}!`;
    // no mostrar la flecha si ya estás ahí
    if (this.time < this.productHintUntil && this.product) text = `${this.product.icon} Some customers want ${this.product.name} too!`;
    if (this.time < this.tipHintUntil) text = '🔥 Pizzas YOU serve pay x2 TIPS!';
    if (this.time < this.tableHintUntil) text = '🪑 Bring pizzas to the tables!';
    if (this.time < this.dishHintUntil) text = '🍽 Big city, big restaurant: waiters bring dirty plates to the sink. YOU wash them!';
    if (target && dist2(p.pos, target) < 1.2) target = null;
    this.arrow.visible = !!target;
    if (target) {
      this.arrow.position.set(target.x, 2.4 + Math.sin(this.time * 5) * 0.25 + (target.y || 0), target.z);
      this.arrow.rotation.y = this.time * 2;
    }
    this.hud.hint(text);

    // barra de meta: próximo cuadro
    if (firstPad) {
      const cost = this.cost(firstPad.def);
      const have = Save.data.money + (this.padPaid[firstPad.def.id] ?? 0);
      this.hud.setGoal(`Next: ${firstPad.def.title} · $${fmt(Math.min(have, cost))} / $${fmt(cost)}`, have / cost);
    }
    const city = B.CITIES[Save.data.city % B.CITIES.length];
    const mult = B.cityIncomeMult(Save.data.city);
    this.hud.setPlace(`${city.name} · ${B.STAGES[this.stage].name}${mult > 1 ? ` · x${mult.toFixed(1)}` : ''}`);
    this.hud.setStats(this.rating, Save.data.sold, Save.data.awards.length, Save.data.fame);
  }

  /** Las cajas nuevas aparecen con un "pop". */
  private animateStacks(dt: number) {
    const k = 1 - Math.exp(-dt * 14);
    const groups = [this.player.m.stack, this.counter.pileGroup, ...this.ovens.map((o) => o.pileGroup), ...this.helpers.map((h) => h.m.stack), ...this.waiters.map((w) => w.m.stack), ...this.windows.filter((w) => w.staff).map((w) => w.staff!.m.stack)];
    for (const g of groups) for (const c of g.children) if (c.scale.x < 0.999) c.scale.setScalar(c.scale.x + (1 - c.scale.x) * k);
    // la pila del jugador se balancea un poco al caminar
    this.player.m.stack.rotation.z = this.player.moving ? Math.sin(this.time * 6) * 0.04 * Math.min(1, this.player.carry / 6) : 0;
  }

  // ===================================================================
  //  Cámara
  // ===================================================================
  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    const aspect = w / h;
    const zoom = (1 + this.stage * B.CAMERA.stageZoom) * (this.closeUp ? B.CAMERA.closeUp : 1);
    let tall = (aspect < 1 ? B.CAMERA.tallPortrait : B.CAMERA.tallLandscape) * zoom;
    tall = Math.max(tall, (B.CAMERA.minUnitsWide * zoom) / aspect);
    this.camera.top = tall / 2;
    this.camera.bottom = -tall / 2;
    this.camera.left = (-tall * aspect) / 2;
    this.camera.right = (tall * aspect) / 2;
    this.camera.updateProjectionMatrix();
  }

  private updateCamera(dt: number) {
    // seguir al jugador, un poco corrido hacia el mostrador para ver a los clientes
    const want = this.closeUp ? this.player.pos.clone().add(new THREE.Vector3(0.6, 0, 1.4)) : this.player.pos.clone().lerp(new THREE.Vector3(1.5, 0, 2), 0.35);
    this.camTarget.lerp(want, 1 - Math.exp(-dt * B.CAMERA.follow));
    this.camera.position.copy(this.camTarget).add(CAM_OFFSET);
    this.camera.lookAt(this.camTarget);
    this.sun.position.copy(this.camTarget).add(new THREE.Vector3(-10, 22, 8));
    this.sun.target.position.copy(this.camTarget);
  }

  toScreen(v: THREE.Vector3) {
    const p = v.clone().project(this.camera);
    return { x: ((p.x + 1) / 2) * window.innerWidth, y: ((1 - p.y) / 2) * window.innerHeight };
  }
}

// =====================================================================
//  Ayudantes
// =====================================================================
function dist2(a: THREE.Vector3, b: THREE.Vector3) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
/** Mueve pos hacia target. Devuelve true si todavía se está moviendo. */
function moveTo(pos: THREE.Vector3, target: THREE.Vector3, speed: number, dt: number) {
  const dx = target.x - pos.x;
  const dz = target.z - pos.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.05) return false;
  const step = Math.min(d, speed * dt);
  pos.x += (dx / d) * step;
  pos.z += (dz / d) * step;
  return true;
}
function lerpAngle(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}
const helperSeeds = new WeakMap<object, number>();
function idxSeed(o: object) {
  let s = helperSeeds.get(o);
  if (s === undefined) helperSeeds.set(o, (s = Math.random() * 10));
  return s;
}
const SHIRTS = [0x2f7dd1, 0x37b37e, 0xf2c230, 0x9b5de5, 0xf15bb5, 0x00bbf9, 0xfb8500, 0x8ac926];
const HAIRS = [0x4a2e1a, 0x1b1b1b, 0xd9a441, 0x8a3b12, 0x777777];
function pick<T>(a: T[]) {
  return a[Math.floor(Math.random() * a.length)];
}
function randomShirt() {
  return SHIRTS[Math.floor(Math.random() * SHIRTS.length)];
}
function randomHair() {
  return HAIRS[Math.floor(Math.random() * HAIRS.length)];
}

/** Deja exactamente n cajas en el grupo, acomodadas según el tipo de pila. */
/** Pila en la mano: cajas listas abajo y pizzas crudas arriba. */
function syncCarry(g: THREE.Group, baked: number, raw: number) {
  if (g.userData.baked === baked && g.userData.raw === raw) return;
  g.userData.baked = baked;
  g.userData.raw = raw;
  g.clear();
  for (let i = 0; i < baked; i++) {
    const b = M.makePizzaBox();
    b.position.set(0, i * M.PIZZA_BOX_H, 0);
    b.rotation.y = (Math.random() - 0.5) * 0.25;
    b.scale.setScalar(0.4);
    g.add(b);
  }
  for (let i = 0; i < raw; i++) {
    const r = M.makeRawPizza();
    r.position.set(0, baked * M.PIZZA_BOX_H + i * M.RAW_H * 0.6, 0);
    r.scale.setScalar(0.75);
    g.add(r);
  }
}
/** Pizzas crudas arriba del horno (se ven entrar). */
function syncRaw(g: THREE.Group, n: number) {
  while (g.children.length > n) g.remove(g.children[g.children.length - 1]);
  while (g.children.length < n) {
    const r = M.makeRawPizza();
    const i = g.children.length;
    // en la mesita de la máquina van apiladas una arriba de otra
    if (g.userData.column) r.position.set(0, i * M.RAW_H * 0.75, 0);
    else {
      const cols = g.userData.cols ?? 3;
      r.position.set((-(cols - 1) / 2 + (i % cols)) * 0.45, Math.floor(i / cols) * M.RAW_H, 0);
    }
    r.scale.setScalar(0.6);
    g.add(r);
  }
}

function syncStack(g: THREE.Group, n: number, kind: 'column' | 'carry' | 'counter' | 'plate') {
  while (g.children.length > n) g.remove(g.children[g.children.length - 1]);
  while (g.children.length < n) {
    const i = g.children.length;
    if (kind === 'plate') {
      const pl = M.makePlatePizza();
      pl.position.set(0, i * 0.09, 0);
      g.add(pl);
      continue;
    }
    const b = M.makePizzaBox();
    if (kind === 'counter') {
      const col = i % 4;
      const row = Math.floor(i / 4);
      b.position.set(-1.15 + col * 0.68, row * M.PIZZA_BOX_H, 0);
    } else {
      b.position.set(0, i * M.PIZZA_BOX_H, 0);
      b.rotation.y = (Math.random() - 0.5) * 0.25;
    }
    b.scale.setScalar(0.4);
    g.add(b);
  }
}

/** Piso de baldosas a cuadros (textura repetida). */
function fmtTime(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${m}m` : `${Math.max(1, m)} min`;
}
/** Piso de cocina: baldosas blancas chicas con junta gris. */
function tileFloor(w: number, d: number, cx: number, cz: number) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#e9edf0';
  c.fillRect(0, 0, 128, 128);
  c.fillStyle = '#dfe4e8';
  c.fillRect(0, 0, 64, 64);
  c.fillRect(64, 64, 64, 64);
  c.strokeStyle = '#b8c0c8';
  c.lineWidth = 3;
  for (const v of [0, 64, 128]) {
    c.beginPath();
    c.moveTo(v, 0);
    c.lineTo(v, 128);
    c.moveTo(0, v);
    c.lineTo(128, v);
    c.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(w / 1.2, d / 1.2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshToonMaterial({ map: tex, gradientMap: M.ramp() }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(cx, 0.012, cz);
  m.receiveShadow = true;
  return m;
}

function checkerFloor(w: number, d: number, cx: number, cz: number, colors: [string, string] = ['#f6c843', '#fff6dc']) {
  const cv = document.createElement('canvas');
  // baldosas con junta y un poco de brillo (2x2 por repetición)
  const S = 256;
  cv.width = cv.height = S;
  const c = cv.getContext('2d')!;
  const tile = (x: number, y: number, light: boolean) => {
    const h = S / 2;
    const grad = c.createLinearGradient(x, y, x + h, y + h);
    grad.addColorStop(0, light ? colors[1] : colors[0]);
    grad.addColorStop(1, light ? colors[1] : colors[0]);
    c.fillStyle = grad;
    c.fillRect(x, y, h, h);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(x + 10, y + 10, h * 0.35, 6);
  };
  tile(0, 0, false);
  tile(S / 2, 0, true);
  tile(0, S / 2, true);
  tile(S / 2, S / 2, false);
  c.strokeStyle = 'rgba(150,110,60,0.45)';
  c.lineWidth = 4;
  for (const v of [0, S / 2, S]) {
    c.beginPath();
    c.moveTo(v, 0);
    c.lineTo(v, S);
    c.moveTo(0, v);
    c.lineTo(S, v);
    c.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(w / 2, d / 2);
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(cx, 0.02, cz);
  m.receiveShadow = true;
  return m;
}
