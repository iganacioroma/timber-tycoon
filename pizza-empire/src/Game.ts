/**
 * Pizza Empire: el mundo 3D y toda la lógica del juego.
 * Loop: hornos hacen pizzas → el jugador (y los chefs) las llevan al mostrador →
 * los clientes pagan → pisás cuadros para comprar → el local crece → nueva ciudad.
 */
import * as THREE from 'three';
import * as B from './balance';
import * as M from './models';
import { Save } from './save';
import { Sound } from './sound';
import { HUD, fmt } from './hud';
import { Joystick } from './joystick';

const SCREEN_RIGHT = new THREE.Vector3(1, 0, -1).normalize();
const SCREEN_DOWN = new THREE.Vector3(1, 0, 1).normalize();
const CAM_OFFSET = new THREE.Vector3(30, 34, 30);
const SPAWN = new THREE.Vector3(10, 0, 14);
const EXIT = new THREE.Vector3(-10, 0, 14);
const BOUNDS = { x0: -14, x1: 17, z0: -4.6, z1: 15 };

interface Oven {
  group: THREE.Group;
  fire: THREE.Mesh;
  pos: THREE.Vector3;
  pilePos: THREE.Vector3;
  pile: number;
  pileGroup: THREE.Group;
  t: number;
}
interface Customer {
  m: M.PersonModel;
  pos: THREE.Vector3;
  state: 'queue' | 'leave';
  wait: number;
  lane: number;
  patience: number;
  bar: THREE.Group;
}
interface Helper {
  m: M.PersonModel;
  pos: THREE.Vector3;
  carry: number;
  mode: 'get' | 'drop';
  cd: number;
  oven: Oven | null;
}
interface Pad {
  def: B.PadDef;
  mesh: M.PadMesh;
}
interface Seat {
  pos: THREE.Vector3;
  table: THREE.Vector3;
  diner: Diner | null;
  /** Caja de pizza sobre la mesa mientras come. */
  plate: THREE.Object3D | null;
}
interface Diner {
  m: M.PersonModel;
  pos: THREE.Vector3;
  state: 'toSeat' | 'wait' | 'eat' | 'leave';
  seat: Seat;
  t: number;
  patience: number;
  bar: THREE.Group;
  bubble: THREE.Sprite;
  hot: boolean;
  /** Mozo que ya viene con su pizza. */
  claimed: boolean;
}
interface Waiter {
  m: M.PersonModel;
  pos: THREE.Vector3;
  carry: number;
  cd: number;
  target: Diner | null;
}
interface Box2 {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export class Game {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  private camTarget = new THREE.Vector3();
  private sun = new THREE.DirectionalLight(0xfff2d8, 2.2);
  private hemi = new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.4);
  private world = new THREE.Group(); // estático: se rearma al crecer
  private dyn = new THREE.Group(); // cosas que se mueven
  private clock = new THREE.Clock();
  private keys = new Set<string>();
  readonly joy: Joystick;
  readonly hud: HUD;
  paused = false;
  time = 0;

  player = { m: M.makePerson(0xd9443a, { chef: true, pants: 0x2a2f3a }), pos: new THREE.Vector3(-1.4, 0, -0.6), carry: 0, cd: 0, moving: false };
  ovens: Oven[] = [];
  counter = { pos: new THREE.Vector3(...[B.COUNTER_AT[0], 0, B.COUNTER_AT[1]]), pile: 0, pileGroup: new THREE.Group(), hot: [] as boolean[] };
  /** Estadísticas para el bot: clientes que se fueron enojados y propinas cobradas. */
  stats = { angry: 0, tips: 0 };
  customers: Customer[] = [];
  helpers: Helper[] = [];
  scooter: { group: THREE.Group; state: 'wait' | 'out'; t: number; load: number; home: THREE.Vector3 } | null = null;
  pads = new Map<B.PadId, Pad>();
  seats: Seat[] = [];
  diners: Diner[] = [];
  waiters: Waiter[] = [];
  private dinerT = 0;
  private tableHintUntil = 0;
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
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, handheld ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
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
    this.dyn.add(this.player.m.group, this.counter.pileGroup);
    this.build(true);
    this.camTarget.copy(this.player.pos);
    this.resize();
    this.renderer.setAnimationLoop(() => this.frame());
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
  carryCap() {
    let c = B.PLAYER.carryBase;
    if (Save.has('bag1')) c *= B.EFFECTS.bagMult;
    if (Save.has('bag2')) c *= B.EFFECTS.bagMult;
    return c;
  }
  price() {
    const st = B.STAGES[this.stage];
    return Math.round(B.CUSTOMER.price * st.priceMult * B.cityIncomeMult(Save.data.city));
  }
  cost(def: B.PadDef) {
    return Math.round(def.cost * B.cityCostMult(Save.data.city));
  }
  bakeTime() {
    return B.OVEN.bakeTime * (Save.has('fastOvens') ? B.EFFECTS.fastOvensMult : 1);
  }

  /** Arma (o rearma) todo lo estático. fresh = arranque o ciudad nueva. */
  private build(fresh: boolean) {
    this.world.clear();
    this.obstacles = [];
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

    // piso de la cocina (cuadriculado) según la etapa
    const [fw, fd] = B.STAGES[stage].floor;
    this.world.add(checkerFloor(fw, fd, 1.6, -5.2 + fd / 2));

    if (stage === 0) {
      const truck = M.makeFoodTruck();
      truck.position.set(0.5, 0, -6.2);
      this.world.add(truck);
    } else {
      const w = stage === 1 ? 21 : 27;
      const b = M.makeBuilding(w, 13, stage === 1 ? 3.2 : 4.2, stage === 1 ? 'PIZZERIA' : 'RISTORANTE', stage);
      b.position.set(1.6, 0, 1.3);
      this.world.add(b);
    }
    // mesas de los salones (cada mesa, 2 sillas). Los clientes sentados se conservan.
    const oldSeats = this.seats;
    this.seats = [];
    for (const room of ['dining', 'hall'] as B.PadId[]) {
      if (!Save.has(room)) continue;
      for (const [x, z] of B.DINING.rooms[room]) {
        const t = M.makeTable();
        t.position.set(x, 0, z);
        this.world.add(t);
        this.obstacles.push({ x0: x - 0.6, x1: x + 0.6, z0: z - 0.6, z1: z + 0.6 });
        for (const sx of [-1, 1]) {
          const old = oldSeats[this.seats.length];
          this.seats.push({ pos: new THREE.Vector3(x + sx * 0.85, 0, z), table: new THREE.Vector3(x, 0, z), diner: old?.diner ?? null, plate: old?.plate ?? null });
        }
      }
    }
    for (const seat of this.seats) if (seat.diner) seat.diner.seat = seat;

    // árboles de decoración
    for (const [x, z, s] of [[-13, -7, 1.2], [-15, 2, 1], [16, -6, 1.3], [17, 4, 1], [-12, 9, 0.9], [14, 9, 1], [-18, -3, 1.4], [20, 0, 1.2]]) {
      const t = M.makeTree(s);
      t.position.set(x, 0, z);
      this.world.add(t);
    }

    // alfombra de entrega detrás del mostrador
    const zone = M.makeDropZone(B.COUNTER.dropZone.w, B.COUNTER.dropZone.d);
    zone.position.set(this.counter.pos.x, 0.03, this.counter.pos.z - 0.5 - B.COUNTER.dropZone.d / 2);
    this.world.add(zone);
    // mostrador
    const counter = M.makeCounter(3.2);
    counter.position.copy(this.counter.pos);
    this.world.add(counter);
    this.obstacles.push({ x0: this.counter.pos.x - 1.7, x1: this.counter.pos.x + 1.7, z0: this.counter.pos.z - 0.5, z1: this.counter.pos.z + 0.5 });

    // hornos (conservan su pila si ya existían)
    const oldPiles = this.ovens.map((o) => o.pile);
    for (const o of this.ovens) this.dyn.remove(o.pileGroup);
    this.ovens = [];
    B.OVEN_SLOTS.forEach((slot, i) => {
      if (slot.pad && !Save.has(slot.pad)) return;
      const g = M.makeOven();
      g.position.set(slot.at[0], 0, slot.at[1]);
      this.world.add(g);
      const pileGroup = new THREE.Group();
      const pilePos = new THREE.Vector3(slot.at[0], 0, slot.at[1] + 1.35);
      pileGroup.position.copy(pilePos);
      this.dyn.add(pileGroup);
      const startPile = fresh && i === 0 && Save.data.sold === 0 ? B.OVEN.startPile : 0;
      this.ovens.push({ group: g, fire: g.getObjectByName('fire') as THREE.Mesh, pos: g.position.clone(), pilePos, pile: oldPiles[this.ovens.length] ?? startPile, pileGroup, t: 0 });
      this.obstacles.push({ x0: slot.at[0] - 0.85, x1: slot.at[0] + 0.85, z0: slot.at[1] - 0.75, z1: slot.at[1] + 0.75 });
    });
    for (const o of this.ovens) syncStack(o.pileGroup, o.pile, 'column');

    // chefs
    const wantHelpers = (['helper1', 'helper2', 'helper3'] as B.PadId[]).filter((h) => Save.has(h)).length;
    while (this.helpers.length < wantHelpers) {
      const m = M.makePerson(0x2f7dd1, { chef: true });
      const pos = new THREE.Vector3(-3 + this.helpers.length, 0, 0);
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      this.helpers.push({ m, pos, carry: 0, mode: 'get', cd: 0, oven: null });
    }
    while (this.helpers.length > wantHelpers) this.dyn.remove(this.helpers.pop()!.m.group);

    // mozos
    const wantWaiters = (['waiter1', 'waiter2'] as B.PadId[]).filter((h) => Save.has(h)).length;
    while (this.waiters.length < wantWaiters) {
      const m = M.makePerson(0x1f2d3d, { pants: 0x111111 });
      m.body.add(M.box(0.2, 0.08, 0.04, 0xd9443a, 0, 1.0, 0.21)); // moñito
      const pos = new THREE.Vector3(3 + this.waiters.length, 0, 3.5);
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      this.waiters.push({ m, pos, carry: 0, cd: 0, target: null });
    }
    while (this.waiters.length > wantWaiters) this.dyn.remove(this.waiters.pop()!.m.group);

    // moto de delivery
    if (Save.has('scooter') && !this.scooter) {
      const g = M.makeScooter();
      const rider = M.makePerson(0xff6b00, { hair: 0xd9443a });
      M.sitPerson(rider, true);
      rider.group.position.set(-0.05, 0.3, 0);
      rider.group.rotation.y = Math.PI / 2;
      g.add(rider.group);
      const home = new THREE.Vector3(-10.4, 0, 3.2);
      g.position.copy(home);
      this.dyn.add(g);
      this.scooter = { group: g, state: 'wait', t: 0, load: 0, home };
    } else if (!Save.has('scooter') && this.scooter) {
      this.dyn.remove(this.scooter.group);
      this.scooter = null;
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

    this.refreshPads();
    this.resize();
  }

  private refreshPads() {
    const visible = new Set(this.visiblePadIds());
    for (const [id, p] of this.pads) {
      if (!visible.has(id)) {
        this.dyn.remove(p.mesh.mesh);
        this.pads.delete(id);
      }
    }
    for (const id of visible) {
      if (this.pads.has(id)) continue;
      const def = B.PADS.find((d) => d.id === id)!;
      const mesh = new M.PadMesh(def.id === 'newCity' ? 2.6 : 2.2);
      mesh.mesh.position.set(def.at[0], 0.04, def.at[1]);
      mesh.mesh.scale.setScalar(0.01);
      this.dyn.add(mesh.mesh);
      this.pads.set(id, { def, mesh });
    }
  }

  /** Cuadros que se ven ahora: al principio de a uno (primer minuto limpio). */
  visiblePadIds(): B.PadId[] {
    const left = B.PADS.filter((d) => !Save.has(d.id));
    const n = Save.data.bought.length < B.FIRST_MINUTE.oneAtATimeUntil ? 1 : B.FIRST_MINUTE.maxVisible;
    return left.slice(0, n).map((d) => d.id);
  }

  private queueSpot(lane: number, i: number) {
    const lanes = B.STAGES[this.stage].lanes;
    const x = lanes[Math.min(lane, lanes.length - 1)];
    return new THREE.Vector3(this.counter.pos.x + x, 0, this.counter.pos.z + 1.25 + i * B.CUSTOMER.queueGap);
  }

  private spawnCustomer(at: THREE.Vector3 | undefined, lane: number) {
    const m = M.makePerson(randomShirt(), { hair: randomHair(), pants: Math.random() < 0.5 ? 0x2a3a5a : 0x3a3f47 });
    const pos = (at ?? SPAWN).clone();
    m.group.position.copy(pos);
    this.dyn.add(m.group);
    const bar = M.makePatienceBar();
    m.group.add(bar);
    this.customers.push({ m, pos, state: 'queue', wait: 0, lane, patience: B.CUSTOMER.patience, bar });
  }

  // ===================================================================
  //  Bucle
  // ===================================================================
  private frame() {
    const dt = Math.min(0.1, this.clock.getDelta());
    if (!this.paused) this.update(dt);
    this.updateCamera(dt);
    this.renderer.render(this.scene, this.camera);
  }

  /** Avanza la simulación (público para el bot de pruebas). */
  update(dt: number) {
    this.time += dt;
    Save.data.playTime += dt;
    this.updatePlayer(dt);
    this.updateOvens(dt);
    for (const h of this.helpers) this.updateHelper(h, dt);
    this.updateCustomers(dt);
    this.updateScooter(dt);
    this.updatePads(dt);
    this.updateGuide();
    this.animateStacks(dt);
    this.updateDiners(dt);
    for (const w of this.waiters) this.updateWaiter(w, dt);
    this.hud.setMoney(Save.data.money);
    this.saveT += dt;
    if (this.saveT > B.SAVE_EVERY) {
      this.saveT = 0;
      this.persist();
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

    p.cd -= dt;
    if (p.cd > 0) return;
    // agarrar del horno
    if (p.carry < this.carryCap()) {
      for (const o of this.ovens) {
        if (o.pile > 0 && dist2(p.pos, o.pilePos) < B.PLAYER.reach) {
          o.pile--;
          p.carry++;
          p.cd = B.PLAYER.pickInterval;
          syncStack(o.pileGroup, o.pile, 'column');
          syncStack(p.m.stack, p.carry, 'carry');
          Sound.pickup();
          return;
        }
      }
    }
    // llevarle la pizza a un cliente sentado (paga más y con propina)
    if (p.carry > 0) {
      const d = this.diners.find((d) => d.state === 'wait' && !d.claimed && dist2(p.pos, d.pos) < B.DINING.reach);
      if (d) {
        p.carry--;
        p.cd = B.PLAYER.dropInterval * 2;
        syncStack(p.m.stack, p.carry, 'carry');
        this.serveDiner(d, true);
        return;
      }
    }
    // dejar en el mostrador
    if (p.carry > 0 && this.counter.pile < B.COUNTER.pileMax && this.nearCounter(p.pos, B.PLAYER.reach + 0.2)) {
      p.carry--;
      this.addToCounter(true);
      p.cd = B.PLAYER.dropInterval;
      syncStack(p.m.stack, p.carry, 'carry');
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

  private updateOvens(dt: number) {
    const bt = this.bakeTime();
    for (const o of this.ovens) {
      (o.fire.material as THREE.MeshBasicMaterial).color.setHSL(0.07 + Math.sin(this.time * 9 + o.pos.x) * 0.02, 1, 0.55);
      if (o.pile >= B.OVEN.pileMax) continue;
      o.t += dt;
      if (o.t >= bt) {
        o.t = 0;
        o.pile++;
        syncStack(o.pileGroup, o.pile, 'column');
      }
    }
  }

  private updateHelper(h: Helper, dt: number) {
    h.cd -= dt;
    let target: THREE.Vector3;
    if (h.mode === 'get') {
      if (!h.oven || (h.oven.pile === 0 && h.carry === 0)) {
        // el horno con más pizzas (y que no esté yendo otro chef)
        const taken = new Set(this.helpers.filter((o) => o !== h && o.mode === 'get').map((o) => o.oven));
        const sorted = [...this.ovens].sort((a, b) => b.pile - a.pile);
        h.oven = sorted.find((o) => !taken.has(o)) ?? sorted[0] ?? null;
      }
      if (!h.oven) return;
      target = h.oven.pilePos.clone().add(new THREE.Vector3(0, 0, 0.7));
      if (dist2(h.pos, target) < 0.35) {
        if (h.cd <= 0 && h.oven.pile > 0 && h.carry < B.HELPER.carry) {
          h.oven.pile--;
          h.carry++;
          h.cd = B.HELPER.pickInterval;
          syncStack(h.oven.pileGroup, h.oven.pile, 'column');
          syncStack(h.m.stack, h.carry, 'carry');
        }
        if (h.carry >= B.HELPER.carry || (h.carry > 0 && h.oven.pile === 0)) h.mode = 'drop';
      }
    } else {
      const idx = this.helpers.indexOf(h);
      target = new THREE.Vector3(this.counter.pos.x - 1.0 + idx * 1.0, 0, this.counter.pos.z - 1.0);
      if (dist2(h.pos, target) < 0.35) {
        if (h.cd <= 0 && h.carry > 0 && this.counter.pile < B.COUNTER.pileMax) {
          h.carry--;
          this.addToCounter(false);
          h.cd = B.HELPER.pickInterval;
          syncStack(h.m.stack, h.carry, 'carry');
        }
        if (h.carry === 0) {
          h.mode = 'get';
          h.oven = null;
        }
      }
    }
    const moving = moveTo(h.pos, target, B.HELPER.speed, dt);
    if (moving) h.m.group.rotation.y = Math.atan2(target.x - h.pos.x, target.z - h.pos.z);
    h.m.group.position.copy(h.pos);
    M.animatePerson(h.m, this.time + idxSeed(h), moving);
  }

  // ---------- Salón ----------
  private updateDiners(dt: number) {
    // llega gente a sentarse si hay silla libre
    const free = this.seats.filter((s) => !s.diner);
    this.dinerT += dt;
    if (free.length && this.dinerT >= B.DINING.spawnEvery) {
      this.dinerT = 0;
      const seat = free[Math.floor(Math.random() * free.length)];
      const m = M.makePerson(randomShirt(), { hair: randomHair(), pants: Math.random() < 0.5 ? 0x2a3a5a : 0x3a3f47 });
      const bar = M.makePatienceBar();
      const bubble = M.makeBubble('🍕');
      bubble.visible = false;
      m.group.add(bar, bubble);
      const pos = SPAWN.clone();
      m.group.position.copy(pos);
      this.dyn.add(m.group);
      const d: Diner = { m, pos, state: 'toSeat', seat, t: 0, patience: B.DINING.patience, bar, bubble, hot: false, claimed: false };
      seat.diner = d;
      this.diners.push(d);
    }
    for (let i = this.diners.length - 1; i >= 0; i--) {
      const d = this.diners[i];
      if (d.state === 'toSeat') {
        const moving = moveTo(d.pos, d.seat.pos, B.CUSTOMER.speed, dt);
        d.m.group.rotation.y = Math.atan2(d.seat.pos.x - d.pos.x, d.seat.pos.z - d.pos.z);
        M.animatePerson(d.m, this.time + i, moving);
        if (!moving) {
          d.state = 'wait';
          M.sitPerson(d.m, true);
          d.m.group.rotation.y = Math.atan2(d.seat.table.x - d.pos.x, d.seat.table.z - d.pos.z);
          d.bubble.visible = true;
        }
      } else if (d.state === 'wait') {
        d.patience -= dt;
        d.bubble.position.y = 2.5 + Math.sin(this.time * 4 + i) * 0.08;
        const frac = d.patience / B.DINING.patience;
        d.bar.visible = frac < B.CUSTOMER.patienceShowBelow;
        if (d.bar.visible) {
          M.setPatience(d.bar, frac);
          d.bar.quaternion.copy(this.camera.quaternion).premultiply(d.m.group.quaternion.clone().invert());
        }
        if (d.patience <= 0) {
          this.dinerLeaves(d);
          this.stats.angry++;
          Sound.angry();
          const sp = this.toScreen(d.pos.clone().add(new THREE.Vector3(0, 2.2, 0)));
          this.hud.float('😡', sp.x, sp.y, 'angry');
        }
      } else if (d.state === 'eat') {
        d.t -= dt;
        d.m.body.rotation.x = Math.sin(this.time * 8 + i) * 0.06;
        if (d.t <= 0) {
          d.m.body.rotation.x = 0;
          const amount = this.price() * B.DINING.priceMult * (d.hot ? B.TIP.mult : 1);
          if (d.hot) this.stats.tips++;
          this.earn(amount, d.pos, d.hot);
          Save.data.sold++;
          this.dinerLeaves(d);
        }
      } else {
        const moving = moveTo(d.pos, EXIT, B.CUSTOMER.speed * 1.2, dt);
        d.m.group.rotation.y = Math.atan2(EXIT.x - d.pos.x, EXIT.z - d.pos.z);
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
    d.state = 'eat';
    d.t = B.DINING.eatTime;
    d.hot = hot;
    d.bubble.visible = false;
    d.bar.visible = false;
    const plate = M.makePizzaBox();
    M.setBoxHot(plate, hot);
    plate.position.set(d.seat.table.x + (d.seat.pos.x - d.seat.table.x) * 0.35, 0.73, d.seat.table.z);
    this.dyn.add(plate);
    d.seat.plate = plate;
    Sound.drop();
  }

  private dinerLeaves(d: Diner) {
    d.state = 'leave';
    d.bubble.visible = false;
    d.bar.visible = false;
    M.sitPerson(d.m, false);
    if (d.seat.plate) this.dyn.remove(d.seat.plate);
    d.seat.plate = null;
    d.seat.diner = null;
  }

  private updateWaiter(w: Waiter, dt: number) {
    w.cd -= dt;
    let target: THREE.Vector3;
    if (w.target && w.target.state !== 'wait') w.target = null;
    if (w.carry === 0) {
      // a buscar pizzas al mostrador (lado de los clientes, a un costado de la fila)
      const idx = this.waiters.indexOf(w);
      target = new THREE.Vector3(this.counter.pos.x + 2.3 + idx * 0.2, 0, this.counter.pos.z + 0.9);
      const waiting = this.diners.filter((d) => d.state === 'wait' && !d.claimed).length;
      if (dist2(w.pos, target) < 0.4 && w.cd <= 0 && this.counter.pile > 0 && waiting > 0) {
        const n = Math.min(B.WAITER.carry, waiting, this.counter.pile);
        this.takeFromCounter(n);
        w.carry = n;
        w.cd = B.WAITER.pickInterval;
        syncStack(w.m.stack, w.carry, 'carry');
      }
    } else {
      if (!w.target) {
        const free = this.diners.filter((d) => d.state === 'wait' && !d.claimed).sort((a, b) => a.patience - b.patience);
        w.target = free[0] ?? null;
        if (w.target) w.target.claimed = true;
      }
      if (!w.target) {
        target = w.pos.clone();
      } else {
        target = w.target.pos.clone().add(new THREE.Vector3(0, 0, 0.9));
        if (dist2(w.pos, target) < 0.4) {
          w.carry--;
          syncStack(w.m.stack, w.carry, 'carry');
          this.serveDiner(w.target, false);
          w.target = null;
        }
      }
    }
    const moving = moveTo(w.pos, target, B.WAITER.speed, dt);
    if (moving) w.m.group.rotation.y = Math.atan2(target.x - w.pos.x, target.z - w.pos.z);
    w.m.group.position.copy(w.pos);
    M.animatePerson(w.m, this.time + idxSeed(w), moving);
  }

  /** Clientes por segundo: un poco más que lo que producen los hornos. */
  spawnRate() {
    return Math.max(B.CUSTOMER.minRate, (B.CUSTOMER.demandFactor * this.ovenCount) / this.bakeTime());
  }

  private updateCustomers(dt: number) {
    const lanes = B.STAGES[this.stage].lanes.length;
    const byLane: Customer[][] = Array.from({ length: lanes }, () => []);
    for (const c of this.customers) if (c.state === 'queue') byLane[Math.min(c.lane, lanes - 1)].push(c);
    this.spawnT += dt;
    if (this.spawnT >= 1 / this.spawnRate()) {
      // a la fila más corta
      let best = 0;
      for (let l = 1; l < lanes; l++) if (byLane[l].length < byLane[best].length) best = l;
      if (byLane[best].length < B.CUSTOMER.queueMax) {
        this.spawnT = 0;
        this.spawnCustomer(undefined, best);
        byLane[best].push(this.customers[this.customers.length - 1]);
      }
    }
    byLane.forEach((queue, lane) =>
      queue.forEach((c, i) => {
        const spot = this.queueSpot(lane, i);
        const moving = moveTo(c.pos, spot, B.CUSTOMER.speed, dt);
        c.m.group.rotation.y = moving ? Math.atan2(spot.x - c.pos.x, spot.z - c.pos.z) : Math.PI;
        M.animatePerson(c.m, this.time + i, moving);
        if (i === 0 && !moving && this.counter.pile > 0) {
          c.wait += dt;
          if (c.wait >= B.CUSTOMER.serveTime) {
            const hot = this.takeFromCounter(1) > 0;
            c.state = 'leave';
            c.bar.visible = false;
            syncStack(c.m.stack, 1, 'carry');
            if (hot) this.stats.tips++;
            this.earn(this.price() * (hot ? B.TIP.mult : 1), c.pos, hot);
            Save.data.sold++;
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
          Sound.angry();
          const sp = this.toScreen(c.pos.clone().add(new THREE.Vector3(0, 2.2, 0)));
          this.hud.float('😡', sp.x, sp.y, 'angry');
        }
      }),
    );
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.state !== 'leave') continue;
      const moving = moveTo(c.pos, EXIT, B.CUSTOMER.speed * 1.2, dt);
      c.m.group.rotation.y = Math.atan2(EXIT.x - c.pos.x, EXIT.z - c.pos.z);
      M.animatePerson(c.m, this.time + i, true);
      if (!moving) {
        this.dyn.remove(c.m.group);
        this.customers.splice(i, 1);
      }
    }
    for (const c of this.customers) c.m.group.position.copy(c.pos);
  }

  private updateScooter(dt: number) {
    const s = this.scooter;
    if (!s) return;
    if (s.state === 'wait') {
      s.group.position.lerp(s.home, 1 - Math.exp(-dt * 4));
      s.group.rotation.y = Math.PI / 2;
      s.t += dt;
      if (s.t > 1 && this.counter.pile > 0) {
        s.load = Math.min(B.SCOOTER.carry, this.counter.pile);
        this.takeFromCounter(s.load);
        s.state = 'out';
        s.t = 0;
        Sound.scooter();
      }
    } else {
      s.t += dt;
      const half = B.SCOOTER.tripTime / 2;
      const away = s.t < half ? s.t / half : 2 - s.t / half;
      s.group.position.set(s.home.x - away * 14, 0, s.home.z + Math.min(1, away * 3) * 9);
      s.group.rotation.y = s.t < half ? -Math.PI / 2 : Math.PI / 2;
      if (s.t >= B.SCOOTER.tripTime) {
        this.earn(Math.round(s.load * this.price() * B.SCOOTER.priceMult), s.home);
        s.state = 'wait';
        s.t = 0;
        s.load = 0;
      }
    }
  }

  private earn(amount: number, at: THREE.Vector3, tip = false) {
    amount = Math.round(amount);
    Save.data.money += amount;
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
      const half = (pad.def.id === 'newCity' ? 2.6 : 2.2) / 2;
      const on = Math.abs(p.pos.x - pad.def.at[0]) < half && Math.abs(p.pos.z - pad.def.at[1]) < half;
      if (on && Save.data.money > 0 && paid < cost) {
        const rate = Math.max(cost / B.FIRST_MINUTE.payTime, 20);
        const pay = Math.min(Save.data.money, rate * dt, cost - paid);
        Save.data.money -= pay;
        this.padPaid[id] = paid + pay;
        Sound.pay();
        if (paid + pay >= cost - 1e-6) {
          this.buy(pad.def);
          return;
        }
      }
      pad.mesh.draw(pad.def.icon, pad.def.title, '$' + fmt(Math.ceil(cost - (this.padPaid[id] ?? 0))), (this.padPaid[id] ?? 0) / cost, Save.data.money + (this.padPaid[id] ?? 0) >= cost);
    }
  }

  private buy(def: B.PadDef) {
    delete this.padPaid[def.id];
    this.buyLog.push({ id: def.id, t: Math.round(this.time) });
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
    Save.data.bought.push(def.id);
    if (def.id === 'helper1') this.tipHintUntil = this.time + B.TIP.hintSeconds;
    if (def.id === 'dining') this.tableHintUntil = this.time + B.DINING.hintSeconds;
    // si aparece un horno donde estás parado, quedás adelante (al lado de su pila), no atrás
    if (B.OVEN_SLOTS.some((o) => o.pad === def.id)) this.player.pos.set(def.at[0], 0, def.at[1] + 1.9);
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
    syncStack(this.player.m.stack, 0, 'carry');
    this.player.pos.set(-1.4, 0, -0.6);
    this.clearOvens();
    this.build(true);
    this.ovens[0].pile = B.OVEN.startPile;
    syncStack(this.ovens[0].pileGroup, this.ovens[0].pile, 'column');
    this.persist();
    this.paused = false;
    this.hud.banner(`WELCOME TO ${B.CITIES[Save.data.city % B.CITIES.length].name.toUpperCase()}!`, true);
  }

  /** Saca hornos, pilas de cajas y el salón (al mudarse o reiniciar). */
  private clearOvens() {
    for (const o of this.ovens) this.dyn.remove(o.pileGroup);
    this.ovens = [];
    // también el salón: clientes sentados y pizzas en las mesas
    for (const d of this.diners) this.dyn.remove(d.m.group);
    for (const seat of this.seats) if (seat.plate) this.dyn.remove(seat.plate);
    this.diners = [];
    this.seats = [];
  }

  private resetAll() {
    Save.reset();
    this.padPaid = {};
    this.counter.pile = 0;
    this.counter.hot = [];
    this.player.carry = 0;
    syncStack(this.player.m.stack, 0, 'carry');
    this.player.pos.set(-1.4, 0, -0.6);
    this.clearOvens();
    for (const h of this.helpers) this.dyn.remove(h.m.group);
    this.helpers = [];
    for (const p of this.pads.values()) this.dyn.remove(p.mesh.mesh);
    this.pads.clear();
    this.time = 0;
    this.build(true);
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
        target = new THREE.Vector3(firstPad.def.at[0], 0, firstPad.def.at[1]);
        text = 'Step on the square to buy!';
      } else if (p.carry > 0) {
        target = this.counter.pos.clone().add(new THREE.Vector3(0, 0.9, -0.2));
        text = 'Serve the customers!';
      } else if (this.counter.pile === 0) {
        const o = [...this.ovens].sort((a, b) => b.pile - a.pile)[0];
        target = o.pilePos.clone();
        text = 'Grab the pizzas!';
      }
    } else if (firstPad && Save.data.money + (this.padPaid[firstPad.def.id] ?? 0) >= this.cost(firstPad.def)) {
      // después: la flecha marca cuando te alcanza para el próximo cuadro
      target = new THREE.Vector3(firstPad.def.at[0], 0, firstPad.def.at[1]);
    }
    // no mostrar la flecha si ya estás ahí
    if (this.time < this.tipHintUntil) text = '🔥 Pizzas YOU serve pay x2 TIPS!';
    if (this.time < this.tableHintUntil) text = '🪑 Bring pizzas to the tables!';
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
      this.hud.setGoal(`Next: ${firstPad.def.title}  $${fmt(Math.min(have, cost))} / $${fmt(cost)}`, have / cost);
    }
    const city = B.CITIES[Save.data.city % B.CITIES.length];
    const mult = B.cityIncomeMult(Save.data.city);
    this.hud.setPlace(`${city.name} · ${B.STAGES[this.stage].name}${mult > 1 ? ` · x${mult.toFixed(1)}` : ''}`);
  }

  /** Las cajas nuevas aparecen con un "pop". */
  private animateStacks(dt: number) {
    const k = 1 - Math.exp(-dt * 14);
    const groups = [this.player.m.stack, this.counter.pileGroup, ...this.ovens.map((o) => o.pileGroup), ...this.helpers.map((h) => h.m.stack), ...this.waiters.map((w) => w.m.stack)];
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
    const zoom = 1 + this.stage * B.CAMERA.stageZoom;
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
    const want = this.player.pos.clone().lerp(new THREE.Vector3(1.5, 0, 2), 0.35);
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
function randomShirt() {
  return SHIRTS[Math.floor(Math.random() * SHIRTS.length)];
}
function randomHair() {
  return HAIRS[Math.floor(Math.random() * HAIRS.length)];
}

/** Deja exactamente n cajas en el grupo, acomodadas según el tipo de pila. */
function syncStack(g: THREE.Group, n: number, kind: 'column' | 'carry' | 'counter') {
  while (g.children.length > n) g.remove(g.children[g.children.length - 1]);
  while (g.children.length < n) {
    const i = g.children.length;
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
function checkerFloor(w: number, d: number, cx: number, cz: number) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fff3d6';
  c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#f2c94c';
  c.fillRect(0, 0, 32, 32);
  c.fillRect(32, 32, 32, 32);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(w / 2, d / 2);
  tex.magFilter = THREE.NearestFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: tex }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(cx, 0.02, cz);
  m.receiveShadow = true;
  return m;
}
