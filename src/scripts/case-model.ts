// Case model: the Case modelled in Blender, loaded from its GLB. It gives the Cascade scene
// the Case's parts, each a geometry already in its place in the closed Case, the name of the
// material it is made of, where it is drawn and whether it turns with the lid. The materials
// themselves are the scene's.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// What a part of the Case is made of, as the model names it. The loader takes no other name.
// The two prints are each Case's own: its Cover and its Back cover.
const PRINT_MATERIALS = ['portada', 'contraportada'] as const;
// The rest are the same in every Case.
const SHARED_MATERIALS = [
  'plastico_transparente',
  'plastico_negro',
  'papel',
  // The Disc: its Disc face, its Clear ring, its edge with the rim round the Disc face, and
  // its underside.
  'cd_cara_vista',
  'cd_anillo_transparente',
  'cd_canto',
  'cd_cara_lectura',
] as const;
export type SharedMaterial = (typeof SHARED_MATERIALS)[number];
export type CaseMaterial = SharedMaterial | (typeof PRINT_MATERIALS)[number];

const isOneOf = <Name extends string>(names: readonly Name[], name: string): name is Name =>
  (names as readonly string[]).includes(name);

interface PartPlace {
  /** Centred on the closed Case, front towards +Z, in scene units. */
  geometry: THREE.BufferGeometry;
  /** Whether the part turns about the hinge with the lid. */
  hinged: boolean;
}
/**
 * `drawnIn` says which Cases draw the part. The interior (the detailed tray, the hub and the
 * Disc) is only the Held Case's, and carries no print; a Case in the Cascade draws a plain tray
 * in its place.
 */
type CasePart = PartPlace &
  ({ drawnIn: 'every' | 'cascade'; material: CaseMaterial } | { drawnIn: 'held'; material: SharedMaterial });

export interface CaseModel {
  parts: CasePart[];
  /** A point on the hinge's axis, which runs vertically (along Y), in scene units. */
  hinge: THREE.Vector3;
}

const ADDRESS = `${import.meta.env.BASE_URL}models/case.glb`;
// The model is at real scale, in metres. A Case is 1.426 x 1.304 x 0.174 scene units.
const SCENE_UNITS_PER_METRE = 10;
// The model's nodes. A part belongs to the nearest of these above it, or is one of them.
const HINGE = 'bisagra';
const INTERIOR = ['bandeja_cd', 'reten_central', 'cd'];
const PLAIN_TRAY = 'bandeja_cd_simple';

/**
 * Fetches the GLB. Rejects if it cannot be fetched or read, or if a part is made of a material
 * the scene has none for.
 */
export async function loadCaseModel(): Promise<CaseModel> {
  const { scene } = await new GLTFLoader().loadAsync(ADDRESS);
  scene.scale.setScalar(SCENE_UNITS_PER_METRE);
  scene.updateMatrixWorld(true);
  const parts: CasePart[] = [];
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const under = (names: string[]) => {
      for (let node: THREE.Object3D | null = object; node; node = node.parent) {
        if (names.includes(node.name)) return true;
      }
      return false;
    };
    // A mesh with several materials has no one name, and is not expected either.
    const material = String(object.material.name);
    const place: PartPlace = {
      geometry: object.geometry.clone().applyMatrix4(object.matrixWorld),
      hinged: under([HINGE]),
    };
    if (under(INTERIOR)) {
      if (!isOneOf(SHARED_MATERIALS, material)) {
        throw new Error(`Case model: "${object.name}", in the interior, is made of "${material}", which is not one of ${SHARED_MATERIALS.join(', ')}`);
      }
      parts.push({ ...place, material, drawnIn: 'held' });
    } else {
      if (!isOneOf(SHARED_MATERIALS, material) && !isOneOf(PRINT_MATERIALS, material)) {
        throw new Error(`Case model: "${object.name}" is made of "${material}", which is not one of ${[...SHARED_MATERIALS, ...PRINT_MATERIALS].join(', ')}`);
      }
      parts.push({ ...place, material, drawnIn: under([PLAIN_TRAY]) ? 'cascade' : 'every' });
    }
  });
  const hinge = scene.getObjectByName(HINGE);
  if (!parts.length || !hinge) throw new Error(`Case model: ${ADDRESS} has no parts or no hinge`);
  return { parts, hinge: hinge.getWorldPosition(new THREE.Vector3()) };
}
