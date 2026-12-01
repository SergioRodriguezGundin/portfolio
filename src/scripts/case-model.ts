// Case model: the Case modelled in Blender, loaded from its GLB. It gives the Cascade scene
// the Case's parts, each a geometry already in its place in the Case, and the name of the
// material it is made of. The materials themselves are the scene's.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/** What a part of the Case is made of, as the model names it. */
export type CaseMaterial = 'plastico_transparente' | 'plastico_negro' | 'portada' | 'papel' | 'contraportada';

export interface CasePart {
  /** Centred on the closed Case, front towards +Z, in scene units. */
  geometry: THREE.BufferGeometry;
  material: CaseMaterial;
}

const ADDRESS = `${import.meta.env.BASE_URL}models/case.glb`;
// The model is at real scale, in metres. A Case is 1.426 x 1.304 x 0.174 scene units.
const SCENE_UNITS_PER_METRE = 10;

/** Fetches the GLB. Rejects if it cannot be fetched or read. */
export async function loadCaseModel(): Promise<CasePart[]> {
  const { scene } = await new GLTFLoader().loadAsync(ADDRESS);
  scene.scale.setScalar(SCENE_UNITS_PER_METRE);
  scene.updateMatrixWorld(true);
  const parts: CasePart[] = [];
  scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    parts.push({
      geometry: object.geometry.clone().applyMatrix4(object.matrixWorld),
      material: object.material.name,
    });
  });
  if (!parts.length) throw new Error(`Case model: ${ADDRESS} has no parts`);
  return parts;
}
