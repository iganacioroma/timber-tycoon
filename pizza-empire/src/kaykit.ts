// Modelos 3D gratis de KayKit (Kay Lousberg, licencia CC0, ver kaykit/LICENSE-kaykit.txt):
// Restaurant Bits, Furniture Bits y City Builder Bits. Se cargan al arrancar; si fallan, se usan los de código.
import * as THREE from 'three';
import { ramp } from './models';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import rest from './kaykit/restaurant.glb?url';
import furn from './kaykit/furniture.glb?url';
import city from './kaykit/city.glb?url';

const cache = new Map<string, THREE.Object3D>();
/** Un material toon por paquete (misma textura): así se pueden fusionar en un solo dibujo. */
const mats = new Map<string, THREE.MeshToonMaterial>();

export async function preload(): Promise<void> {
  const loader = new GLTFLoader();
  await Promise.all(
    Object.entries({ rest, furn, city }).map(async ([pack, url]) => {
      try {
        const g = await loader.loadAsync(url);
        for (const sc of g.scenes) {
          const root = sc.children[0];
          if (!root) continue;
          root.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            const old = m.material as THREE.MeshStandardMaterial;
            const key = pack + (old.map ? old.map.uuid : old.color.getHexString());
            let tm = mats.get(key);
            if (!tm) {
              tm = new THREE.MeshToonMaterial({ map: old.map, color: old.map ? 0xffffff : old.color, gradientMap: ramp() });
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
  inner.scale.set(1, 1, 1);
  inner.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(inner);
  const sz = box.getSize(new THREE.Vector3());
  const s = opts.scale ?? size / Math.max(sz.x, sz.z, 0.001);
  inner.scale.setScalar(s);
  const c = box.getCenter(new THREE.Vector3());
  inner.position.set(opts.center === false ? 0 : -c.x * s, -box.min.y * s, opts.center === false ? 0 : -c.z * s);
  const g = new THREE.Group();
  g.add(inner);
  g.userData.static = true;
  inner.userData.static = true;
  inner.traverse((o) => (o.userData.static = true));
  return g;
}
