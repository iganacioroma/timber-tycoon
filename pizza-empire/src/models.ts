import * as B from './balance';
/**
 * Modelos 3D low-poly hechos con código (cajas, cilindros, esferas). Arte propio, carga instantánea.
 * Unidades: 1 = aprox. 1 metro. Piso = plano XZ.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as K from './kaykit';
import * as KM from './kenmini';

/** Modelo de KayKit con escala fija y giro (null si no cargó). */
function kay(name: string, scale: number, rotY = 0) {
  const g = K.get(name, 0, { scale });
  if (!g) return null;
  g.rotation.y = rotY;
  const w = new THREE.Group();
  w.add(g);
  w.userData.static = true;
  return w;
}

export const C = {
  dark: 0x3a3f47,
  skin: 0xf2c9a0,
  white: 0xffffff,
  red: 0xd9443a,
  redDark: 0xa8302a,
  cream: 0xf6e7c8,
  cardboard: 0xd9b97c,
  brick: 0xb5533c,
  brickDark: 0x8a3b2a,
  fire: 0xff9a2e,
  wood: 0xb07a45,
  woodLight: 0xd9a066,
  steel: 0xb9c2c9,
  yellow: 0xf2c230,
  green: 0x37b37e,
  tileA: 0xfff3d6,
  tileB: 0xf2c94c,
  wall: 0xfbe3c4,
  roof: 0xc8362e,
  glass: 0x9fd3e6,
};

/** Sombreado "cartoon" de 3 tonos (más lindo y barato que el realista). */
let toonRamp: THREE.DataTexture | null = null;
export function ramp() {
  if (!toonRamp) {
    const d = new Uint8Array([150, 150, 150, 255, 210, 210, 210, 255, 255, 255, 255, 255]);
    toonRamp = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
    toonRamp.minFilter = toonRamp.magFilter = THREE.NearestFilter;
    toonRamp.needsUpdate = true;
  }
  return toonRamp;
}
const matCache = new Map<number, THREE.MeshToonMaterial>();
export function mat(color: number) {
  let m = matCache.get(color);
  if (!m) {
    m = new THREE.MeshToonMaterial({ color, gradientMap: ramp() });
    m.userData.shared = true; // se puede fusionar con otros del mismo color
    matCache.set(color, m);
  }
  return m;
}

let outlineMat: THREE.MeshBasicMaterial | null = null;
let smokeTex: THREE.CanvasTexture | null = null;
/** Material de una bocanada de humo (cada una con su opacidad). */
export function smokeMaterial() {
  if (!smokeTex) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    const c = cv.getContext('2d')!;
    const g = c.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    smokeTex = new THREE.CanvasTexture(cv);
  }
  return new THREE.SpriteMaterial({ map: smokeTex, color: 0xe8e4de, transparent: true, depthWrite: false, opacity: 0.5 });
}
/** Configura el borde de dibujo (color y grosor en metros). */
export const OUTLINE = { color: 0x3b2a20, width: 0.022 };
/** Copia "inflada" de la malla, de atrás, que se ve como un borde oscuro (estilo dibujo). */
export function outlineOf(mesh: THREE.Mesh) {
  if (!outlineMat) {
    outlineMat = new THREE.MeshBasicMaterial({ color: OUTLINE.color, side: THREE.BackSide });
    const w = OUTLINE.width;
    outlineMat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\ntransformed += normalize(normal) * ${w.toFixed(4)};`);
    };
  }
  const o = new THREE.Mesh(mesh.geometry, outlineMat);
  o.position.copy(mesh.position);
  o.quaternion.copy(mesh.quaternion);
  o.scale.copy(mesh.scale);
  o.castShadow = o.receiveShadow = false;
  o.userData.outline = true;
  return o;
}

const boxGeo = new THREE.BoxGeometry(1, 1, 1);
/** Geometrías de caja con bordes redondeados (se guardan por medida). */
const roundCache = new Map<string, THREE.BufferGeometry>();
function roundedGeo(w: number, h: number, d: number) {
  const key = `${w.toFixed(2)}|${h.toFixed(2)}|${d.toFixed(2)}`;
  let g = roundCache.get(key);
  if (!g) {
    const r = Math.min(0.06, Math.min(w, h, d) * 0.3);
    g = new RoundedBoxGeometry(w, h, d, 2, r);
    roundCache.set(key, g);
  }
  return g;
}
/** Caja apoyada en el piso (y = base). Las que no son finitas tienen bordes redondeados. */
export function box(w: number, h: number, d: number, color: number, x = 0, y = 0, z = 0) {
  const round = Math.min(w, h, d) >= 0.08 && Math.max(w, h, d) < 30;
  const m = new THREE.Mesh(round ? roundedGeo(w, h, d) : boxGeo, mat(color));
  if (!round) m.scale.set(w, h, d);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}
export function cyl(r: number, h: number, color: number, x = 0, y = 0, z = 0, seg = 10) {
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

/** Cartel con texto dibujado en canvas (para letreros de los locales). */
export function makeSign(text: string, w: number, h: number, bg = '#c8362e', fg = '#fff') {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = Math.round((512 * h) / w);
  const c = cv.getContext('2d')!;
  c.fillStyle = bg;
  c.fillRect(0, 0, cv.width, cv.height);
  c.strokeStyle = '#ffe14d';
  c.lineWidth = 10;
  c.strokeRect(5, 5, cv.width - 10, cv.height - 10);
  c.fillStyle = fg;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = `900 ${Math.round(cv.height * 0.55)}px system-ui, sans-serif`;
  c.fillText(text, cv.width / 2, cv.height / 2 + 4, cv.width - 30);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  return m;
}

// ---------- Pizza ----------
/** Caja de pizza (la que se apila y se lleva). Alto 0.14. */
export function makePizzaBox() {
  const g = new THREE.Group();
  g.add(box(0.62, 0.13, 0.62, C.cream));
  g.add(box(0.26, 0.012, 0.26, C.red, 0, 0.13, 0));
  return g;
}
/** Marca una caja como "calentita" (la dejaste vos: paga propina). */
export function setBoxHot(b: THREE.Object3D, hot: boolean) {
  const lid = b.children[1] as THREE.Mesh;
  lid.material = mat(hot ? 0xffb703 : C.red);
  lid.scale.set(hot ? 0.5 : 0.26, 0.012, hot ? 0.5 : 0.26);
}

/** Barrita de paciencia arriba de la cabeza (se orienta hacia la cámara). */
export function makePatienceBar() {
  const g = new THREE.Group();
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.16), new THREE.MeshBasicMaterial({ color: 0x222222 }));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.1), new THREE.MeshBasicMaterial({ color: 0x5be35b }));
  fill.position.z = 0.01;
  fill.name = 'fill';
  g.add(bg, fill);
  g.position.y = 2.15;
  g.visible = false;
  return g;
}
export function setPatience(bar: THREE.Group, frac: number) {
  const fill = bar.getObjectByName('fill') as THREE.Mesh;
  const f = Math.max(0.001, frac);
  fill.scale.x = f;
  fill.position.x = -0.42 * (1 - f);
  (fill.material as THREE.MeshBasicMaterial).color.setHex(f > 0.5 ? 0x5be35b : f > 0.25 ? 0xffc93c : 0xff4a3a);
}
export const PIZZA_BOX_H = 0.14;

// ---------- Personas ----------
export interface PersonModel {
  group: THREE.Group;
  body: THREE.Group;
  legL: THREE.Mesh;
  legR: THREE.Mesh;
  /** Pila de cajas en las manos/espalda. */
  stack: THREE.Group;
  /** Personaje Kenney animado (si cargó). */
  rig?: KM.Rig;
  anim?: string;
  lastT?: number;
  seated?: boolean;
}
/** Altura del cuerpo sentado (sobre la silla). */
const B_SIT_Y = 0.12;
/** Persona low-poly. chef = gorro blanco de cocinero. */
/** Uniforme actual de los empleados (lo cambia el juego al mudarse de ciudad). */
export const UNIFORM: { apron: number; hat: B.HatKind; hatColor: number } = { ...B.UNIFORMS[0] };
let staffSeq = 0;
/** Gorro según el tipo (en el espacio del hueso de la cabeza). */
function makeHat(kind: B.HatKind | 'chef', color: number) {
  const hat = new THREE.Group();
  if (kind === 'chef') hat.add(cyl(0.2, 0.22, C.white, 0, 0, 0, 10), cyl(0.25, 0.14, C.white, 0, 0.2, 0, 10));
  else if (kind === 'cap') {
    hat.add(cyl(0.24, 0.1, color, 0, 0, 0, 12));
    hat.add(box(0.3, 0.03, 0.22, color, 0, 0, 0.24));
  } else if (kind === 'paper') {
    hat.add(box(0.46, 0.16, 0.3, color, 0, 0, 0));
    hat.add(box(0.47, 0.04, 0.31, 0xc0392b, 0, 0.04, 0));
  } else if (kind === 'band') hat.add(cyl(0.255, 0.07, color, 0, -0.04, 0, 12));
  else if (kind === 'beret') {
    const b = cyl(0.27, 0.07, color, 0.04, 0.02, 0, 12);
    b.rotation.z = 0.2;
    hat.add(b);
  } else if (kind === 'visor') {
    hat.add(cyl(0.255, 0.05, color, 0, -0.02, 0, 12));
    hat.add(box(0.3, 0.02, 0.2, color, 0, -0.02, 0.25));
  }
  return hat;
}
export function makePerson(shirt: number, opts: { chef?: boolean; hair?: number; pants?: number; who?: string; staff?: boolean; apron?: number; hat?: B.HatKind | 'chef'; hatColor?: number } = {}): PersonModel {
  if (opts.staff && !opts.who) opts.who = B.STAFF_WHO[staffSeq++ % B.STAFF_WHO.length];
  const id = opts.who ?? (opts.chef ? 'employee' : KM.CUSTOMERS[(shirt ^ (opts.hair ?? 0)) % KM.CUSTOMERS.length]);
  const rig = KM.ready() ? KM.make(id, PERSON_H) : null;
  if (rig) {
    const group = new THREE.Group();
    const body = new THREE.Group();
    body.add(rig.root);
    // gorro de cocinero sobre la cabeza
    const hatKind = opts.hat ?? (opts.chef ? 'chef' : opts.staff ? UNIFORM.hat : null);
    if (hatKind && rig.head) {
      const hat = makeHat(hatKind, opts.hatColor ?? UNIFORM.hatColor);
      hat.scale.setScalar(0.67 / PERSON_H);
      hat.position.y = 0.36;
      rig.head.add(hat);
    }
    // delantal del uniforme
    const apron = opts.apron ?? (opts.chef ? C.white : opts.staff ? UNIFORM.apron : null);
    if (apron !== null && apron !== undefined) {
      const a = box(0.42, 0.42, 0.03, apron, 0, 0.18, 0.25);
      a.castShadow = false;
      body.add(a);
    }
    const legL = new THREE.Mesh();
    const legR = new THREE.Mesh();
    const stack = new THREE.Group();
    stack.position.set(0, 0.62, 0.38);
    body.add(stack);
    group.add(body);
    return { group, body, legL, legR, stack, rig, anim: 'idle' };
  }
  const group = new THREE.Group();
  const body = new THREE.Group();
  const pants = opts.pants ?? C.dark;
  const legL = box(0.22, 0.42, 0.24, pants, -0.14, 0, 0);
  const legR = box(0.22, 0.42, 0.24, pants, 0.14, 0, 0);
  body.add(box(0.62, 0.6, 0.4, shirt, 0, 0.42, 0));
  body.add(box(0.18, 0.42, 0.18, shirt, -0.4, 0.58, 0.05), box(0.18, 0.42, 0.18, shirt, 0.4, 0.58, 0.05));
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), mat(C.skin));
  head.position.y = 1.27;
  body.add(head);
  body.add(box(0.07, 0.07, 0.02, 0x222222, -0.09, 1.28, 0.24), box(0.07, 0.07, 0.02, 0x222222, 0.09, 1.28, 0.24));
  if (opts.chef) {
    body.add(cyl(0.2, 0.34, C.white, 0, 1.42, 0), cyl(0.26, 0.14, C.white, 0, 1.68, 0));
    body.add(box(0.5, 0.5, 0.02, C.white, 0, 0.5, 0.21)); // delantal
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.265, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(opts.hair ?? 0x4a2e1a));
    hair.position.y = 1.3;
    body.add(hair);
  }
  mergeColored(body);
  const stack = new THREE.Group();
  stack.position.set(0, 0.85, 0.42);
  body.add(stack);
  group.add(body, legL, legR);
  shadowAll(group);
  return { group, body, legL, legR, stack };
}

/** Anima caminata simple. t = tiempo, moving = si se mueve. */
/** Alto de las personas Kenney (metros). */
export const PERSON_H = 1.45;
export function animatePerson(p: PersonModel, t: number, moving: boolean) {
  if (p.rig) {
    const dt = p.lastT === undefined ? 0 : Math.min(0.1, Math.max(0, t - p.lastT));
    p.lastT = t;
    const want = p.seated ? 'sit' : moving ? 'walk' : p.stack.children.length ? 'holding-both' : 'idle';
    if (want !== p.anim && p.rig.actions[want]) {
      const from = p.rig.actions[p.anim ?? 'idle'];
      const to = p.rig.actions[want].reset().play();
      if (from) to.crossFadeFrom(from, 0.15, false);
      p.anim = want;
    }
    p.rig.mixer.update(dt * (moving ? 1.6 : 1));
    return;
  }
  const s = moving ? Math.sin(t * 12) * 0.5 : 0;
  p.legL.rotation.x = s;
  p.legR.rotation.x = -s;
  p.body.position.y = moving ? Math.abs(Math.sin(t * 12)) * 0.06 : 0;
}

// ---------- Cocina ----------
/** Horno a leña: base de ladrillo + cúpula + boca con fuego. Frente hacia +Z. */
export function makeOven(level = 1, w = 1.7) {
  const g = new THREE.Group();
  const k = w / 1.7;
  g.add(box(w, 0.75, 1.5, C.brickDark));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(C.brick));
  dome.position.y = 0.75;
  dome.scale.set(k, 0.9 + (level - 1) * 0.04, 0.85);
  g.add(dome);
  // chimeneas: una más desde el nivel 3
  const ch = cyl(0.16, 0.7, C.brickDark, w * 0.2, 1.2, -0.35, 8);
  ch.name = 'chimney';
  g.add(ch);
  if (level >= 3) {
    const ch2 = cyl(0.16, 0.7, C.brickDark, -w * 0.2, 1.2, -0.35, 8);
    ch2.name = 'chimney';
    g.add(ch2);
  }
  // borde de azulejos (nivel 2+) y franja dorada (nivel 4)
  if (level >= 2) g.add(box(w + 0.04, 0.12, 1.54, level >= 4 ? 0xffc93c : 0x2a9d8f, 0, 0.63, 0));
  const mw = 0.7 + (level - 1) * 0.4;
  const mouth = box(mw, 0.42, 0.1, 0x1b0f0a, 0, 0.8, 0.66);
  g.add(mouth);
  g.add(box(mw + 0.16, 0.08, 0.12, level >= 4 ? 0xffc93c : C.brickDark, 0, 1.22, 0.66));
  const fire = new THREE.Mesh(new THREE.BoxGeometry(mw - 0.2, 0.2, 0.06), new THREE.MeshBasicMaterial({ color: C.fire }));
  fire.position.set(0, 0.9, 0.71);
  fire.name = 'fire';
  g.add(fire);
  shadowAll(g);
  return g;
}

/** Mostrador largo (eje X). */
export function makeCounter(len: number) {
  const g = new THREE.Group();
  g.add(box(len, 0.95, 0.9, C.wood));
  g.add(box(len + 0.1, 0.08, 1.0, C.woodLight, 0, 0.95, 0));
  g.add(box(len * 0.9, 0.5, 0.04, C.red, 0, 0.25, 0.46));
  // caja registradora
  g.add(box(0.5, 0.3, 0.4, C.dark, len / 2 - 0.4, 1.03, -0.15));
  shadowAll(g);
  return g;
}

/** Mesa con 2 sillas. */
/** Ketchup y mostaza (KayKit) sobre una mesa a la altura y. */
function addCondiments(g: THREE.Object3D, y: number, x: number, z: number) {
  const k = kay('ketchup', 0.5);
  const m = kay('mustard', 0.5);
  if (!k || !m) return;
  k.position.set(x, y, z);
  m.position.set(x + 0.14, y, z + 0.05);
  g.add(k, m);
}

export function makeTable(seats = 2) {
  const t = kay('table_round_A_small', seats > 2 ? 0.95 : 0.73);
  if (t && K.has('chair_A')) {
    const spots: [number, number, number][] = [[-0.85, 0, Math.PI / 2], [0.85, 0, -Math.PI / 2]];
    if (seats > 2) spots.push([0, -0.85, 0], [0, 0.85, Math.PI]);
    for (const [x, z, r] of spots) {
      const c = kay('chair_A', 0.7, r)!;
      c.position.set(x, 0, z);
      t.add(c);
    }
    addCondiments(t, new THREE.Box3().setFromObject(t.children[0]).max.y, 0.18, -0.12);
    return t;
  }
  const g = new THREE.Group();
  g.userData.static = true;
  const big = seats > 2;
  g.add(cyl(0.08, 0.7, C.dark, 0, 0, 0, 6));
  g.add(cyl(big ? 0.75 : 0.55, 0.06, C.white, 0, 0.7, 0, 16));
  g.add(box(0.32, 0.03, 0.32, C.red, 0, 0.76, 0));
  for (const s of [-1, 1]) {
    g.add(box(0.45, 0.45, 0.45, C.red, s * 0.85, 0, 0));
    g.add(box(0.08, 0.5, 0.45, C.red, s * 1.05, 0.45, 0));
    if (big) {
      g.add(box(0.45, 0.45, 0.45, C.red, 0, 0, s * 0.85));
      g.add(box(0.45, 0.5, 0.08, C.red, 0, 0.45, s * 1.05));
    }
  }
  shadowAll(g);
  return g;
}

/** Food truck (etapa 1). Ventana hacia +Z. */
export function makeFoodTruck() {
  const g = new THREE.Group();
  g.add(box(4.2, 2.1, 2.1, C.white, 0, 0.45, 0));
  g.add(box(4.25, 0.5, 2.15, C.red, 0, 0.45, 0));
  g.add(box(1.3, 1.4, 2.05, C.red, 2.7, 0.45, 0)); // cabina
  g.add(box(0.05, 0.6, 1.6, C.glass, 3.36, 1.1, 0));
  g.add(box(2.4, 0.9, 0.06, 0x2a1d12, -0.3, 1.3, 1.06)); // ventana
  const awn = box(2.8, 0.08, 0.9, C.yellow, -0.3, 2.35, 1.4);
  awn.rotation.x = 0.25;
  g.add(awn);
  for (const x of [-1.5, 1.5, 3]) {
    const w = cyl(0.42, 0.3, 0x222222, x, 0.42, 1.06, 12);
    w.rotation.x = Math.PI / 2;
    const w2 = w.clone();
    w2.position.z = -1.06;
    g.add(w, w2);
  }
  const s = makeSign('PIZZA', 2.2, 0.55);
  s.position.set(-0.3, 2.85, 0.9);
  g.add(s);
  shadowAll(g);
  return g;
}

/** Fachada/paredes del local (pizzería / restaurante). Pared trasera en z = -d/2. */
export function makeBuilding(w: number, d: number, h: number, name: string, tier: number) {
  const g = new THREE.Group();
  const wallC = tier >= 2 ? 0xf7f1e8 : C.wall;
  g.add(box(w, h, 0.3, wallC, 0, 0, -d / 2)); // trasera
  g.add(box(0.3, h, d * 0.55, wallC, -w / 2, 0, -d / 2 + (d * 0.55) / 2)); // costados (a medias, se ve adentro)
  g.add(box(0.3, h, d * 0.55, wallC, w / 2, 0, -d / 2 + (d * 0.55) / 2));
  // franja y techo de la pared trasera
  g.add(box(w + 0.4, 0.35, 0.6, tier >= 2 ? 0x2c6f4f : C.roof, 0, h, -d / 2));
  const sign = makeSign(name, Math.min(w * 0.6, 8), 1.1, tier >= 2 ? '#2c6f4f' : '#c8362e');
  sign.position.set(0, h + 1.0, -d / 2 + 0.2);
  g.add(sign);
  // ventanas
  for (let x = -w / 2 + 2; x < w / 2 - 1.5; x += 3) g.add(box(1.4, 1.0, 0.05, C.glass, x, h * 0.45, -d / 2 + 0.17));
  if (tier >= 2) {
    // columnas y toldos verdes
    for (const x of [-w / 2 + 0.3, w / 2 - 0.3]) g.add(cyl(0.25, h + 0.3, 0xf7f1e8, x, 0, -d / 2 + d * 0.55, 10));
  }
  shadowAll(g);
  return g;
}

/** Moto de delivery. Frente hacia +X. */
export function makeScooter(color: number = C.red) {
  const g = new THREE.Group();
  g.add(box(1.2, 0.3, 0.4, color, 0, 0.35, 0));
  g.add(box(0.5, 0.45, 0.5, color, -0.35, 0.65, 0)); // caja de la app
  g.add(box(0.1, 0.7, 0.1, C.dark, 0.5, 0.4, 0));
  g.add(box(0.1, 0.05, 0.6, C.dark, 0.5, 1.1, 0));
  for (const x of [-0.45, 0.5]) {
    const w = cyl(0.22, 0.14, 0x222222, x, 0.22, -0.07, 12);
    w.rotation.x = Math.PI / 2;
    w.position.y = 0.22;
    g.add(w);
  }
  shadowAll(g);
  return g;
}

/** Árbol decorativo redondito. */
export function makeTree(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.18 * s, 1 * s, 0x8a5a33));
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 * s, 0), mat(0x4f9a35));
  crown.position.y = 1.5 * s;
  g.add(crown);
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Flecha guía (apunta hacia abajo). */
export function makeArrow() {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: 0xffe14d, emissive: 0x6b5500, flatShading: true });
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.7, 4), m);
  head.rotation.x = Math.PI;
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.6, 0.22), m);
  shaft.position.y = 0.6;
  g.add(head, shaft);
  return g;
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/** Cuadro de compra en el piso (textura dibujada en canvas). */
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
    this.mesh.position.y = 0.04;
  }

  draw(icon: string, title: string, cost: string, fill: number, canAfford: boolean) {
    const key = [icon, title, cost, fill.toFixed(2), canAfford].join('|');
    if (key === this.key) return;
    this.key = key;
    const c = this.ctx;
    c.clearRect(0, 0, 256, 256);
    c.fillStyle = 'rgba(60,20,10,0.85)';
    c.beginPath();
    roundRect(c, 8, 8, 240, 240, 36);
    c.fill();
    if (fill > 0) {
      c.save();
      c.beginPath();
      roundRect(c, 8, 8, 240, 240, 36);
      c.clip();
      c.fillStyle = 'rgba(91,227,91,0.55)';
      c.fillRect(8, 248 - 240 * fill, 240, 240 * fill);
      c.restore();
    }
    c.strokeStyle = canAfford ? '#5be35b' : '#ffffff';
    c.lineWidth = 10;
    c.setLineDash([22, 12]);
    c.beginPath();
    roundRect(c, 14, 14, 228, 228, 32);
    c.stroke();
    c.setLineDash([]);
    c.textAlign = 'center';
    c.fillStyle = '#fff';
    c.font = '70px sans-serif';
    c.fillText(icon, 128, 96);
    c.font = '900 30px system-ui, sans-serif';
    c.fillText(title, 128, 146, 224);
    c.fillStyle = '#ffe14d';
    c.font = '900 46px system-ui, sans-serif';
    c.fillText(cost, 128, 208, 224);
    this.tex.needsUpdate = true;
  }
}

/** Globito con un emoji arriba de la cabeza (siempre mira a la cámara). */
const bubbleTex = new Map<string, THREE.CanvasTexture>();
export function makeBubble(emoji: string) {
  let tex = bubbleTex.get(emoji);
  if (!tex) {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const c = cv.getContext('2d')!;
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(64, 58, 50, 0, Math.PI * 2);
    c.moveTo(50, 100);
    c.lineTo(64, 124);
    c.lineTo(78, 100);
    c.fill();
    c.font = '60px sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(emoji, 64, 62);
    tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    bubbleTex.set(emoji, tex);
  }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  s.scale.set(0.9, 0.9, 1);
  s.position.y = 2.5;
  s.renderOrder = 10;
  return s;
}

/** Postura sentada (piernas hacia adelante). */
export function sitPerson(p: PersonModel, seated: boolean) {
  if (p.rig) {
    p.seated = seated;
    p.body.position.y = seated ? B_SIT_Y : 0;
    return;
  }
  p.legL.rotation.x = p.legR.rotation.x = seated ? -1.4 : 0;
  p.legL.position.y = p.legR.position.y = seated ? 0.35 : 0.21;
  p.body.position.y = seated ? 0.05 : 0;
}

/** Alfombra donde se dejan las pizzas (detrás del mostrador). */
export function makeDropZone(w: number, d: number) {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = Math.round((256 * d) / w);
  const c = cv.getContext('2d')!;
  c.fillStyle = 'rgba(255,183,3,0.55)';
  c.fillRect(0, 0, cv.width, cv.height);
  c.strokeStyle = '#fff';
  c.lineWidth = 8;
  c.setLineDash([18, 10]);
  c.strokeRect(6, 6, cv.width - 12, cv.height - 12);
  c.font = `${Math.round(cv.height * 0.55)}px sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('🍕⬇', cv.width / 2, cv.height / 2 + 4);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** Arbustito para los canteros. */
export function makeBush(x: number, z: number) {
  const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 0), mat(0x4f9a35));
  b.position.set(x, 0.85, z);
  b.castShadow = true;
  return b;
}

/** Tele colgada con un poste (pantalla mirando a los clientes, +Z). */
export function makeTV() {
  const group = new THREE.Group();
  group.add(box(0.08, 2.6, 0.08, C.dark, 0, 0, 0));
  group.add(box(1.5, 0.9, 0.12, C.dark, 0, 2.5, 0));
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 144;
  const ctx = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.77), new THREE.MeshBasicMaterial({ map: tex }));
  screen.position.set(0, 2.95, 0.07);
  group.add(screen);
  shadowAll(group);
  return { group, ctx, tex };
}

/** Auto (mira hacia +Z). */
const KAY_CARS = ['car_sedan', 'car_hatchback', 'car_stationwagon', 'car_taxi', 'car_sedan', 'car_hatchback'];
export function makeCar(color: number) {
  const k = kay(KAY_CARS[(color >>> 3) % KAY_CARS.length], 3.4);
  if (k) {
    k.userData.vehicle = true;
    k.userData.color = color;
    return k;
  }
  const g = new THREE.Group();
  g.userData.vehicle = true;
  g.add(box(1.7, 0.6, 3.2, color, 0, 0.3, 0));
  g.add(box(1.5, 0.55, 1.7, color, 0, 0.9, -0.2));
  g.add(box(1.52, 0.4, 0.05, C.glass, 0, 0.98, 0.66));
  g.add(box(0.05, 0.38, 1.4, C.glass, 0.76, 0.98, -0.2), box(0.05, 0.38, 1.4, C.glass, -0.76, 0.98, -0.2));
  for (const [x, z] of [[-0.85, 1.05], [0.85, 1.05], [-0.85, -1.05], [0.85, -1.05]]) {
    const w = cyl(0.33, 0.25, 0x222222, x, 0.33, z, 12);
    w.rotation.z = Math.PI / 2;
    w.position.y = 0.33;
    g.add(w);
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Cuadro de premio para la pared (mira a +Z). */
export function makeFrame(icon: string, text: string) {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 160;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#c9971c';
  c.fillRect(0, 0, 128, 160);
  c.fillStyle = '#fff8ea';
  c.fillRect(12, 12, 104, 136);
  c.font = '54px sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(icon, 64, 64);
  c.fillStyle = '#5a1a10';
  c.font = '900 34px system-ui, sans-serif';
  c.fillText(text, 64, 124, 100);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), new THREE.MeshBasicMaterial({ map: tex }));
}

/** Pizza cruda (masa con salsa y queso), la que se lleva al horno. Alto ~0.08. */
export function makeRawPizza() {
  const g = new THREE.Group();
  g.add(cyl(0.3, 0.05, 0xf3d9a4, 0, 0, 0, 12));
  g.add(cyl(0.25, 0.02, 0xd9443a, 0, 0.05, 0, 12));
  const cheese = cyl(0.18, 0.015, 0xfff1b8, 0, 0.07, 0, 10);
  g.add(cheese);
  return g;
}
export const RAW_H = 0.09;

/** Mesada de preparación (mesa larga con masa y tomates). Mira a +Z. */
export function makePrepTable() {
  const g = new THREE.Group();
  const k = K.get('kitchentable_B_large', 0, { scale: 0.6 });
  if (k) {
    k.scale.y = 0.9 / 0.6;
    g.add(k);
  } else {
    g.add(box(1.8, 0.9, 0.9, C.steel));
    g.add(box(1.85, 0.06, 0.95, 0xe8e8e8, 0, 0.9, 0));
  }
  g.add(cyl(0.28, 0.05, 0xf3d9a4, -0.45, 0.96, 0, 12));
  g.add(cyl(0.16, 0.2, 0xd9443a, 0.45, 0.96, -0.15, 10)); // salsa
  g.add(cyl(0.12, 0.18, 0xfff1b8, 0.6, 0.96, 0.2, 10)); // queso
  shadowAll(g);
  return g;
}

/** Barrita de progreso (verde), se orienta a la cámara como la de paciencia. */
export function makeProgressBar() {
  const g = makePatienceBar();
  g.position.y = 2.3;
  g.scale.set(1.6, 1.6, 1);
  return g;
}
export function setProgress(bar: THREE.Group, frac: number) {
  const fill = bar.getObjectByName('fill') as THREE.Mesh;
  const f = Math.max(0.001, Math.min(1, frac));
  fill.scale.x = f;
  fill.position.x = -0.42 * (1 - f);
  (fill.material as THREE.MeshBasicMaterial).color.setHex(0x5be35b);
}

/** Caja registradora (va arriba del mostrador). */
export function makeRegister() {
  const g = new THREE.Group();
  g.add(box(0.55, 0.28, 0.45, C.dark, 0, 0, 0));
  const scr = box(0.42, 0.26, 0.05, 0x5be35b, 0, 0.32, -0.12);
  scr.rotation.x = -0.35;
  g.add(scr);
  shadowAll(g);
  return g;
}
/** Cinta de fila: postes cada ~1.6 con una cinta roja entre (x0→x1 a la altura z). */
export function makeBelt(x0: number, x1: number, z: number) {
  const g = new THREE.Group();
  const len = Math.abs(x1 - x0);
  const n = Math.max(1, Math.round(len / 1.6));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    g.add(cyl(0.18, 0.05, 0x3a3f47, x, 0, z, 10));
    g.add(cyl(0.05, 0.9, 0xc9ced6, x, 0, z, 8));
  }
  g.add(box(len, 0.1, 0.04, 0xd9443a, (x0 + x1) / 2, 0.78, z));
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Negocio vecino (lote que todavía no es tuyo). Frente hacia +Z. */
export function makeNeighbor(w: number, d: number, color: number, name: string, forSale: boolean, low = false, rear = false) {
  if (low) return makeNeighborLow(w, d, color, name, forSale);
  if (rear) return makeNeighborRear(w, d, color, name, forSale);
  const g = new THREE.Group();
  const h = B_NEIGHBOR_H;
  const f = d / 2; // frente (mira a la calle, +z)
  g.add(box(w, h, d, color, 0, 0, 0));
  // zócalo oscuro y cornisa
  g.add(box(w + 0.06, 0.25, d + 0.06, 0x4a4e57, 0, 0, 0));
  g.add(box(w + 0.2, 0.18, d + 0.2, 0xf4efe6, 0, h, 0));
  g.add(box(w + 0.06, 0.1, 0.12, 0xf4efe6, 0, 1.45, f + 0.04)); // línea entre pisos
  // planta baja: vidriera grande + puerta
  g.add(box(w * 0.45, 0.9, 0.08, C.glass, -w * 0.18, 0.3, f + 0.02));
  g.add(box(w * 0.45 + 0.12, 0.1, 0.1, 0xffffff, -w * 0.18, 1.2, f + 0.04));
  g.add(box(1.25, 2.05, 0.1, 0xffffff, w * 0.3, 0, f + 0.01));
  g.add(box(1.0, 1.9, 0.12, 0x6b4a32, w * 0.3, 0, f + 0.03));
  g.add(box(0.12, 0.12, 0.06, 0xffc93c, w * 0.3 + 0.35, 0.95, f + 0.1));
  g.add(box(1.4, 0.12, 0.5, 0xbfb6a6, w * 0.3, 0, f + 0.25));
  // toldo a rayas inclinado
  const stripes = 9;
  const aw = new THREE.Group();
  for (let i = 0; i < stripes; i++) aw.add(box((w * 0.86) / stripes, 0.06, 0.7, i % 2 ? 0xffffff : color, -w * 0.43 + ((i + 0.5) * w * 0.86) / stripes, 0, 0));
  aw.position.set(0, 1.3, f + 0.35);
  aw.rotation.x = 0.35;
  g.add(aw);
  // primer piso: ventanas con balcón
  const nWin = Math.max(2, Math.floor(w / 1.6));
  for (let i = 0; i < nWin; i++) {
    const x = -w / 2 + ((i + 0.5) * w) / nWin;
    g.add(box(0.7, 0.8, 0.06, 0x9fd3ee, x, 1.9, f + 0.02));
    g.add(box(0.82, 0.08, 0.1, 0xffffff, x, 2.7, f + 0.04));
    g.add(box(0.9, 0.06, 0.3, 0x3a3f47, x, 1.82, f + 0.15));
  }
  // ventanas de los dos costados largos
  const nSide = Math.max(1, Math.floor(d / 2));
  for (let i = 0; i < nSide; i++) {
    const z = -d / 2 + ((i + 0.5) * d) / nSide;
    for (const sx of [-1, 1]) {
      g.add(box(0.06, 0.8, 0.7, 0x9fd3ee, sx * (w / 2 + 0.02), 1.9, z));
      g.add(box(0.06, 0.6, 0.6, 0x9fd3ee, sx * (w / 2 + 0.02), 0.6, z));
    }
  }
  const sg = makeSign(name, Math.min(w * 0.7, 4), 0.55, '#3a3f47');
  sg.position.set(0, 2.95, f + 0.08);
  g.add(sg);
  g.add(makeRoof(w, d, h, name.length));
  if (forSale) {
    const fs = makeSign('FOR SALE', 2, 0.8, '#d9443a');
    fs.position.set(0, h + 0.8, 0);
    g.add(fs);
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Techo con vida: grava, claraboyas, tanque de agua, aires, huerta o cartel según la semilla. */
export function makeRoof(w: number, d: number, h: number, seed: number) {
  const g = new THREE.Group();
  const top = h + 0.18;
  g.add(box(w - 0.3, 0.04, d - 0.3, 0xb8ad9a, 0, top, 0)); // grava
  for (const [px, pz, pw, pd] of [[0, d / 2 - 0.12, w, 0.24], [0, -d / 2 + 0.12, w, 0.24], [w / 2 - 0.12, 0, 0.24, d], [-w / 2 + 0.12, 0, 0.24, d]]) g.add(box(pw, 0.35, pd, 0xf4efe6, px, top, pz)); // pretil
  // claraboyas
  for (let i = 0; i < 2; i++) g.add(box(1, 0.25, 0.8, 0x9fd3ee, -w / 4 + i * (w / 2), top, d / 4));
  // tanque de agua sobre patas
  const tx = w / 2 - 1.2;
  const tz = -d / 2 + 1.2;
  for (const [lx, lz] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) g.add(box(0.08, 0.7, 0.08, 0x5a5f66, tx + lx, top, tz + lz));
  g.add(cyl(0.55, 0.9, 0x8d99ae, tx, top + 0.7, tz, 12));
  g.add(cyl(0.6, 0.12, 0x5a5f66, tx, top + 1.6, tz, 12));
  // aires acondicionados
  g.add(box(0.9, 0.5, 0.7, 0xc9ced6, -w / 3, top, -d / 4));
  g.add(box(0.6, 0.35, 0.6, 0xc9ced6, -w / 3 + 1.1, top, -d / 4));
  if (seed % 2 === 0) {
    // huerta en la terraza
    for (let i = 0; i < 3; i++) {
      g.add(box(1.4, 0.3, 0.6, 0x8a5a3b, -w / 4 + i * 0.1, top, -d / 2 + 1.4 + i * 0.9));
      g.add(box(1.3, 0.25, 0.5, 0x5fae4e, -w / 4 + i * 0.1, top + 0.3, -d / 2 + 1.4 + i * 0.9));
    }
  } else {
    // cartel publicitario
    for (const sx of [-1, 1]) g.add(box(0.1, 1.2, 0.1, 0x3a3f47, sx * 1.2, top, 0));
    const ad = makeSign('🍕 EAT MORE PIZZA', 3, 1, '#ffb703', '#3a2a14');
    ad.position.set(0, top + 1.6, 0.06);
    g.add(ad);
  }
  return g;
}

/** Vecino que queda entre la cámara y tu local: maqueta cortada (paredes bajas, sin techo) para ver adentro. */
function makeNeighborLow(w: number, d: number, color: number, name: string, forSale: boolean) {
  const g = new THREE.Group();
  const h = 1.1;
  const floor = box(w, 0.04, d, 0xeee4d3, 0, 0, 0);
  floor.castShadow = false;
  g.add(floor);
  const wall = (x: number, z: number, ww: number, dd: number) => {
    g.add(box(ww, h, dd, color, x, 0, z));
    g.add(box(ww + 0.06, 0.1, dd + 0.06, 0xf4efe6, x, h, z));
  };
  const t = 0.25;
  wall(0, -d / 2 + t / 2, w, t);
  wall(-w / 2 + t / 2, 0, t, d);
  wall(w / 2 - t / 2, 0, t, d);
  // frente con puerta en el medio
  const door = 1.6;
  wall(-(w + door) / 4, d / 2 - t / 2, (w - door) / 2, t);
  wall((w + door) / 4, d / 2 - t / 2, (w - door) / 2, t);
  for (const sx of [-1, 1]) g.add(box(0.3, 2.4, 0.3, 0xf4efe6, (sx * door) / 2, 0, d / 2 - t / 2));
  const sg = makeSign(name, Math.min(w * 0.7, 3.6), 0.6, '#3a3f47');
  sg.position.set(0, 2.7, d / 2);
  g.add(sg);
  // estanterías con cajas de colores y mostrador
  const boxes = [0xd9443a, 0x2f7dd1, 0xffb703, 0x37b37e, 0xffffff];
  for (let r = 0; r < 3; r++) {
    const z = -d / 2 + 1.5 + r * ((d - 3.5) / 2);
    g.add(box(w * 0.55, 0.9, 0.5, 0xc89b6d, -w * 0.08, 0, z));
    for (let i = 0; i < 5; i++) g.add(box(0.4, 0.22, 0.32, boxes[(i + r) % boxes.length], -w * 0.08 - w * 0.22 + i * w * 0.11, 0.9, z));
  }
  g.add(box(1.6, 0.9, 0.6, 0x6b4a32, w / 2 - 1.3, 0, d / 2 - 1.6));
  if (forSale) {
    for (const sx of [-0.6, 0.6]) g.add(box(0.08, 1.2, 0.08, 0x5a5f66, sx, 0, 0));
    const fs = makeSign('FOR SALE', 2, 0.8, '#d9443a');
    fs.position.set(0, 1.6, 0.05);
    g.add(fs);
  }
  shadowAll(g);
  floor.receiveShadow = true;
  g.userData.static = true;
  return g;
}
const B_NEIGHBOR_H = 3.2;


/** Máquina de preparar (al lado del horno). */
export function makePrepMachine() {
  const g = new THREE.Group();
  g.add(box(0.8, 1.1, 0.8, 0x8d99ae, 0, 0, 0));
  g.add(box(0.7, 0.12, 0.7, 0xc9ced6, 0, 1.1, 0));
  const light = box(0.16, 0.16, 0.05, 0x5be35b, 0.2, 0.8, 0.41);
  light.name = 'light';
  g.add(light);
  g.add(cyl(0.22, 0.05, 0xf3d9a4, -0.1, 1.22, 0, 10));
  shadowAll(g);
  return g;
}
/** Tramo de cinta aérea entre dos puntos (horizontales) a la altura y. */
export function makeRail(x0: number, z0: number, x1: number, z1: number, y: number) {
  const g = new THREE.Group();
  const len = Math.hypot(x1 - x0, z1 - z0);
  const r = box(0.5, 0.12, len + 0.5, 0x3a3f47, 0, 0, 0);
  const sideA = box(0.06, 0.12, len + 0.5, 0xffc93c, 0.27, 0.06, 0);
  const sideB = box(0.06, 0.12, len + 0.5, 0xffc93c, -0.27, 0.06, 0);
  const seg = new THREE.Group();
  seg.add(r, sideA, sideB);
  seg.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  seg.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  g.add(seg);
  return g;
}

/** Farola de vereda. */
export function makeLamp() {
  const k = kay('streetlight', 2.8, Math.PI);
  if (k) return k;
  const g = new THREE.Group();
  g.add(cyl(0.07, 2.6, 0x2f3a45, 0, 0, 0, 6));
  g.add(box(0.5, 0.08, 0.12, 0x2f3a45, 0.2, 2.55, 0));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }));
  bulb.position.set(0.42, 2.45, 0);
  g.add(bulb);
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Maceta con planta. */
export function makePlanter() {
  const k = kay('cactus_medium_A', 0.9);
  if (k) return k;
  const g = new THREE.Group();
  g.add(box(0.7, 0.45, 0.7, 0xb5533c, 0, 0, 0));
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(0x3f9d4a));
  leaf.position.y = 0.75;
  g.add(leaf);
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Producto extra (vaso, helado, café...). Alto ~0.35. */
export function makeProduct(kind: string, color: number) {
  const g = new THREE.Group();
  if (kind === 'icecream') {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 8), mat(0xd9a066));
    cone.rotation.x = Math.PI;
    cone.position.y = 0.15;
    const scoop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), mat(color));
    scoop.position.y = 0.33;
    g.add(cone, scoop);
  } else if (kind === 'coffee') {
    g.add(cyl(0.12, 0.2, 0xffffff, 0, 0, 0, 10), cyl(0.1, 0.02, color, 0, 0.2, 0, 10));
    g.add(box(0.05, 0.1, 0.03, 0xffffff, 0.14, 0.07, 0));
  } else {
    g.add(cyl(0.12, 0.3, color, 0, 0, 0, 10), cyl(0.13, 0.04, 0xffffff, 0, 0.3, 0, 10));
    g.add(cyl(0.02, 0.2, 0xffffff, 0.04, 0.32, 0, 4));
  }
  shadowAll(g);
  return g;
}
/** Máquina del producto (heladera / dispenser) con el ícono arriba. */
export function makeStation(color: number, icon: string) {
  const g = new THREE.Group();
  g.add(box(1.0, 1.3, 0.8, 0xe8e8e8, 0, 0, 0));
  g.add(box(0.8, 0.5, 0.05, color, 0, 0.6, 0.41));
  g.add(box(1.05, 0.1, 0.85, color, 0, 1.3, 0));
  const b = makeBubble(icon);
  b.position.set(0, 2.0, 0);
  b.name = 'bubble';
  g.add(b);
  shadowAll(g);
  return g;
}

/** Edificio de fondo del barrio: fachada de color con ventanas y techo. */
export function makeTownHouse(w: number, h: number, color: number, seed: number) {
  const g = new THREE.Group();
  const d = 5;
  g.add(box(w, h, d, color, 0, 0, 0));
  g.add(box(w + 0.2, 0.3, d + 0.2, 0xe9e2d4, 0, h, 0));
  const cols = Math.max(1, Math.floor(w / 1.4));
  const rows = Math.max(1, Math.floor((h - 1) / 1.3));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + (c + 0.5) * (w / cols);
      const lit = (seed + r * 3 + c) % 4 === 0;
      g.add(box(0.7, 0.8, 0.06, lit ? 0xfff1b8 : 0x6fa8c7, x, 1.0 + r * 1.3, d / 2 + 0.02));
    }
  }
  if (seed % 3 === 0) g.add(cyl(0.3, 0.8, 0xb9c2c9, w / 4, h + 0.3, 0, 8)); // tanque de agua
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Banco de plaza. */
export function makeBench() {
  const k = kay('bench', 4);
  if (k) return k;
  const g = new THREE.Group();
  g.add(box(1.6, 0.08, 0.45, C.wood, 0, 0.45, 0));
  g.add(box(1.6, 0.4, 0.08, C.wood, 0, 0.55, -0.22));
  for (const x of [-0.7, 0.7]) g.add(box(0.08, 0.45, 0.45, 0x2f3a45, x, 0, 0));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Fuente de la plaza. */
export function makeFountain() {
  const g = new THREE.Group();
  g.add(cyl(1.4, 0.45, 0xc9ced6, 0, 0, 0, 16));
  const water = cyl(1.25, 0.05, 0x6fc3e6, 0, 0.42, 0, 16);
  g.add(water);
  g.add(cyl(0.2, 1.2, 0xc9ced6, 0, 0, 0, 8));
  g.add(cyl(0.55, 0.12, 0xc9ced6, 0, 1.1, 0, 12));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Parada de colectivo. */
export function makeBusStop() {
  const g = new THREE.Group();
  g.add(box(2.4, 0.08, 1.0, 0x2f7dd1, 0, 2.2, 0));
  for (const x of [-1.1, 1.1]) g.add(cyl(0.06, 2.2, 0x2f3a45, x, 0, -0.4, 6));
  g.add(box(2.2, 1.6, 0.05, 0x9fd3e6, 0, 0.5, -0.45));
  g.add(box(1.8, 0.08, 0.35, C.wood, 0, 0.45, -0.2));
  const sg = makeSign('BUS', 0.8, 0.35, '#2f7dd1');
  sg.position.set(1.4, 2.4, 0);
  g.add(sg);
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Portal de entrada del local (centrado en x=0, sobre la línea del frente). */
export function makeEntrance(dw: number, trim: number, wallC: number, text: string, bg: string) {
  const g = new THREE.Group();
  const h = 3.4;
  for (const sx of [-1, 1]) {
    g.add(box(0.5, h, 0.6, wallC, sx * (dw / 2 + 0.25), 0, 0));
    g.add(box(0.56, 0.15, 0.66, trim, sx * (dw / 2 + 0.25), h, 0));
    // hoja de vidrio abierta hacia adentro
    const leaf = box(dw / 2 - 0.1, 2.1, 0.06, C.glass, 0, 0, 0);
    leaf.position.set(sx * (dw / 2 - 0.1), 0, -0.55);
    leaf.rotation.y = sx * 1.3;
    g.add(leaf);
  }
  g.add(box(dw + 1, 0.9, 0.6, wallC, 0, 2.5, 0)); // dintel
  g.add(box(dw + 1.1, 0.15, 0.66, trim, 0, h, 0));
  const sg = makeSign(text, dw + 0.6, 0.7, bg);
  sg.position.set(0, 2.95, 0.32);
  g.add(sg);
  // toldo a rayas
  const aw = new THREE.Group();
  const n = 8;
  for (let i = 0; i < n; i++) aw.add(box((dw + 0.8) / n, 0.06, 1.0, i % 2 ? 0xffffff : trim, -(dw + 0.8) / 2 + ((i + 0.5) * (dw + 0.8)) / n, 0, 0));
  aw.position.set(0, 2.35, 0.75);
  aw.rotation.x = 0.35;
  g.add(aw);
  // alfombra de bienvenida
  const mat0 = box(dw - 0.3, 0.03, 1, 0xa83232, 0, 0, 0.9);
  mat0.castShadow = false;
  g.add(mat0);
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Aro amarillo bajo tu personaje para reconocerte entre la gente. */
export function makePlayerRing() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.6, 28), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.9 }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  g.add(ring);
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.35, 4), new THREE.MeshBasicMaterial({ color: 0xffd23f }));
  arrow.rotation.x = Math.PI;
  arrow.position.y = 2.35;
  arrow.name = 'arrow';
  g.add(arrow);
  return g;
}

/** Máquina de masa que va arriba de la mesada (estiradora + dispensador de salsa). */
export function makeDoughMachine(lv2: boolean) {
  const g = new THREE.Group();
  g.add(box(1.3, 0.55, 0.6, lv2 ? 0xffb703 : 0x8d99ae, -0.1, 0.96, -0.15));
  g.add(box(1.1, 0.08, 0.5, 0x3a3f47, -0.1, 1.51, -0.15));
  const roller = cyl(0.12, 1.0, 0xe8e8e8, -0.1, 1.3, 0.2, 10);
  roller.rotation.z = Math.PI / 2;
  roller.position.set(-0.1, 1.3, 0.2);
  g.add(roller);
  g.add(cyl(0.12, 0.35, 0xd9443a, 0.45, 1.51, -0.2, 10)); // salsa
  const light = box(0.12, 0.12, 0.04, 0x5be35b, 0.4, 1.25, 0.16);
  light.name = 'light';
  g.add(light);
  shadowAll(g);
  return g;
}

/** Vecino visto desde ATRÁS (el lado que mira a tu local): portón de carga, puerta de servicio, caños, escalera de incendio. */
function makeNeighborRear(w: number, d: number, color: number, name: string, forSale: boolean) {
  const g = new THREE.Group();
  const h = B_NEIGHBOR_H;
  const f = d / 2; // este lado mira a tu local (+z): es la parte de atrás del depósito
  const back = 0x8b8f96;
  g.add(box(w, h, d, color, 0, 0, 0));
  g.add(box(w + 0.02, h * 0.98, 0.04, back, 0, 0, f + 0.01)); // pared trasera sin revoque
  g.add(box(w + 0.2, 0.18, d + 0.2, 0xd9d2c3, 0, h, 0));
  // portón de carga (persiana) con muelle
  const dx = -w * 0.25;
  g.add(box(2.6, 2.2, 0.06, 0xb9c2c9, dx, 0.3, f + 0.03));
  for (let i = 0; i < 9; i++) g.add(box(2.6, 0.03, 0.08, 0x8d99ae, dx, 0.4 + i * 0.23, f + 0.05));
  g.add(box(3.2, 0.3, 1.1, 0x6b6f76, dx, 0, f + 0.55)); // muelle
  for (const sx of [-1, 1]) g.add(box(0.15, 0.35, 0.2, 0x222222, dx + sx * 1.3, 0.15, f + 1.1)); // topes negros
  g.add(box(0.5, 0.25, 0.08, 0xffc93c, dx, 2.6, f + 0.05)); // luz de carga
  // puerta de servicio con escalón y cartel
  const sx0 = w * 0.18;
  g.add(box(1.0, 1.9, 0.1, 0x5a6b7a, sx0, 0, f + 0.03));
  g.add(box(1.2, 0.12, 0.5, 0x9a948a, sx0, 0, f + 0.25));
  const st = makeSign('STAFF ONLY', 1.0, 0.25, '#d9443a');
  st.position.set(sx0, 2.15, f + 0.1);
  g.add(st);
  // caños y aires en la pared
  for (const x of [w * 0.34, w * 0.36]) g.add(box(0.1, h, 0.1, 0x6b6f76, x, 0, f + 0.08));
  g.add(box(0.9, 0.6, 0.45, 0xc9ced6, w * 0.05, 2.1, f + 0.25));
  g.add(box(0.9, 0.6, 0.45, 0xc9ced6, -w * 0.42, 2.3, f + 0.25));
  // escalera de incendio
  const ex = w * 0.42;
  g.add(box(1.4, 0.06, 0.7, 0x2f3a45, ex - 0.4, 1.8, f + 0.35));
  for (let i = 0; i < 6; i++) g.add(box(0.5, 0.05, 0.25, 0x2f3a45, ex - 0.1 + i * 0.02, 0.3 * i, f + 0.5 + 0.0));
  g.add(box(0.05, 0.9, 0.05, 0x2f3a45, ex - 1.05, 1.8, f + 0.68));
  g.add(box(1.4, 0.05, 0.05, 0x2f3a45, ex - 0.4, 2.7, f + 0.68));
  // ventanitas altas con rejas
  for (let i = 0; i < 3; i++) {
    const x = -w * 0.05 + i * 1.3;
    g.add(box(0.7, 0.4, 0.05, 0x9fd3ee, x, 2.8, f + 0.03));
    for (let k = 0; k < 3; k++) g.add(box(0.03, 0.4, 0.07, 0x3a3f47, x - 0.2 + k * 0.2, 2.8, f + 0.05));
  }
  // nombre del negocio arriba, chiquito (desde atrás)
  const sg = makeSign(name, 2.6, 0.4, '#3a3f47');
  sg.position.set(-w * 0.25, h - 0.15, f + 0.06);
  g.add(sg);
  g.add(makeRoof(w, d, h, 0));
  if (forSale) {
    const fs = makeSign('FOR SALE', 2, 0.8, '#d9443a');
    fs.position.set(0, h + 0.8, 0);
    g.add(fs);
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}

let vcMat: THREE.MeshToonMaterial | null = null;
/** Junta las piezas de un grupo en una sola malla con colores por vértice (menos dibujos por cuadro). */
export function mergeColored(g: THREE.Group) {
  if (!vcMat) vcMat = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp() });
  const parts: THREE.BufferGeometry[] = [];
  const meshes: THREE.Mesh[] = [];
  g.updateMatrix();
  for (const c of g.children) {
    const m = c as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material)) continue;
    const col = (m.material as THREE.MeshToonMaterial).color;
    if (!col) continue;
    m.updateMatrix();
    const geo = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    const n = geo.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([col.r, col.g, col.b], i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    parts.push(geo);
    meshes.push(m);
  }
  if (parts.length < 2) return;
  const merged = mergeGeometries(parts, false);
  if (!merged) return;
  for (const m of meshes) g.remove(m);
  const body = new THREE.Mesh(merged, vcMat);
  g.add(body, outlineOf(body));
}

/** Mesita de acero al lado del horno, donde salen las pizzas listas. */
export function makeSideTable() {
  const g = new THREE.Group();
  g.add(box(0.9, 0.06, 0.7, 0xe8e8e8, 0, 0.74, 0));
  for (const [x, z] of [[-0.38, -0.28], [0.38, -0.28], [-0.38, 0.28], [0.38, 0.28]]) g.add(box(0.06, 0.74, 0.06, C.steel, x, 0, z));
  g.add(box(0.8, 0.04, 0.6, C.steel, 0, 0.25, 0));
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Box familiar contra la pared: mesa larga (en x) y dos bancos tapizados a los costados (z). */
export function makeBooth() {
  const g = new THREE.Group();
  g.add(box(1.7, 0.08, 0.9, 0x8a5a3b, 0, 0.72, 0)); // mesa
  g.add(box(0.12, 0.72, 0.12, C.dark, -0.6, 0, 0), box(0.12, 0.72, 0.12, C.dark, 0.6, 0, 0));
  for (let i = 0; i < 2; i++) g.add(box(0.36, 0.02, 0.36, C.red, -0.42 + i * 0.84, 0.8, 0));
  for (const s of [-1, 1]) {
    g.add(box(1.8, 0.45, 0.5, 0xb5303a, 0, 0, s * 0.8)); // asiento
    g.add(box(1.8, 0.75, 0.16, 0x8f2530, 0, 0.45, s * 1.08)); // respaldo
    g.add(box(1.8, 0.08, 0.2, 0x5a3a24, 0, 1.2, s * 1.08));
  }
  addCondiments(g, 0.76, -0.05, -0.25);
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Pizza en plato (la que llevan los mozos a las mesas). */
export function makePlatePizza() {
  const g = new THREE.Group();
  g.add(cyl(0.32, 0.03, C.white, 0, 0, 0, 16));
  g.add(cyl(0.27, 0.04, 0xf3c26b, 0, 0.03, 0, 14));
  g.add(cyl(0.23, 0.02, 0xd9443a, 0, 0.065, 0, 14));
  for (const [x, z] of [[0.1, 0.05], [-0.08, 0.1], [0.02, -0.12]]) g.add(cyl(0.05, 0.02, 0xfff1b8, x, 0.08, z, 8));
  return g;
}

/** Tramo inclinado de cinta entre dos puntos 3D (subida desde el horno o tobogán a la ventana). */
export function makeRamp(a: THREE.Vector3, b: THREE.Vector3) {
  const g = new THREE.Group();
  const len = a.distanceTo(b);
  const seg = new THREE.Group();
  seg.add(box(0.5, 0.1, len, 0x3a3f47, 0, -0.05, 0));
  seg.add(box(0.06, 0.12, len, 0xffc93c, 0.27, 0, 0), box(0.06, 0.12, len, 0xffc93c, -0.27, 0, 0));
  seg.position.copy(a).add(b).multiplyScalar(0.5);
  seg.lookAt(b.x, b.y, b.z);
  g.add(seg);
  shadowAll(g);
  return g;
}


// ---------- Ciudades ----------
/** Barra larga (a lo largo de z) con tapa de otro color. Alto 0.72 (ahí apoyan los platos). */
export function makeBar(len: number, w: number, body: number, top: number) {
  const g = new THREE.Group();
  g.add(box(w - 0.1, 0.66, len - 0.1, body, 0, 0, 0));
  g.add(box(w, 0.06, len, top, 0, 0.66, 0));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Banqueta alta de barra. */
export function makeStool(color: number) {
  const k = kay('chair_stool', 0.62);
  if (k) return k;
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.45, 0x9aa3ad, 0, 0, 0, 6));
  g.add(cyl(0.24, 0.08, color, 0, 0.45, 0, 12));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Cinta de platitos de colores arriba de una barra (Tokio). */
export function makeSushiBelt(len: number, w: number) {
  const g = new THREE.Group();
  g.add(box(w * 0.7, 0.03, len - 0.3, 0x444a52, 0, 0.72, 0));
  const cols = [0xd9443a, 0x2f7dd1, 0xf2c230, 0x37b37e];
  for (let z = -len / 2 + 0.5, i = 0; z < len / 2 - 0.3; z += 0.55, i++) {
    g.add(cyl(0.14, 0.03, cols[i % cols.length], (i % 2 ? 0.12 : -0.12) * w, 0.75, z, 10));
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Cerezo (copa rosa). */
export function makeCherry(s = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.16 * s, 1.1 * s, 0x6b4a3a));
  for (const [x, y, z, r] of [[0, 1.7, 0, 0.85], [0.5, 1.5, 0.2, 0.55], [-0.45, 1.55, -0.2, 0.6]]) {
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), mat(0xf5a3c7));
    c.position.set(x * s, y * s, z * s);
    g.add(c);
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Palmera. */
export function makePalm(s = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const t = cyl((0.16 - i * 0.015) * s, 0.62 * s, 0xa07a4f, 0.06 * i * s, 0.6 * i * s, 0, 7);
    g.add(t);
  }
  const top = new THREE.Vector3(0.3 * s, 3.0 * s, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = box(1.5 * s, 0.06, 0.4 * s, 0x3f9a3a);
    leaf.position.set(top.x + Math.cos(a) * 0.65 * s, top.y - 0.15 * s, Math.sin(a) * 0.65 * s);
    leaf.rotation.y = -a;
    leaf.rotation.z = -0.35;
    g.add(leaf);
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Farolito de papel rojo (Tokio). */
export function makeLantern() {
  const g = new THREE.Group();
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshLambertMaterial({ color: 0xe23b3b, emissive: 0x5a0d0d }));
  l.scale.y = 1.3;
  g.add(l);
  g.add(box(0.2, 0.05, 0.2, 0x2b2b2b, 0, 0.27, 0), box(0.2, 0.05, 0.2, 0x2b2b2b, 0, -0.32, 0));
  g.userData.static = true;
  return g;
}
/** Torre de hierro a lo lejos (París). */
export function makeEiffel(h = 16) {
  const g = new THREE.Group();
  const c = 0x6d5a4a;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = box(0.5, h * 0.35, 0.5, c);
    leg.position.set(sx * h * 0.09, 0, sz * h * 0.09);
    leg.rotation.z = -sx * 0.22;
    leg.rotation.x = sz * 0.22;
    g.add(leg);
  }
  g.add(box(h * 0.3, 0.4, h * 0.3, c, 0, h * 0.32, 0));
  g.add(cyl(h * 0.07, h * 0.35, c, 0, h * 0.34, 0, 4));
  g.add(box(h * 0.12, 0.3, h * 0.12, c, 0, h * 0.68, 0));
  g.add(cyl(h * 0.025, h * 0.3, c, 0, h * 0.69, 0, 4));
  shadowAll(g);
  g.userData.static = true;
  return g;
}

/** Estante de depósito con latas y frascos. */
export function makeShelf() {
  const g = new THREE.Group();
  const wood = 0x8a6a48;
  for (const s of [-0.5, 0.5]) g.add(box(0.06, 1.9, 0.45, wood, s, 0, 0));
  const cols = [0xd9443a, 0xf2c230, 0x37b37e, 0xeeeeee, 0x2f7dd1];
  for (let k = 0; k < 4; k++) {
    const y = 0.15 + k * 0.48;
    g.add(box(1.06, 0.05, 0.45, wood, 0, y, 0));
    for (let i = 0; i < 4; i++) g.add(cyl(0.09, 0.22, cols[(i + k) % cols.length], -0.36 + i * 0.24, y + 0.05, 0, 8));
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Bolsa de harina. */
export function makeFlourSack(x: number, z: number, rot = 0) {
  const g = new THREE.Group();
  g.add(box(0.45, 0.5, 0.32, 0xeee6d2, 0, 0, 0));
  g.add(box(0.3, 0.12, 0.02, 0xc8362e, 0, 0.22, 0.17));
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Estante de pared con frascos y una tabla. */
export function makeWallShelf() {
  const g = new THREE.Group();
  g.add(box(1.4, 0.05, 0.3, 0x8a6a48, 0, 0, 0));
  const cols = [0xf2c230, 0xd9443a, 0x6b8e4e, 0xf6e7c8];
  for (let i = 0; i < 4; i++) g.add(cyl(0.08, 0.2, cols[i], -0.5 + i * 0.33, 0.05, 0, 8));
  g.add(box(0.5, 0.6, 0.04, 0xb07a45, 0.2, -0.65, 0.05));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Riel de comandas (papelitos colgando). */
export function makeTicketRail(len: number) {
  const g = new THREE.Group();
  g.add(box(len, 0.05, 0.06, 0x9aa3ad, 0, 0, 0));
  for (let x = -len / 2 + 0.3; x < len / 2 - 0.2; x += 0.42) g.add(box(0.22, 0.3, 0.01, 0xffffff, x, -0.32, 0.03));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Tacho de basura con tapa. */
export function makeBin(x: number, z: number) {
  const g = new THREE.Group();
  g.add(cyl(0.25, 0.6, 0x5f6b77, 0, 0, 0, 10));
  g.add(cyl(0.27, 0.06, 0x3a3f47, 0, 0.6, 0, 10));
  g.position.set(x, 0, z);
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Lámpara colgante (sobre mesas). */
export function makePendant(y: number, color: number) {
  const g = new THREE.Group();
  g.add(cyl(0.01, 3.2 - y, 0x222222, 0, y, 0, 4));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 12, 1, true), new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide, emissive: 0x332200 }));
  shade.position.y = y;
  g.add(shade);
  g.userData.static = true;
  return g;
}

/** Baño chiquito con puerta y cartel WC. */
export function makeWC(trim: number) {
  const g = new THREE.Group();
  g.add(box(0.9, 2.1, 0.9, 0xf4f1ea, 0, 0, 0));
  g.add(box(0.96, 0.08, 0.96, trim, 0, 2.1, 0));
  g.add(box(0.55, 1.6, 0.04, 0x8a5a3b, 0, 0, 0.47));
  g.add(cyl(0.03, 0.04, 0xf2c230, 0.18, 0.8, 0.5, 6));
  const s = makeSign('WC', 0.5, 0.22, '#2f7dd1');
  s.position.set(0, 1.75, 0.5);
  g.add(s);
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Perchero con un par de abrigos. */
export function makeCoatRack() {
  const g = new THREE.Group();
  g.add(cyl(0.04, 1.7, 0x5a3a24, 0, 0, 0, 6));
  g.add(cyl(0.22, 0.04, 0x5a3a24, 0, 0, 0, 10));
  g.add(box(0.28, 0.55, 0.14, 0x2f7dd1, 0.12, 1.05, 0));
  g.add(box(0.26, 0.5, 0.14, 0xd9443a, -0.12, 1.1, 0.05));
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Pizarrón del menú (colgado en dos postes). */
export function makeMenuBoard(w = 2.2) {
  const g = new THREE.Group();
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#2b3530';
  c.fillRect(0, 0, 256, 128);
  c.strokeStyle = '#a0784a';
  c.lineWidth = 10;
  c.strokeRect(5, 5, 246, 118);
  c.fillStyle = '#ffffff';
  c.font = 'bold 26px sans-serif';
  c.textAlign = 'center';
  c.fillText('MENU', 128, 36);
  c.font = '16px sans-serif';
  c.textAlign = 'left';
  ['🍕 Margherita', '🍕 Pepperoni', '🥤 Drinks'].forEach((t, i) => c.fillText(t, 28, 62 + i * 22));
  c.textAlign = 'right';
  ['$8', '$9', '$3'].forEach((t, i) => c.fillText(t, 228, 62 + i * 22));
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: tex }));
  p.position.y = 2.1;
  g.add(p);
  for (const s of [-1, 1]) g.add(cyl(0.035, 2.1 - w / 4, 0x3a3f47, s * (w / 2 - 0.1), 0, -0.03, 6));
  g.userData.static = true;
  return g;
}
/** Pizarrón de vereda (caballete). */
export function makeSidewalkBoard() {
  const g = new THREE.Group();
  const a = box(0.6, 0.9, 0.05, 0x2b3530, 0, 0, 0.12);
  a.rotation.x = -0.25;
  const b = box(0.6, 0.9, 0.05, 0x2b3530, 0, 0, -0.12);
  b.rotation.x = 0.25;
  g.add(a, b);
  const t = makeSign('PIZZA!', 0.5, 0.18, '#2b3530');
  t.position.set(0, 0.6, 0.27);
  t.rotation.x = -0.25;
  g.add(t);
  shadowAll(g);
  g.userData.static = true;
  return g;
}
/** Pila de platos sucios en una mesita al lado de la bacha. */
export function makeDirtyPlates() {
  const g = new THREE.Group();
  g.add(box(0.8, 0.8, 0.6, 0x9aa3ad, 0, 0, 0));
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 5; i++) {
      g.add(cyl(0.17, 0.03, 0xffffff, -0.18 + k * 0.36, 0.8 + i * 0.04, 0, 12));
      if (i % 2 === 0) g.add(cyl(0.07, 0.01, 0xc0392b, -0.15 + k * 0.36, 0.83 + i * 0.04, 0.05, 6));
    }
  }
  shadowAll(g);
  g.userData.static = true;
  return g;
}

// ---------- Platos (desde NY) ----------
/** Plato sucio sobre la mesa (restos de pizza). */
export function makeDirtyPlate() {
  const g = new THREE.Group();
  g.add(cyl(0.3, 0.03, 0xf4f1ea, 0, 0, 0, 14));
  g.add(cyl(0.09, 0.015, 0xd9a050, 0.1, 0.03, 0.04, 6));
  g.add(cyl(0.05, 0.012, 0xc0392b, -0.08, 0.03, -0.06, 6));
  g.add(cyl(0.035, 0.012, 0xc0392b, 0.02, 0.03, 0.12, 6));
  return g;
}
/** Pila de platos (limpios o sucios) de n platos, dibuja hasta 12. */
export function setPlateStack(g: THREE.Group, n: number, dirty: boolean) {
  const show = Math.min(12, n);
  while (g.children.length > show) g.remove(g.children[g.children.length - 1]);
  while (g.children.length < show) {
    const i = g.children.length;
    const p = new THREE.Group();
    p.add(cyl(0.19, 0.035, dirty ? 0xe8e2d4 : 0xffffff, 0, 0, 0, 12));
    if (dirty && i % 2 === 0) p.add(cyl(0.07, 0.01, i % 4 ? 0xd9a050 : 0xc0392b, 0.05, 0.035, 0.03, 6));
    p.position.set(dirty ? (i % 3) * 0.01 : 0, i * 0.045, dirty ? ((i * 7) % 3) * 0.012 : 0);
    p.rotation.y = i * 0.7;
    g.add(p);
  }
}
/**
 * Ventanita de la pileta en la pared de la cocina (a lo largo de x). Del lado del salón los mozos dejan
 * los platos sucios (pila izquierda); del lado de la cocina se lavan y quedan limpios (pila derecha).
 */
export function makeDishPit(len: number) {
  const g = new THREE.Group();
  const steel = 0xb9c2cc;
  g.add(box(len, 0.92, 0.9, steel, 0, 0, 0));
  g.add(box(len + 0.06, 0.05, 0.96, 0xdfe5ea, 0, 0.92, 0));
  // bacha (del lado de la cocina) y canilla
  g.add(box(0.62, 0.04, 0.42, 0x4f5d6b, 0, 0.955, -0.12));
  g.add(box(0.5, 0.03, 0.3, 0x7fc8f8, 0, 0.965, -0.12));
  g.add(cyl(0.03, 0.42, 0x8a949e, 0, 0.97, -0.38, 8));
  const spout = box(0.05, 0.05, 0.22, 0x8a949e, 0, 1.36, -0.28);
  g.add(spout);
  // escurridor arriba con platos parados
  g.add(box(len - 0.1, 0.05, 0.08, 0x8a949e, 0, 1.62, -0.38));
  for (let i = 0; i < 6; i++) {
    const p = cyl(0.14, 0.025, 0xffffff, -len / 2 + 0.25 + i * ((len - 0.5) / 5), 1.5, -0.38, 12);
    p.rotation.x = Math.PI / 2;
    g.add(p);
  }
  // cartelito
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const x = c.getContext('2d')!;
  x.fillStyle = '#1f6fb2';
  x.fillRect(0, 0, 256, 64);
  x.fillStyle = '#fff';
  x.font = 'bold 34px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText('🍽 DISHES', 128, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.23), new THREE.MeshBasicMaterial({ map: tex }));
  sign.position.set(0, 1.9, 0.0);
  g.add(sign);
  shadowAll(g);
  return g;
}

/** Sombrilla de mesa (gajos de 2 colores). */
export function makeParasol(c1: number, c2: number) {
  const g = new THREE.Group();
  g.add(cyl(0.04, 2.1, 0xdddddd, 0, 0, 0, 6));
  const n = 8;
  for (let i = 0; i < n; i++) {
    const geo = new THREE.ConeGeometry(1.0, 0.45, n, 1, true, (i / n) * Math.PI * 2, (Math.PI * 2) / n);
    const m = new THREE.Mesh(geo, new THREE.MeshToonMaterial({ color: i % 2 ? c2 : c1, side: THREE.DoubleSide }));
    m.position.y = 2.1;
    m.castShadow = true;
    g.add(m);
  }
  g.add(cyl(0.06, 0.12, 0xdddddd, 0, 2.3, 0, 6));
  return g;
}
/** Guirnalda de lamparitas entre dos postes (a lo largo de x). */
export function makeStringLights(len: number) {
  const g = new THREE.Group();
  g.add(cyl(0.05, 2.6, 0x2b2b2b, -len / 2, 0, 0, 6), cyl(0.05, 2.6, 0x2b2b2b, len / 2, 0, 0, 6));
  const n = Math.max(4, Math.round(len / 0.6));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = -len / 2 + t * len;
    const y = 2.55 - Math.sin(t * Math.PI) * 0.35;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
    b.position.set(x, y, 0);
    g.add(b);
  }
  return g;
}
/** Maceta con flores. */
export function makeFlowerPot(color: number) {
  const g = new THREE.Group();
  g.add(box(0.7, 0.4, 0.35, 0x8a5a33, 0, 0, 0));
  g.add(box(0.62, 0.12, 0.28, 0x3f8f3a, 0, 0.4, 0));
  for (let i = 0; i < 5; i++) g.add(box(0.1, 0.1, 0.1, i % 2 ? color : 0xffffff, -0.25 + i * 0.125, 0.52, (i % 2) * 0.08 - 0.04));
  return g;
}
