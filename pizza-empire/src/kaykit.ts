// Modelos 3D gratis de KayKit (Kay Lousberg, licencia CC0, ver kaykit/LICENSE-kaykit.txt):
// Restaurant Bits, Furniture Bits y City Builder Bits. Se cargan al arrancar; si fallan, se usan los de código.
import * as THREE from 'three';
import { ramp } from './models';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { loadGLB } from './kenmini';
import rest from './kaykit/restaurant.glb?url';
import furn from './kaykit/furniture.glb?url';
import city from './kaykit/city.glb?url';
import restTex from './kaykit/rest.png?url';
import furnTex from './kaykit/furn.png?url';
import cityTex from './kaykit/city.png?url';
import { paletteTex } from './kenmini';
const TEX: Record<string, string> = { rest: restTex, furn: furnTex, city: cityTex };

const cache = new Map<string, THREE.Object3D>();
/** Un material toon por paquete (misma textura): así se pueden fusionar en un solo dibujo. */
const mats = new Map<string, THREE.MeshToonMaterial>();

export async function preload(): Promise<void> {
  const loader = new GLTFLoader();
  await Promise.all(
    Object.entries({ rest, furn, city }).map(async ([pack, url]) => {
      try {
        const g = await loadGLB(loader, url);
        for (const sc of g.scenes) {
          const root = sc.children[0];
          if (!root) continue;
          root.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            const key = pack;
            let tm = mats.get(key);
            if (!tm) {
              tm = new THREE.MeshToonMaterial({ map: paletteTex(TEX[pack]), gradientMap: ramp() });
              tm.userData.shared = true;
              mats.set(key, tm);
            }
            m.material = tm;
            m.castShadow = true;
            m.receiveShadow = true;
          });
          cache.set(root.name, root);
        }
      } catch {
        /* sin paquete: se usan los modelos de código */
      }
    }),
  );
}

export const has = (name: string) => cache.has(name);

/**
 * Copia del modelo, escalada para que su lado más largo en planta (x o z) mida `size`
 * (o con escala fija si se pasa `scale`), apoyada en el piso y centrada.
 */
export function get(name: string, size: number, opts: { scale?: number; center?: boolean } = {}): THREE.Group | null {
  const src = cache.get(name);
  if (!src) return null;
  const inner = src.clone(true);
  inner.position.set(0, 0, 0);
  inner.rotation.set(0, 0, 0);
  // la escala del nodo raíz se conserva (ahí va la descompresión de los modelos cuantizados)
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const sz = box.getSize(new THREE.Vector3());
  const s = opts.scale ?? size / Math.max(sz.x, sz.z, 0.001);
  const c = box.getCenter(new THREE.Vector3());
  inner.position.set(opts.center === false ? 0 : -c.x, -box.min.y, opts.center === false ? 0 : -c.z);
  const mid = new THREE.Group();
  mid.scale.setScalar(s);
  mid.add(inner);
  const g = new THREE.Group();
  g.add(mid);
  g.userData.static = true;
  mid.userData.static = true;
  inner.userData.static = true;
  inner.traverse((o) => (o.userData.static = true));
  return g;
}
