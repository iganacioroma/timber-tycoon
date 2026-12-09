/**
 * Modelos 3D "low-poly" armados con código (cajas, cilindros, conos).
 * No hay archivos de modelos: todo es propio y carga al instante.
 *
 * Unidades: 1 = aprox. 1 metro. El piso es el plano XZ (Y hacia arriba).
 */
import * as THREE from 'three';

// ---------- Paleta propia ----------
export const C = {
  ground: 0x9ccf6a,
  concrete: 0xdcd6c8,
  asphalt: 0x5b5f66,
  bark: 0x8a5a33,
  barkDark: 0x6b4325,
  woodEnd: 0xf3d6a0,
  wood: 0xe8b877,
  plank: 0xf0c987,
  shedWall: 0xc98a4b,
  shedRoof: 0x2f8f83,
  tinWall: 0xb9c2c9,
  tinRoof: 0xd9603b,
  factoryWall: 0xeeeae2,
  factoryRoof: 0x2c6fb7,
  steel: 0x9aa5b1,
  dark: 0x3a3f47,
  belt: 0x4a5058,
  yellow: 0xf2c230,
  red: 0xd9443a,
  blue: 0x2f7dd1,
  green: 0x37b37e,
  skin: 0xf2c9a0,
  glass: 0x9fd3e6,
  white: 0xffffff,
};

const matCache = new Map<number, THREE.MeshLambertMaterial>();
export function mat(color: number) {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshLambertMaterial({ color, flatShading: true });
    matCache.set(color, m);
  }
  return m;
}

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
/** Caja apoyada en el piso (y = base). */
export function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(boxGeo, mat(color));
  m.scale.set(w, h, d);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function cyl(r: number, h: number, color: number, x = 0, y = 0, z = 0, seg = 8) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat(color));
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
function shadowAll<T extends THREE.Object3D>(o: T): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return o;
}

// ---------- Naturaleza ----------
export interface TreeModel {
  group: THREE.Group;
  crown: THREE.Group;
  trunk: THREE.Mesh;
  stump: THREE.Mesh;
}
export function makeTree(scale: number, leaf: number, leafLight: number): TreeModel {
  const group = new THREE.Group();
  const trunk = cyl(0.2 * scale, 1.0 * scale, C.barkDark, 0, 0, 0, 6);
  const stump = cyl(0.26 * scale, 0.3, C.bark, 0, 0, 0, 7);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.24 * scale, 7), mat(C.woodEnd));
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.31;
  stump.add(top);
  stump.visible = false;
  const crown = new THREE.Group();
  const cols = [leaf, leafLight, leaf];
  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry((1.05 - i * 0.24) * scale, 1.15 * scale, 7), mat(cols[i]));
    cone.position.y = (0.55 + i * 0.58) * scale;
    cone.castShadow = true;
    crown.add(cone);
  }
  crown.position.y = 0.9 * scale;
  group.add(trunk, stump, crown);
  group.rotation.y = Math.random() * Math.PI * 2;
  return { group, crown, trunk, stump };
}

export type TreeKind = 'base' | 'pine' | 'oak' | 'snow' | 'sequoia';
/**
 * Árbol de cada zona. Mantiene la misma estructura que makeTree (tronco a 0.5*scale,
 * copa a 0.9*scale) para que la animación de caída funcione igual.
 */
export function makeTreeKind(kind: TreeKind, scale: number, leaf: number, leafLight: number): TreeModel {
  if (kind === 'base') return makeTree(scale, leaf, leafLight);
  const t = makeTree(scale, leaf, leafLight);
  t.crown.clear();
  const add = (m: THREE.Mesh) => {
    m.castShadow = true;
    t.crown.add(m);
  };
  if (kind === 'pine' || kind === 'snow') {
    // pino alto y finito (con nieve en las puntas si es de montaña)
    const dark = kind === 'pine' ? 0x1f6b45 : 0x24604f;
    const light = kind === 'pine' ? 0x2e8a58 : 0x2f7a63;
    for (let i = 0; i < 4; i++) {
      const r = (0.82 - i * 0.16) * scale;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 1.0 * scale, 7), mat(i % 2 ? light : dark));
      cone.position.y = (0.45 + i * 0.55) * scale;
      add(cone);
      if (kind === 'snow') {
        const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, 0.45 * scale, 7), mat(0xf4f8fb));
        cap.position.y = (0.73 + i * 0.55) * scale;
        add(cap);
      }
    }
  } else if (kind === 'oak') {
    // roble: copa redonda y ancha
    const cols = [0x4f9a2e, 0x6cb83a, 0x5aa834];
    const spots = [
      [0, 0.75, 0, 0.95],
      [0.55, 0.55, 0.2, 0.7],
      [-0.5, 0.6, -0.25, 0.72],
      [0.1, 1.3, -0.1, 0.7],
    ];
    spots.forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * scale, 0), mat(cols[i % cols.length]));
      m.position.set(x * scale, y * scale, z * scale);
      add(m);
    });
  } else {
    // secuoya: tronco rojizo grueso, copa alta en capas
    t.trunk.material = mat(0x9a4a2a);
    t.trunk.scale.set(1.5, 1, 1.5);
    const cols = [0x2d5e2a, 0x3d7a34];
    for (let i = 0; i < 5; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry((0.9 - i * 0.13) * scale, 0.9 * scale, 8), mat(cols[i % 2]));
      cone.position.y = (0.5 + i * 0.55) * scale;
      add(cone);
    }
  }
  return t;
}

/** Montaña de fondo (decoración, con pico nevado). */
export function makeMountain(r: number, h: number) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), mat(0x8c96a0));
  body.position.y = h / 2;
  const snow = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, h * 0.38, 6), mat(0xf4f8fb));
  snow.position.y = h - h * 0.19 + 0.01;
  g.add(body, snow);
  return g;
}

const logBodyGeo = new THREE.CylinderGeometry(0.17, 0.17, 1, 8);
const logEndGeo = new THREE.CircleGeometry(0.16, 8);
/** Tronco acostado sobre el eje X. */
export function makeLog(len = 1.4) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(logBodyGeo, mat(C.bark));
  b.scale.y = len;
  b.rotation.z = Math.PI / 2;
  b.castShadow = true;
  g.add(b);
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(logEndGeo, mat(C.woodEnd));
    e.position.x = (sx * len) / 2 + sx * 0.002;
    e.rotation.y = (sx * Math.PI) / 2;
    g.add(e);
  }
  return g;
}
export function makePlank() {
  const g = new THREE.Group();
  g.add(box(1.25, 0.1, 0.42, C.plank));
  return g;
}

// ---------- Personas ----------
export interface WorkerModel {
  group: THREE.Group;
  body: THREE.Group; // se inclina / rebota al caminar
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  toolHolder: THREE.Group; // se rota al golpear
  back: THREE.Group; // pila de troncos en la espalda
  hat: THREE.Group; // sombrero (se cambia con setHat)
  shirt: THREE.Mesh[]; // partes de la remera (se pintan con setShirt)
  hatId: string;
}
export function makeWorker(shirt: number, hat: number): WorkerModel {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const legL = box(0.22, 0.42, 0.24, C.dark, -0.14, 0, 0);
  const legR = box(0.22, 0.42, 0.24, C.dark, 0.14, 0, 0);
  const shirtParts = [box(0.62, 0.6, 0.4, shirt, 0, 0.42, 0), box(0.18, 0.45, 0.18, shirt, -0.4, 0.55, 0), box(0.18, 0.45, 0.18, shirt, 0.4, 0.55, 0)];
  body.add(...shirtParts);
  body.add(box(0.64, 0.08, 0.42, 0x5a3a1b, 0, 0.62, 0));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mat(C.skin));
  head.position.y = 1.27;
  body.add(head);
  const hatG = new THREE.Group();
  body.add(hatG);
  body.add(box(0.07, 0.07, 0.02, 0x222222, -0.09, 1.28, 0.24), box(0.07, 0.07, 0.02, 0x222222, 0.09, 1.28, 0.24));
  const toolHolder = new THREE.Group();
  toolHolder.position.set(0.42, 0.75, 0.15);
  body.add(toolHolder);
  const back = new THREE.Group();
  back.position.set(0, 0.95, -0.35);
  body.add(back);
  group.add(body, legL, legR);
  const m: WorkerModel = { group, body, legL, legR, toolHolder, back, hat: hatG, shirt: shirtParts, hatId: '' };
  setHat(m, 'helmet', hat);
  shadowAll(group);
  return m;
}

/** Cambia el sombrero de un trabajador (helmet, cap, beanie, cowboy, viking, crown). */
export function setHat(m: WorkerModel, id: string, helmetColor = C.yellow) {
  const key = id + helmetColor;
  if (m.hatId === key) return;
  m.hatId = key;
  const g = m.hat;
  g.clear();
  const dome = (color: number, r = 0.27) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(color));
    d.position.y = 1.32;
    return d;
  };
  switch (id) {
    case 'cap':
      g.add(dome(0x2f7dd1, 0.265), box(0.3, 0.04, 0.3, 0x2f7dd1, 0, 1.33, 0.27));
      break;
    case 'beanie': {
      const b = dome(0xd94f8a, 0.28);
      b.scale.y = 1.35;
      g.add(b, box(0.58, 0.1, 0.58, 0xf5f0e0, 0, 1.28, 0));
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0xf5f0e0));
      pom.position.y = 1.72;
      g.add(pom);
      break;
    }
    case 'cowboy':
      g.add(box(0.8, 0.04, 0.8, 0x8a5a2b, 0, 1.34, 0), box(0.4, 0.28, 0.4, 0x8a5a2b, 0, 1.36, 0), box(0.42, 0.06, 0.42, 0x3d2a17, 0, 1.38, 0));
      break;
    case 'viking': {
      g.add(dome(0x9aa5b1, 0.28));
      for (const sx of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.32, 6), mat(0xf5f0e0));
        horn.position.set(sx * 0.3, 1.5, 0);
        horn.rotation.z = -sx * 0.7;
        g.add(horn);
      }
      break;
    }
    case 'crown':
      g.add(box(0.46, 0.18, 0.46, 0xf2c230, 0, 1.4, 0));
      for (const [x, z] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) g.add(box(0.08, 0.14, 0.08, 0xf2c230, x, 1.58, z));
      g.add(box(0.1, 0.1, 0.03, 0xd9443a, 0, 1.45, 0.24));
      break;
    default:
      g.add(dome(helmetColor), box(0.62, 0.04, 0.62, helmetColor, 0, 1.3, 0));
  }
  shadowAll(g);
}
/** Pinta la remera de un trabajador. */
export function setShirt(m: WorkerModel, color: number) {
  for (const p of m.shirt) p.material = mat(color);
}

/** Cuatriciclo (va debajo del jugador). */
export function makeQuad() {
  const g = new THREE.Group();
  g.add(box(0.9, 0.3, 1.5, 0xd9443a, 0, 0.32, 0));
  g.add(box(0.7, 0.14, 0.6, 0x222222, 0, 0.62, -0.15)); // asiento
  g.add(box(0.95, 0.08, 0.5, 0x3a3f47, 0, 0.6, 0.55)); // parrilla
  g.add(box(0.07, 0.4, 0.07, 0x3a3f47, 0, 0.6, 0.45));
  g.add(box(0.7, 0.06, 0.06, 0x3a3f47, 0, 0.98, 0.45)); // manubrio
  g.add(box(0.2, 0.12, 0.05, 0xfff1b0, 0, 0.42, 0.76)); // farol
  const wheels: THREE.Mesh[] = [];
  for (const x of [-0.5, 0.5])
    for (const z of [-0.5, 0.5]) {
      const w = cyl(0.25, 0.22, 0x222222, x, 0, z, 10);
      w.rotation.z = Math.PI / 2;
      w.position.y = 0.25;
      wheels.push(w);
      g.add(w);
    }
  shadowAll(g);
  return { group: g, wheels };
}

/** Herramientas: 0 hacha, 1 hacha doble, 2 motosierra, 3 motosierra pro. */
export function makeTool(tier: number) {
  const g = new THREE.Group();
  if (tier <= 1) {
    g.add(box(0.07, 0.85, 0.07, 0x8a5a2b, 0, -0.1, 0));
    g.add(box(0.05, 0.22, 0.32, C.steel, 0, 0.55, 0.13));
    if (tier === 1) g.add(box(0.05, 0.22, 0.32, C.steel, 0, 0.55, -0.13));
    g.rotation.x = 0.3;
  } else if (tier >= 5) {
    // sierra láser: cuerpo oscuro y hoja de luz
    g.add(box(0.26, 0.26, 0.4, 0x2b2d33, 0, 0, 0));
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.9), new THREE.MeshBasicMaterial({ color: 0x5ff3ff }));
    beam.position.set(0, 0.13, 0.6);
    g.add(beam);
    g.add(box(0.06, 0.12, 0.12, 0x5ff3ff, 0, 0.26, -0.1));
  } else {
    const body = tier === 4 ? 0xf2c230 : tier === 3 ? C.yellow : 0xf07a1a;
    g.add(box(0.26, 0.26, 0.4, body, 0, 0, 0));
    g.add(box(0.05, 0.1, 0.8, tier === 4 ? 0xffd24d : tier === 3 ? 0xfff1b0 : C.steel, 0, 0.08, 0.55));
    g.add(box(0.06, 0.12, 0.12, 0x222222, 0, 0.26, -0.1));
    if (tier === 4) g.add(box(0.28, 0.05, 0.42, 0xffffff, 0, 0.27, 0));
  }
  return shadowAll(g);
}

// ---------- Máquinas y edificios ----------
/** Cinta transportadora de largo 1 a lo largo de X (se escala). */
export function makeBelt() {
  const g = new THREE.Group();
  const top = box(1, 0.08, 0.9, C.belt, 0, 0.45, 0);
  const r1 = box(1, 0.16, 0.08, C.yellow, 0, 0.42, -0.5);
  const r2 = box(1, 0.16, 0.08, C.yellow, 0, 0.42, 0.5);
  g.add(top, r1, r2);
  return g;
}
export function makePost() {
  const g = new THREE.Group();
  g.add(box(0.08, 0.45, 0.08, C.steel, 0, 0, -0.42), box(0.08, 0.45, 0.08, C.steel, 0, 0, 0.42));
  return g;
}

export function makeBlade(laser = false) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14),
    laser ? new THREE.MeshBasicMaterial({ color: 0x5ff3ff }) : mat(C.steel),
  );
  m.rotation.x = Math.PI / 2;
  m.castShadow = true;
  const g = new THREE.Group();
  g.add(m);
  const hub = cyl(0.1, 0.08, C.dark, 0, -0.04, 0);
  hub.rotation.x = Math.PI / 2;
  hub.position.set(0, 0, 0.04);
  g.add(hub);
  return g;
}

/**
 * Aserradero según cantidad de bocas (1..4):
 * 1 cobertizo de madera · 2 galpón de chapa · 3 nave industrial · 4 fábrica.
 * Devuelve el grupo y las posiciones (locales) de las bocas.
 */
export function makeMill(tier: number) {
  const g = new THREE.Group();
  const mouths: THREE.Vector3[] = [];
  if (tier <= 1) {
    g.add(box(3.2, 1.7, 2.6, C.shedWall));
    for (let i = 0; i < 7; i++) g.add(box(0.05, 1.7, 2.62, 0x9e6a35, -1.5 + i * 0.5, 0, 0));
    const roof = box(3.7, 0.14, 3.1, C.shedRoof, 0, 1.68, 0);
    roof.rotation.z = 0.1;
    g.add(roof);
    g.add(box(1.0, 1.15, 0.05, 0x3d2a17, 0.7, 0, 1.31));
    mouths.push(new THREE.Vector3(-0.6, 0.9, 1.36));
  } else if (tier === 2) {
    g.add(box(4.6, 2.2, 3.2, C.tinWall));
    for (let i = 0; i < 12; i++) g.add(box(0.04, 2.2, 3.22, 0xa3acb4, -2.2 + i * 0.4, 0, 0));
    const r1 = box(2.5, 0.14, 3.6, C.tinRoof, -1.1, 2.3, 0);
    r1.rotation.z = 0.28;
    const r2 = box(2.5, 0.14, 3.6, C.tinRoof, 1.1, 2.3, 0);
    r2.rotation.z = -0.28;
    g.add(r1, r2);
    g.add(box(1.4, 1.5, 0.05, C.dark, 1.3, 0, 1.61));
    mouths.push(new THREE.Vector3(-1.4, 1.0, 1.66), new THREE.Vector3(-0.2, 1.0, 1.66));
  } else {
    const big = tier >= 4;
    const laser = tier >= 5;
    const w = laser ? 8.6 : big ? 8 : 6.5;
    const h = laser ? 3.6 : big ? 3.2 : 2.6;
    g.add(box(w, h, 4.6, C.factoryWall));
    g.add(box(w + 0.1, 0.4, 4.7, C.factoryRoof, 0, h, 0));
    for (let i = 0; i < (big ? 4 : 3); i++) {
      const r = box(1.6, 0.5, 4.7, C.factoryRoof, -w / 2 + 1.2 + i * 2.1, h + 0.4, 0);
      r.rotation.z = 0.25;
      g.add(r);
    }
    for (let i = 0; i < (big ? 5 : 4); i++) g.add(box(0.8, 0.5, 0.05, C.glass, -w / 2 + 0.9 + i * 1.6, h - 0.9, 2.31));
    g.add(cyl(0.3, 2.4, C.steel, w / 2 - 0.6, h, -1.6));
    if (big) {
      g.add(cyl(0.3, 2.8, C.steel, w / 2 - 1.5, h, -1.6));
      g.add(box(2.4, 0.6, 0.1, laser ? 0x2b2d33 : C.red, 0, h - 0.2, 2.36)); // cartel
    }
    if (laser) {
      // franja de luz celeste: planta con sierras láser
      const glow = new THREE.MeshBasicMaterial({ color: 0x5ff3ff });
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.12, 4.72), glow);
      strip.position.y = 0.55;
      g.add(strip);
      const sign = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.25, 0.04), glow);
      sign.position.set(0, h + 0.05, 2.42);
      g.add(sign);
      g.add(cyl(0.3, 3.2, C.steel, w / 2 - 2.4, h, -1.6));
    }
    const n = tier;
    const gap = laser ? 1.45 : 1.5;
    for (let i = 0; i < n; i++) mouths.push(new THREE.Vector3(-w / 2 + 1.0 + i * gap, 1.0, 2.36));
  }
  return { group: shadowAll(g) as THREE.Group, mouths };
}

/** Acopio: piso + cerco, más grande según el nivel (1..4). */
export function makeYard(tier: number) {
  const g = new THREE.Group();
  const tt = Math.min(4, tier); // el 5 no crece más (tocaría los camiones): suma una grúa puente
  const w = 3 + tt * 0.9;
  const d = 2.6 + tt * 0.6;
  const floor = box(w, 0.06, d, tier >= 3 ? 0xbfb8a8 : 0xc9a874, 0, 0, 0);
  floor.castShadow = false;
  g.add(floor);
  const post = tier >= 3 ? C.steel : 0x8a5a2b;
  for (let x = -w / 2; x <= w / 2 + 0.01; x += 0.6) g.add(box(0.08, 0.55, 0.08, post, x, 0, -d / 2));
  for (let z = -d / 2; z <= d / 2 + 0.01; z += 0.6) g.add(box(0.08, 0.55, 0.08, post, -w / 2, 0, z), box(0.08, 0.55, 0.08, post, w / 2, 0, z));
  g.add(box(w, 0.06, 0.05, post, 0, 0.42, -d / 2));
  if (tier >= 2) {
    // techo de acopio
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.12, 2.0, 0.12, C.steel, (sx * w) / 2.2, 0, (sz * d) / 2.2));
    // techo de vigas (deja ver las pilas de tablones)
    const roofColor = tier >= 4 ? C.factoryRoof : C.shedRoof;
    g.add(box(w + 0.3, 0.12, 0.14, roofColor, 0, 2.0, -d / 2.2), box(w + 0.3, 0.12, 0.14, roofColor, 0, 2.0, d / 2.2));
    for (let x = -w / 2; x <= w / 2 + 0.01; x += 1.1) g.add(box(0.1, 0.1, d + 0.3, roofColor, x, 2.1, 0));
  }
  if (tier >= 5) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.22, 3.2, 0.22, C.yellow, (sx * (w + 0.4)) / 2, 0, (sz * (d + 0.4)) / 2));
    for (const sz of [-1, 1]) g.add(box(w + 0.7, 0.3, 0.3, C.yellow, 0, 3.2, (sz * (d + 0.4)) / 2));
    g.add(box(0.5, 0.35, d + 0.7, 0xd99b00, w * 0.15, 3.5, 0));
    g.add(box(0.05, 1.0, 0.05, C.dark, w * 0.15, 2.5, 0), box(0.5, 0.15, 0.5, C.dark, w * 0.15, 2.35, 0));
  }
  return { group: shadowAll(g) as THREE.Group, w, d };
}

/** Camión: 0 camioneta roja, 1 camión verde, 2 semirremolque azul, 3 doble acoplado naranja. */
export function makeTruck(model: number, cab?: number) {
  const g = new THREE.Group();
  const L = [2.0, 3.2, 4.6, 6.2][model];
  const cabColor = cab ?? [C.red, C.green, C.blue, 0xf07a1a][model];
  const wheelXs =
    model === 3
      ? [-L / 2 + 0.4, -L / 2 + 1.1, -0.35, 0.35, L / 2 - 0.2, L / 2 + 0.95]
      : model === 2
        ? [-L / 2 + 0.4, -L / 2 + 1.1, L / 2 - 0.2, L / 2 + 0.95]
        : [-L / 2 + 0.4, L / 2 - 0.2, L / 2 + 0.95];
  for (const wx of wheelXs)
    for (const wz of [-0.6, 0.6]) {
      const w = cyl(0.3, 0.22, 0x222222, wx, 0, wz, 10);
      w.rotation.x = Math.PI / 2;
      w.position.y = 0.3;
      g.add(w);
    }
  g.add(box(L, 0.24, 1.35, C.dark, 0, 0.38, 0));
  g.add(box(1.15, 1.05, 1.35, cabColor, L / 2 + 0.62, 0.38, 0));
  g.add(box(0.05, 0.45, 1.05, C.glass, L / 2 + 1.2, 0.8, 0));
  g.add(box(1.17, 0.12, 1.37, 0xffffff, L / 2 + 0.62, 1.32, 0));
  if (model === 3) g.add(box(0.15, 0.5, 1.37, C.dark, 0, 0.38, 0)); // enganche entre acoplados
  const cargo = new THREE.Group();
  cargo.position.y = 0.62;
  g.add(cargo);
  return { group: shadowAll(g) as THREE.Group, cargo, length: L };
}

/** Taladora: máquina amarilla con brazo (pro = cosechadora verde, más grande). */
export function makeHarvester(pro = false) {
  const g = new THREE.Group();
  const body = pro ? 0x37b37e : C.yellow;
  g.add(box(1.8, 0.4, 1.3, C.dark, 0, 0, 0));
  g.add(box(1.5, 0.9, 1.1, body, 0, 0.4, 0));
  if (pro) {
    g.add(box(0.5, 0.5, 1.2, 0x2b8a5f, -0.85, 0.4, 0)); // motor
    g.add(cyl(0.08, 0.7, C.dark, -0.95, 1.2, 0.35));
  }
  g.add(box(0.7, 0.55, 0.9, C.glass, -0.3, 1.3, 0));
  g.add(box(0.72, 0.08, 0.92, C.yellow, -0.3, 1.85, 0));
  const arm = box(1.6, 0.2, 0.2, 0xd99b00, 1.1, 1.1, 0);
  arm.rotation.z = -0.4;
  g.add(arm);
  g.add(box(0.4, 0.4, 0.5, C.steel, 1.9, 0.5, 0));
  if (pro) {
    // más grande (adentro de otro grupo, así la animación de "aparecer" no le pisa la escala)
    g.scale.setScalar(1.25);
    const outer = new THREE.Group();
    outer.add(g);
    return shadowAll(outer) as THREE.Group;
  }
  return shadowAll(g) as THREE.Group;
}

// ---------- Decoración por etapa ----------
export function makeOffice() {
  const g = new THREE.Group();
  g.add(box(2.6, 1.6, 2.0, 0xf5efe4));
  g.add(box(2.8, 0.15, 2.2, C.red, 0, 1.6, 0));
  g.add(box(0.7, 1.0, 0.05, 0x3d2a17, 0, 0, 1.01));
  g.add(box(0.6, 0.5, 0.05, C.glass, -0.85, 0.7, 1.01), box(0.6, 0.5, 0.05, C.glass, 0.85, 0.7, 1.01));
  g.add(cyl(0.04, 2.6, C.steel, 1.6, 0, 0.9));
  g.add(box(0.7, 0.45, 0.03, 0x37b37e, 1.95, 2.1, 0.9)); // bandera
  return shadowAll(g) as THREE.Group;
}
export function makeCrane() {
  const g = new THREE.Group();
  g.add(box(0.5, 6, 0.5, C.yellow));
  g.add(box(6, 0.4, 0.4, C.yellow, 1.5, 6, 0));
  g.add(box(0.9, 0.8, 0.9, C.dark, -1.2, 5.6, 0));
  g.add(box(0.05, 2.5, 0.05, C.dark, 3.8, 3.6, 0));
  g.add(box(1.2, 0.5, 0.5, C.red, 3.8, 3.2, 0));
  return shadowAll(g) as THREE.Group;
}
export function makeContainer(color: number) {
  const g = new THREE.Group();
  g.add(box(2.6, 1.1, 1.1, color));
  for (let i = 0; i < 8; i++) g.add(box(0.04, 1.1, 1.12, 0x000000 + (color & 0xdddddd), -1.2 + i * 0.34, 0, 0));
  return shadowAll(g) as THREE.Group;
}

// ---------- Interfaz en el mundo ----------
/** Flecha guía que flota y apunta (por defecto hacia +X). */
export function makeArrow() {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: 0xffe14d, emissive: 0x6b5500, flatShading: true });
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.7, 4), m);
  head.rotation.z = -Math.PI / 2;
  head.position.x = 0.6;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.2), m);
  shaft.position.x = 0.05;
  g.add(head, shaft);
  return g;
}

/** Dibuja un rectángulo con puntas redondeadas (sirve en celulares viejos sin ctx.roundRect, ej. iOS 15). */
function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Cuadro de compra en el piso: plano con textura dibujada en canvas. */
export class PadMesh {
  readonly mesh: THREE.Mesh;
  private canvas = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  private tex: THREE.CanvasTexture;
  private key = '';

  constructor(size = 2.2) {
    this.canvas.width = this.canvas.height = 256;
    this.ctx = this.canvas.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.tex.anisotropy = 4;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true }));
    this.mesh.rotation.x = -Math.PI / 2;
    this.mesh.position.y = 0.05;
  }

  draw(icon: string, title: string, sub: string, cost: string, border: string, fill: number, warn: boolean) {
    const key = [icon, title, sub, cost, border, fill.toFixed(2), warn].join('|');
    if (key === this.key) return;
    this.key = key;
    const c = this.ctx;
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = 'rgba(40,28,14,0.88)';
    c.beginPath();
    roundRect(c, 8, 8, 240, 240, 36);
    c.fill();
    if (fill > 0) {
      c.save();
      c.beginPath();
      roundRect(c, 8, 8, 240, 240, 36);
      c.clip();
      c.fillStyle = 'rgba(91,227,91,0.45)';
      c.fillRect(8, 248 - 240 * fill, 240, 240 * fill);
      c.restore();
    }
    c.strokeStyle = border;
    c.lineWidth = 10;
    c.setLineDash([22, 12]);
    c.beginPath();
    roundRect(c, 14, 14, 228, 228, 32);
    c.stroke();
    c.setLineDash([]);
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.font = '64px sans-serif';
    c.fillText(icon, 128, 86);
    c.font = 'bold 28px system-ui, sans-serif';
    c.fillText(title, 128, 130, 224);
    c.fillStyle = '#e8e0d0';
    c.font = 'bold 24px system-ui, sans-serif';
    c.fillText(sub, 128, 160, 224);
    c.fillStyle = cost === 'MAX' ? '#cfcfcf' : '#ffe14d';
    c.font = 'bold 40px system-ui, sans-serif';
    c.fillText(cost, 128, 212, 224);
    if (warn) {
      c.fillStyle = '#ff5a4a';
      c.beginPath();
      roundRect(c, 48, 0, 160, 34, 12);
      c.fill();
      c.fillStyle = '#fff';
      c.font = 'bold 22px system-ui, sans-serif';
      c.fillText('⚠ Mejorame', 128, 25);
    }
    this.tex.needsUpdate = true;
  }
}

// ---------- Cadena de producción ----------
/** Mueblería: taller que crece (galpón → fábrica de muebles). Entrada atrás (-Z), salida adelante (+Z). */
export function makeFurnitureShop(tier: number) {
  const g = new THREE.Group();
  const w = 3.4 + tier * 0.6;
  const h = 1.6 + tier * 0.35;
  const wall = [0, 0xd9a066, 0xe8d6b8, 0xf1ece2, 0xfaf6ee][tier];
  const roof = [0, 0x8c3b2e, 0x6b4a8c, 0x2c6fb7, 0x1f3d5c][tier];
  g.add(box(w, h, 3, wall));
  const r1 = box(w + 0.3, 0.14, 1.75, roof, 0, h + 0.35, -0.78);
  r1.rotation.x = 0.42;
  const r2 = box(w + 0.3, 0.14, 1.75, roof, 0, h + 0.35, 0.78);
  r2.rotation.x = -0.42;
  g.add(r1, r2);
  g.add(box(1.2, 1.1, 0.05, 0x3d2a17, 0, 0, 1.51)); // puerta de salida
  g.add(box(1.2, 1.1, 0.05, 0x3d2a17, 0, 0, -1.51)); // puerta de entrada
  // cartel con una silla
  const sign = new THREE.Group();
  sign.add(box(0.5, 0.06, 0.5, 0xb07a45, 0, 0.5, 0), box(0.06, 0.5, 0.5, 0xb07a45, -0.22, 0.56, 0));
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) sign.add(box(0.06, 0.5, 0.06, 0x7a5232, x, 0, z));
  sign.position.set(w / 2 - 0.6, h + 0.6, 0.9);
  g.add(sign);
  if (tier >= 2) g.add(cyl(0.22, 1.8, C.steel, -w / 2 + 0.5, h, -0.6));
  if (tier >= 3) {
    g.add(box(1.6, 1.2, 2.4, wall, w / 2 + 0.8, 0, 0));
    g.add(box(1.7, 0.12, 2.5, roof, w / 2 + 0.8, 1.2, 0));
  }
  if (tier >= 4) {
    g.add(cyl(0.22, 2.4, C.steel, -w / 2 + 1.2, h, -0.6));
    g.add(box(2.2, 0.5, 0.06, 0xf2c230, 0, h - 0.7, 1.53)); // cartel grande
  }
  return shadowAll(g) as THREE.Group;
}
/** Papelera: galpón alto con chimenea y rollos de papel. */
export function makePaperMill(tier: number) {
  const g = new THREE.Group();
  const w = 3.2 + tier * 0.5;
  const h = 2.0 + tier * 0.4;
  g.add(box(w, h, 3, 0xe9e4da));
  g.add(box(w + 0.2, 0.3, 3.2, 0x37b37e, 0, h, 0));
  g.add(cyl(0.3, 2.2 + tier * 0.5, 0xb9c2c9, w / 2 - 0.6, h, -0.8));
  g.add(box(1.0, 1.1, 0.05, C.dark, 0, 0, 1.51));
  for (let i = 0; i < tier + 1; i++) {
    const roll = cyl(0.3, 0.7, 0xfafafa, -w / 2 - 0.5, 0, -1 + i * 0.7, 12);
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.3;
    g.add(roll);
  }
  if (tier >= 2) g.add(cyl(0.9, 1.4, 0xcfd6dc, -w / 2 + 0.9, h, 0.4, 12)); // tanque
  return shadowAll(g) as THREE.Group;
}
/** Muelle de madera sobre el agua. */
export function makeDock(tier: number) {
  const g = new THREE.Group();
  const L = 5 + tier;
  g.add(box(L, 0.2, 4.2, 0xa0703f, L / 2, 0.15, 0));
  for (let x = 0.3; x < L; x += 1.2) for (const z of [-1.9, 1.9]) g.add(cyl(0.12, 0.6, 0x6b4325, x, -0.2, z, 6));
  if (tier >= 2) {
    // grúa del puerto
    g.add(box(0.4, 4, 0.4, C.yellow, L - 0.8, 0.35, -1.6));
    g.add(box(3.2, 0.3, 0.3, C.yellow, L + 0.4, 4.2, -1.6));
  }
  return shadowAll(g) as THREE.Group;
}
/** Barco de carga (de lanchón a buque portacontenedores). Proa hacia +X. */
export function makeShip(tier: number) {
  const g = new THREE.Group();
  const L = [5, 6.5, 8.5, 10.5][tier - 1] ?? 5;
  const hull = [0xd9443a, 0x2f7dd1, 0x2b3a55, 0x1d6b4f][tier - 1] ?? 0xd9443a;
  g.add(box(L, 0.9, 2.4, hull, 0, -0.3, 0));
  const bow = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.4, 4), mat(hull));
  bow.rotation.z = -Math.PI / 2;
  bow.rotation.x = Math.PI / 4;
  bow.scale.set(1, 1, 0.55);
  bow.position.set(L / 2 + 0.6, 0.15, 0);
  g.add(bow);
  g.add(box(L, 0.1, 2.4, 0xf5f0e0, 0, 0.6, 0));
  g.add(box(1.2, 1.3, 1.8, 0xffffff, -L / 2 + 0.8, 0.6, 0));
  g.add(box(1.3, 0.12, 1.9, hull, -L / 2 + 0.8, 1.9, 0));
  g.add(cyl(0.18, 0.8, C.dark, -L / 2 + 0.6, 1.9, 0));
  const cargo = new THREE.Group();
  cargo.position.set(-L / 2 + 1.8, 0.7, 0);
  g.add(cargo);
  return { group: shadowAll(g) as THREE.Group, cargo, length: L };
}
/** Mueble empaquetado (caja de madera con una silla arriba). */
export function makeFurnitureItem() {
  const g = new THREE.Group();
  g.add(box(0.5, 0.36, 0.5, 0xb07a45));
  g.add(box(0.52, 0.04, 0.52, 0x7a5232, 0, 0.36, 0));
  return shadowAll(g) as THREE.Group;
}
/** Rollo de papel. */
export function makePaperRoll() {
  const g = new THREE.Group();
  const r = cyl(0.2, 0.5, 0xfafafa, 0, 0, 0, 12);
  r.rotation.z = Math.PI / 2;
  r.position.y = 0.2;
  g.add(r);
  return shadowAll(g) as THREE.Group;
}
