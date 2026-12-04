/**
 * Escenas 3D armadas solo para las portadas de CrazyGames (no es parte del juego).
 * Uso: npm run dev y abrir /tools/covers/cover.html?v=a&w=1920&h=1080
 * Variantes: a = leñador héroe, b = lluvia de plata, c = imperio que crece.
 */
import * as THREE from 'three';
import { box, cyl, mat, C, makeLog, makeTreeKind, makeMill, makeTruck, makeYard, makeWorker, makeTool, makePlank, makeCrane, makeContainer } from '../../src/three/models';

const q = new URLSearchParams(location.search);
const V = q.get('v') || 'a';
const W = +(q.get('w') || 1920);
const H = +(q.get('h') || 1080);
const aspect = W / H;
const shape = aspect > 1.3 ? 'wide' : aspect < 0.8 ? 'tall' : 'square';

const stage = document.getElementById('stage')!;
stage.style.width = W + 'px';
stage.style.height = H + 'px';

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio || 1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.insertBefore(renderer.domElement, document.getElementById('title'));

const scene = new THREE.Scene();
const rand = (() => {
  let s = 7;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
})();

// ---------- Piezas propias de portada ----------
const GOLD = 0xffc81f;
const GOLD_DARK = 0xe39a00;
const gm = (c: number, e: number) => new THREE.MeshLambertMaterial({ color: c, emissive: e, flatShading: true });
const M_RIM = gm(GOLD_DARK, 0x5a3800), M_FACE = gm(GOLD, 0x6a4a00), M_MARK = gm(0xfff3b0, 0x6a5a20);
function coin(r = 0.38) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.22, 18), M_RIM);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, r * 0.26, 18), M_FACE);
  const mark = new THREE.Mesh(new THREE.BoxGeometry(r * 0.5, r * 0.28, r * 0.18), M_MARK);
  g.add(rim, face, mark);
  g.traverse((c) => ((c as THREE.Mesh).castShadow = true));
  return g;
}
function cash() {
  const g = new THREE.Group();
  g.add(box(0.9, 0.28, 0.45, 0x3fbf5a), box(0.92, 0.29, 0.12, 0xf3f0d8));
  return g;
}

/** Leñador protagonista: barba, sonrisa, camisa a cuadros, motosierra. */
function hero(opts: { armsUp?: boolean; tool?: 'saw' | 'axe'; scale?: number } = {}) {
  const g = new THREE.Group();
  const shirt = 0xe0302a;
  const dark = 0x8c1a16;
  // piernas y botas
  for (const sx of [-1, 1]) {
    g.add(box(0.24, 0.42, 0.26, 0x2b4a7a, sx * 0.15, 0.12, 0));
    g.add(box(0.28, 0.16, 0.36, 0x4a2c14, sx * 0.15, 0, 0.04));
  }
  // torso a cuadros
  const torso = new THREE.Group();
  torso.add(box(0.68, 0.64, 0.42, shirt, 0, 0.52, 0));
  for (const y of [0.62, 0.86]) torso.add(box(0.69, 0.07, 0.43, dark, 0, y, 0));
  for (const x of [-0.17, 0.17]) torso.add(box(0.07, 0.64, 0.43, dark, x, 0.52, 0));
  torso.add(box(0.7, 0.08, 0.44, 0x5a3a1b, 0, 0.56, 0)); // cinturón
  torso.add(box(0.12, 0.1, 0.02, GOLD, 0, 0.555, 0.225));
  // tiradores
  for (const x of [-0.2, 0.2]) torso.add(box(0.07, 0.6, 0.44, 0x2b4a7a, x, 0.6, 0));
  g.add(torso);
  // brazos
  const arms: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const a = new THREE.Group();
    a.position.set(sx * 0.42, 1.08, 0);
    a.add(box(0.2, 0.5, 0.2, shirt, 0, -0.5, 0));
    a.add(box(0.21, 0.06, 0.21, dark, 0, -0.3, 0));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(C.skin));
    hand.position.y = -0.56;
    a.add(hand);
    if (opts.armsUp) a.rotation.z = sx * 2.6;
    g.add(a);
    arms.push(a);
  }
  // cabeza
  const head = new THREE.Group();
  head.position.y = 1.4;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(C.skin));
  head.add(skull);
  // barba
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 8, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), mat(0x7a3e14));
  beard.position.set(0, -0.02, 0.03);
  beard.scale.set(1.05, 1.15, 1.05);
  head.add(beard);
  // boca abierta sonriendo
  const mouth = box(0.2, 0.09, 0.04, 0x3a0f0a, 0, -0.13, 0.31);
  head.add(mouth, box(0.17, 0.035, 0.045, 0xffffff, 0, -0.085, 0.315));
  // ojos y cejas
  for (const sx of [-1, 1]) {
    head.add(box(0.08, 0.1, 0.03, 0x1b1b1b, sx * 0.1, 0.03, 0.28));
    head.add(box(0.03, 0.03, 0.02, 0xffffff, sx * 0.1 + 0.015, 0.06, 0.3));
    const brow = box(0.12, 0.035, 0.03, 0x5a2a0a, sx * 0.1, 0.12, 0.28);
    brow.rotation.z = -sx * 0.25;
    head.add(brow);
  }
  head.add(box(0.07, 0.07, 0.06, 0xe8a882, 0, -0.03, 0.31)); // nariz
  // gorro de lana a cuadros
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf2c230));
  cap.position.y = 0.16;
  head.add(cap, box(0.64, 0.1, 0.64, 0xd99b00, 0, 0.13, 0));
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0xfff4c8));
  pom.position.y = 0.5;
  head.add(pom);
  g.add(head);
  // herramienta en la mano derecha
  if (opts.tool) {
    const t = opts.tool === 'saw' ? makeTool(2) : makeTool(1);
    const holder = new THREE.Group();
    holder.position.set(0, -0.56, 0);
    t.scale.setScalar(1.5);
    if (opts.tool === 'saw') {
      t.rotation.set(-1.9, 0, 0); // hoja hacia arriba
      t.position.set(0, 0.0, 0.05);
    } else {
      t.rotation.set(Math.PI, 0, 0);
    }
    holder.add(t);
    arms[1].add(holder);
  }
  g.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) (c as THREE.Mesh).castShadow = true;
  });
  g.scale.setScalar(opts.scale ?? 1);
  return { group: g, arms, head };
}

function logPile(rows: number, len = 2.2) {
  const g = new THREE.Group();
  const r = 0.34;
  for (let row = 0; row < rows; row++) {
    const n = rows - row;
    for (let i = 0; i < n; i++) {
      const l = makeLog(len);
      l.scale.set(1, 2, 2);
      l.rotation.y = Math.PI / 2;
      l.position.set((i - (n - 1) / 2) * r * 2, r + row * r * 1.75, (rand() - 0.5) * 0.15);
      l.traverse((c) => ((c as THREE.Mesh).castShadow = true));
      g.add(l);
    }
  }
  return g;
}
function plankStack(n: number) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const p = makePlank();
    p.position.y = i * 0.11;
    p.rotation.y = (i % 2) * 0.05;
    g.add(p);
  }
  return g;
}
function tree(x: number, z: number, s: number, kind: 'pine' | 'oak' = 'pine') {
  const t = makeTreeKind(kind as never, s, kind === 'pine' ? 0x2e9a4a : 0x4fb848, kind === 'pine' ? 0x45c260 : 0x6fd35a);
  t.group.position.set(x, 0, z);
  t.group.rotation.y = rand() * 6;
  scene.add(t.group);
  return t;
}
function coinRain(n: number, cx: number, cy: number, cz: number, sx: number, sy: number, sz: number, r = 0.38, avoid?: (p: THREE.Vector3) => boolean) {
  for (let i = 0; i < n; i++) {
    const c = coin(r);
    c.position.set(cx + (rand() - 0.5) * sx, cy + (rand() - 0.5) * sy, cz + (rand() - 0.5) * sz);
    if (avoid && avoid(c.position)) continue;
    c.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    scene.add(c);
  }
}
function coinHeap(radius: number, height: number, count: number, x = 0, z = 0) {
  const g = new THREE.Group();
  // núcleo dorado para que no se vean huecos
  const core = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.95, height * 0.95, 14), gm(0xf5b400, 0x5a3800));
  core.position.y = (height * 0.95) / 2;
  g.add(core);
  for (let i = 0; i < count; i++) {
    const t = Math.sqrt(rand());
    const ang = rand() * Math.PI * 2;
    const rr = t * radius;
    const y = height * (1 - rr / radius) + 0.05;
    const c = coin(0.3);
    c.position.set(Math.cos(ang) * rr, y, Math.sin(ang) * rr);
    c.rotation.set((rand() - 0.5) * 1.4, rand() * 3, (rand() - 0.5) * 1.4);
    g.add(c);
  }
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}

function ground(color = 0x6cc644, r = 120) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), mat(color));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  scene.add(m);
}
function lights(warm = false) {
  scene.add(new THREE.HemisphereLight(warm ? 0xfff0d0 : 0xdff3ff, 0x5a7a30, warm ? 1.25 : 1.35));
  const sun = new THREE.DirectionalLight(warm ? 0xffe2b0 : 0xffffff, warm ? 2.4 : 2.2);
  sun.position.set(8, 18, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  const s = sun.shadow.camera as THREE.OrthographicCamera;
  s.left = -25; s.right = 25; s.top = 25; s.bottom = -25; s.far = 80;
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  // luz de borde para que el personaje se despegue del fondo
  const rim = new THREE.DirectionalLight(warm ? 0xffd080 : 0xbfe6ff, 1.1);
  rim.position.set(-10, 8, -10);
  scene.add(rim);
}
function sky(top: string, mid: string, bottom: string) {
  (document.getElementById('sky') as HTMLElement).style.background = `linear-gradient(${top} 0%, ${mid} 55%, ${bottom} 100%)`;
}

// ---------- Título ----------
type TitleCfg = { size: number; top: number; left?: number; width?: number; rot?: number };
function title(cfg: TitleCfg) {
  const t = document.getElementById('title')!;
  t.style.fontSize = cfg.size + 'px';
  t.style.top = cfg.top + 'px';
  t.style.setProperty('--stroke', Math.round(cfg.size * 0.2) + 'px');
  t.style.setProperty('--drop', Math.round(cfg.size * 0.09) + 'px');
  if (cfg.left !== undefined) {
    t.style.left = cfg.left + 'px';
    t.style.right = 'auto';
    t.style.width = (cfg.width ?? W) + 'px';
  }
  t.style.transform = `rotate(${cfg.rot ?? -3}deg)`;
}

// ---------- Cámara ----------
const camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 400);
function cam(pos: [number, number, number], look: [number, number, number], fov = 35) {
  camera.fov = fov;
  camera.position.set(...pos);
  camera.lookAt(...look);
  camera.updateProjectionMatrix();
}

// ======================= VARIANTE A: leñador héroe =======================
function variantA() {
  sky('#3aa0ff', '#8fd3ff', '#d9f4ff');
  lights();
  ground(0x63c23e);
  const h = hero({ tool: 'axe' });
  h.arms[1].rotation.set(-0.2, 0, 2.5); // hacha en alto
  h.arms[0].rotation.set(-0.5, 0, -0.35);
  h.group.rotation.y = 0.25;
  h.head.rotation.set(-0.08, -0.1, 0.05);
  scene.add(h.group);
  // montaña de troncos detrás
  const p1 = logPile(6, 2.6);
  p1.position.set(2.6, 0, -3.2);
  p1.rotation.y = -0.35;
  scene.add(p1);
  const p2 = logPile(4, 2.4);
  p2.position.set(-2.8, 0, -2.6);
  p2.rotation.y = 0.4;
  scene.add(p2);
  // tronco caído delante cortado
  const fl = makeLog(2.2);
  fl.scale.set(1, 2.2, 2.2);
  fl.position.set(-0.9, 0.38, 1.2);
  fl.rotation.y = 0.5;
  scene.add(fl);
  // aserrín volando y monedas
  for (let i = 0; i < 40; i++) {
    const c = box(0.07, 0.07, 0.07, C.woodEnd, 0, 0, 0);
    c.position.set(0.9 + (rand() - 0.4) * 1.4, 2.0 + rand() * 1.4, 0.3 + (rand() - 0.5) * 1.2);
    c.rotation.set(rand() * 3, rand() * 3, 0);
    scene.add(c);
  }
  // pilas de plata y billetes al costado
  coinHeap(1.1, 0.9, 70, -1.8, 0.4);
  for (let i = 0; i < 4; i++) {
    const c = cash();
    c.position.set(-2.4 + (i % 2) * 0.5, 0.14 + Math.floor(i / 2) * 0.29, 1.3 + (i % 2) * 0.1);
    c.rotation.y = 0.2 + i * 0.1;
    scene.add(c);
  }
  coinRain(18, 0.2, 3.3, -0.6, 6.5, 2.2, 2.5, 0.32);
  // fábrica a lo lejos y bosque
  const mill = makeMill(4).group;
  mill.position.set(9, 0, -13);
  mill.rotation.y = -0.5;
  scene.add(mill);
  for (let i = 0; i < 26; i++) {
    const a = rand() * Math.PI * 2;
    const d = 9 + rand() * 14;
    const x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 3;
    if (x > 4 && x < 14 && z < -9) continue;
    tree(x, z, 1.4 + rand() * 1.4, rand() > 0.3 ? 'pine' : 'oak');
  }
  tree(-4.6, -0.5, 2.1);
  tree(5.2, 0.2, 1.9);
  h.group.scale.setScalar(1.7);
  if (shape === 'wide') {
    h.group.position.set(-1.2, 0, 1.2);
    cam([-1.2, 1.5, 7.6], [1.5, 2.1, 0], 38);
    title({ size: 230, top: 95, left: 1000, width: 900, rot: -4 });
  } else if (shape === 'tall') {
    h.group.position.set(-0.2, 0, 1.0);
    cam([0.2, 1.2, 8.4], [0.2, 2.6, 0], 42);
    title({ size: 160, top: 50, rot: -4 });
  } else {
    h.group.position.set(-0.4, 0, 1.0);
    cam([0.2, 1.3, 7.8], [0.4, 2.75, 0], 40);
    title({ size: 150, top: 24, rot: -4 });
  }
}

// ======================= VARIANTE B: lluvia de plata =======================
function variantB() {
  sky('#ff8a1f', '#ffc44d', '#fff0b8');
  (document.getElementById('rays') as HTMLElement).style.top = '62%';
  lights(true);
  ground(0x7acb3c);
  coinHeap(2.7, 1.5, 300, 0, 0);
  const h = hero({ armsUp: true, scale: 1.9 });
  h.group.position.set(0, 1.35, 0.25);
  h.group.rotation.y = 0.12;
  h.head.rotation.x = 0.12;
  scene.add(h.group);
  // billetes apilados alrededor
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 6; i++) {
      const c = cash();
      const bx = [-3.6, 3.4, 2.4][k], bz = [0.6, 0.3, 2.4][k];
      c.position.set(bx + (rand() - 0.5) * 0.1, 0.14 + i * 0.29, bz);
      c.rotation.y = rand() * 0.3;
      scene.add(c);
    }
  }
  // troncos y tablones de donde sale la plata
  const p = logPile(5, 2.4);
  p.position.set(-4.5, 0, -3.5);
  p.rotation.y = 0.5;
  scene.add(p);
  const ps = plankStack(10);
  ps.position.set(-2.6, 0, 2.6);
  ps.rotation.y = -0.4;
  scene.add(ps);
  const truck = makeTruck(2);
  const tg = truck.group;
  const tl = logPile(3, 4.2);
  tl.scale.setScalar(0.45);
  tl.rotation.y = Math.PI / 2;
  truck.cargo.add(tl);
  tg.position.set(6.5, 0, -4);
  tg.rotation.y = -0.9;
  scene.add(tg);
  coinRain(90, 0, 5.5, 0, 12, 6, 5, 0.36, (p) => Math.abs(p.x) < 1.6 && p.z > -1.5);
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2, d = 10 + rand() * 12;
    tree(Math.cos(a) * d, -Math.abs(Math.sin(a) * d) - 4, 1.4 + rand() * 1.2);
  }
  const mill = makeMill(5).group;
  mill.position.set(-9, 0, -12);
  mill.rotation.y = 0.5;
  scene.add(mill);
  if (shape === 'wide') {
    // héroe a la izquierda, título a la derecha
    cam([1.8, 3.6, 9.0], [2.6, 3.0, 0], 40);
    title({ size: 220, top: 110, left: 1000, width: 900, rot: -4 });
  } else if (shape === 'tall') {
    cam([0, 3.2, 9.5], [0, 3.3, 0], 44);
    title({ size: 160, top: 50, rot: -4 });
  } else {
    cam([0, 3.6, 9.6], [0, 3.6, 0], 42);
    title({ size: 135, top: 20, rot: -3 });
  }
}

// ======================= VARIANTE C: imperio que crece =======================
function variantC() {
  sky('#2d8cff', '#7cc8ff', '#c8eeff');
  lights();
  ground(0x5fbf3a);
  // camino de chico a grande: galpón → aserradero → fábrica gigante
  const steps: [number, number, number, number][] = [
    [1, -6.5, 3.5, 0.9],
    [2, -2.0, -1.5, 1.0],
    [5, 5.5, -8, 1.25],
  ];
  for (const [tier, x, z, s] of steps) {
    const m = makeMill(tier).group;
    m.position.set(x, 0, z);
    m.scale.setScalar(s);
    m.rotation.y = 0.55;
    scene.add(m);
  }
  // piso de hormigón de la planta
  const slab = box(16, 0.04, 9, C.concrete, 5.5, 0, -7);
  slab.rotation.y = 0.55;
  slab.castShadow = false;
  scene.add(slab);
  const yard = makeYard(5).group;
  yard.position.set(10.5, 0, -2.2);
  yard.rotation.y = 0.55;
  scene.add(yard);
  for (let i = 0; i < 4; i++) {
    const ps = plankStack(14);
    ps.position.set(9.3 + (i % 2) * 1.6, 0.06, -2.8 + Math.floor(i / 2) * 1.3);
    ps.rotation.y = 0.55;
    scene.add(ps);
  }
  // camiones cargados
  for (let i = 0; i < 3; i++) {
    const tr = makeTruck(3);
    const tg = tr.group;
    for (let k = 0; k < 2; k++) {
      const lp = logPile(3, 2.6);
      lp.scale.setScalar(0.42);
      lp.rotation.y = Math.PI / 2;
      lp.position.set(-1.6 + k * 3.1, 0, 0);
      tr.cargo.add(lp);
    }
    tg.position.set(1 + i * 2.6, 0, 3.0 + i * -1.6);
    tg.rotation.y = 0.55 + Math.PI / 2;
    scene.add(tg);
  }
  const crane = makeCrane();
  crane.position.set(14, 0, -10);
  scene.add(crane);
  for (let i = 0; i < 4; i++) {
    const ct = makeContainer([0xd9443a, 0x2f7dd1, 0x37b37e, 0xf2c230][i]);
    ct.position.set(15 + (i % 2) * 0.2, Math.floor(i / 2) * 1.2, -6 - (i % 2) * 2.6);
    ct.rotation.y = 0.55;
    scene.add(ct);
  }
  // leñador gigante en primer plano con hacha al hombro
  const h = hero({ tool: 'axe' });
  h.arms[1].rotation.set(0, 0, 2.9);
  h.arms[0].rotation.set(0, 0, -2.6);
  h.group.position.set(-3.2, 0, 7.6);
  h.group.rotation.y = 0.45;
  h.group.scale.setScalar(2.3);
  scene.add(h.group);
  // ayudantes trabajando
  for (let i = 0; i < 4; i++) {
    const w = makeWorker(0x2f7dd1, C.yellow);
    w.group.position.set(-4 + i * 1.8, 0, 1.5 - i * 0.8);
    w.group.rotation.y = 0.8;
    const l = logPile(2, 1.2);
    l.scale.setScalar(0.35);
    l.position.set(0, 0.4, -0.35);
    w.body.add(l);
    scene.add(w.group);
  }
  coinRain(22, 0, 7, -1, 18, 4, 6, 0.42);
  coinHeap(1.2, 1.0, 80, -0.6, 7.0);
  for (let i = 0; i < 30; i++) {
    const a = rand() * Math.PI * 2, d = 14 + rand() * 14;
    tree(Math.cos(a) * d - 4, -Math.abs(Math.sin(a) * d) - 2, 1.6 + rand() * 1.4);
  }
  for (let i = 0; i < 6; i++) tree(-10 + rand() * 3, -2 + i * 2.2, 1.4 + rand());
  if (shape === 'wide') {
    cam([-3, 6.5, 17], [3.5, 2.0, -2], 40);
    title({ size: 190, top: 40, left: 880, width: 1000, rot: -3 });
  } else if (shape === 'tall') {
    cam([-4.5, 7.5, 20], [0.5, 3.4, -1], 44);
    title({ size: 160, top: 60, rot: -4 });
  } else {
    cam([-4, 7, 18.5], [1.2, 2.8, -1], 42);
    title({ size: 140, top: 30, rot: -3 });
  }
}

({ a: variantA, b: variantB, c: variantC } as Record<string, () => void>)[V]();
document.fonts.ready.then(() => {
  renderer.render(scene, camera);
  (window as unknown as { __ready: boolean }).__ready = true;
});
