// Personas de Kenney "Mini Characters" (+ empleado de "Mini Shop"), licencia CC0 (kenmini/LICENSE-kenney.txt).
// Todas comparten el mismo esqueleto: las animaciones (anims.glb) sirven para cualquiera.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ramp } from './models';
import anims from './kenmini/anims.glb?url';
import palette from './kenmini/colormap.png?url';
import paletteShop from './kenmini/colormap-shop.png?url';
import maleA from './kenmini/male-a.glb?url';
import maleB from './kenmini/male-b.glb?url';
import maleC from './kenmini/male-c.glb?url';
import maleD from './kenmini/male-d.glb?url';
import maleE from './kenmini/male-e.glb?url';
import maleF from './kenmini/male-f.glb?url';
import maleG from './kenmini/male-g.glb?url';
import femA from './kenmini/female-a.glb?url';
import femB from './kenmini/female-b.glb?url';
import femC from './kenmini/female-c.glb?url';
import femD from './kenmini/female-d.glb?url';
import femE from './kenmini/female-e.glb?url';
import femF from './kenmini/female-f.glb?url';
import worker from './kenmini/worker.glb?url';
import employee from './kenmini/employee.glb?url';


/** Carga un .glb (también si viene como data: URL, sin fetch: algunas páginas bloquean fetch de data:). */
export async function loadGLB(loader: GLTFLoader, url: string) {
  // los .glb de Kenney apuntan a Textures/colormap.png (archivo externo que no existe): usar la paleta empaquetada
  loader.manager.setURLModifier((u) => (/colormap\.png$/i.test(u) ? palette : u));
  if (url.startsWith('data:')) {
    const b64 = url.slice(url.indexOf(',') + 1);
    const bin = atob(b64);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return loader.parseAsync(buf.buffer, '');
  }
  return loader.loadAsync(url);
}

/** Textura de paleta cargada con <img> (no usa fetch). */
const texCache = new Map<string, THREE.Texture>();
export function paletteTex(url: string) {
  let t = texCache.get(url);
  if (!t) {
    t = new THREE.TextureLoader().load(url);
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.magFilter = THREE.NearestFilter;
    texCache.set(url, t);
  }
  return t;
}

const FILES: Record<string, string> = { maleA, maleB, maleC, maleD, maleE, maleF, maleG, femA, femB, femC, femD, femE, femF, worker, employee };
/** Clientes (variedad). */
export const CUSTOMERS = ['maleA', 'maleB', 'maleC', 'maleD', 'maleE', 'maleF', 'maleG', 'femA', 'femB', 'femC', 'femD', 'femE', 'femF'];
const models = new Map<string, THREE.Object3D>();
let clips: THREE.AnimationClip[] = [];

export async function preload(): Promise<void> {
  const loader = new GLTFLoader();
  const toon = new Map<THREE.Texture, THREE.MeshToonMaterial>();
  await Promise.all([
    loadGLB(loader, anims).then((g) => (clips = g.animations)).catch(() => {}),
    ...Object.entries(FILES).map(async ([id, url]) => {
      try {
        const g = await loadGLB(loader, url);
        g.scene.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (!m.isMesh) return;
          const map = paletteTex(id === 'employee' ? paletteShop : palette);
          let tm = toon.get(map);
          if (!tm) {
            tm = new THREE.MeshToonMaterial({ map, gradientMap: ramp() });
            toon.set(map, tm);
          }
          m.material = tm;
          m.castShadow = true;
          m.receiveShadow = false;
          m.frustumCulled = false;
        });
        models.set(id, g.scene);
      } catch {
        /* sin ese modelo */
      }
    }),
  ]);
}

export const ready = () => clips.length > 0 && models.size > 0;

export interface Rig {
  root: THREE.Object3D;
  mixer: THREE.AnimationMixer;
  actions: Record<string, THREE.AnimationAction>;
  head: THREE.Object3D | null;
}

/** Copia animable de un personaje (null si no cargaron). */
export function make(id: string, height: number): Rig | null {
  const src = models.get(id) ?? models.get(CUSTOMERS[0]);
  if (!src || !clips.length) return null;
  const root = skClone(src);
  root.scale.setScalar(height / 0.67);
  const mixer = new THREE.AnimationMixer(root);
  const actions: Record<string, THREE.AnimationAction> = {};
  for (const c of clips) actions[c.name] = mixer.clipAction(c);
  actions.idle?.play();
  mixer.update(0.01);
  return { root, mixer, actions, head: root.getObjectByName('head') ?? null };
}
