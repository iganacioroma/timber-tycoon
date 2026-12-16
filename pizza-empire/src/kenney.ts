// Modelos 3D gratis de Kenney (City Builder Starter Kit, licencia MIT, ver kenney/LICENSE-kenney.md).
// Se cargan una vez al arrancar; si fallan, el juego usa los modelos hechos en código.
import * as THREE from 'three';
import { ramp } from './models';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import colormap from './kenney/colormap.png?url';
import bA from './kenney/building-small-a.glb?url';
import bB from './kenney/building-small-b.glb?url';
import bC from './kenney/building-small-c.glb?url';
import bD from './kenney/building-small-d.glb?url';
import garage from './kenney/building-garage.glb?url';
import fountain from './kenney/pavement-fountain.glb?url';
import trees from './kenney/grass-trees-tall.glb?url';

const FILES = { bA, bB, bC, bD, garage, fountain, trees };
export type KenneyId = keyof typeof FILES;
export const BUILDINGS: KenneyId[] = ['bA', 'bB', 'bC', 'bD', 'garage'];

const cache = new Map<KenneyId, THREE.Object3D>();

export async function preload(): Promise<void> {
  const manager = new THREE.LoadingManager();
  manager.setURLModifier((u) => (u.endsWith('colormap.png') ? colormap : u));
  const loader = new GLTFLoader(manager);
  await Promise.all(
    (Object.keys(FILES) as KenneyId[]).map(async (id) => {
      try {
        const g = await loader.loadAsync(FILES[id]);
        g.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.isMesh) {
            const old = m.material as THREE.MeshStandardMaterial;
            m.material = new THREE.MeshToonMaterial({ map: old.map, color: old.color, gradientMap: ramp() });
            m.castShadow = true;
            m.receiveShadow = true;
          }
        });
        cache.set(id, g.scene);
      } catch {
        /* sin modelo: se usa el de código */
      }
    }),
  );
}

export const ready = (id: KenneyId) => cache.has(id);

// copia con el ancho pedido (en x) y la base apoyada en el piso
export function get(id: KenneyId, width: number): THREE.Object3D | null {
  const src = cache.get(id);
  if (!src) return null;
  const inner = src.clone(true);
  const box = new THREE.Box3().setFromObject(inner);
  const size = box.getSize(new THREE.Vector3());
  const s = width / Math.max(size.x, 0.001);
  inner.scale.setScalar(s);
  const c = box.getCenter(new THREE.Vector3());
  inner.position.set(-c.x * s, -box.min.y * s, -c.z * s);
  const g = new THREE.Group();
  g.add(inner);
  return g;
}
