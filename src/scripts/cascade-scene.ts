// Cascade scene: everything 3D in Journey. It is given a stage element, the composed Covers
// and the scene settings, draws the Cases at a progress through the Cascade, and tells which
// Case is under a point. It knows nothing about scrolling, content or the details card.

import * as THREE from 'three';
import { MOBILE_QUERY, type CascadeSettings } from './cascade-settings';

export interface CascadeScene {
  /** Brings the Cascade to `progress`: 0 puts the first Case at the front, 1 the second, and so on. */
  show(progress: number): void;
  /** The index of the Case drawn under a point of the viewport, or null where there is none. */
  caseAt(clientX: number, clientY: number): number | null;
  dispose(): void;
}

// A Case before `size`: 142 x 125 x 10 mm, in scene units.
const WIDTH = 1.42;
const HEIGHT = 1.25;
const DEPTH = 0.1;
// The hinge strip, about a tenth of the width, and its grip ridges.
const STRIP = 0.15;
const RIDGES = 34;
const RIDGE_INSET = 0.1;
// Front to back: the glass lid over the Cover, on the back tray.
const LID_DEPTH = 0.058;
const TRAY_DEPTH = 0.04;
// The Cover sits just inside the glass's edges, and just behind the glass.
const COVER_INSET = 0.02;
const COVER_Z = -0.006;

const MAX_PIXEL_RATIO = 2;
// How fast the Cascade catches up with the progress it was asked to show, per second.
const CATCH_UP = 6;
// Closer to the progress asked for than this, the Cascade has arrived and stops drawing.
const SETTLED = 0.001;
// A Case that has been passed is hidden once the next one is nearer the front than it is.
const PASSED_AT = -0.5;

/** A studio to reflect: dark walls with thin slanted light bars, so flat glass shows bars that move as the Case moves. */
function studioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0b0c0d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  // Thin and close together: one Case only spans a few degrees of the reflection.
  const widths = [46, 8, 20, 6, 60, 12, 28, 6, 36, 10, 16, 6];
  const bars = 36;
  for (let i = 0; i < bars; i++) {
    ctx.save();
    ctx.translate((i / bars) * canvas.width + 10, canvas.height / 2);
    ctx.rotate(i % 3 ? 0.3 : -0.2);
    ctx.fillRect(0, -360, widths[i % widths.length], 700);
    ctx.restore();
  }
  const studio = new THREE.CanvasTexture(canvas);
  studio.colorSpace = THREE.SRGBColorSpace;
  studio.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(studio).texture;
  pmrem.dispose();
  studio.dispose();
  return environment;
}

/** Throws if the browser cannot draw 3D. */
export function createCascadeScene(
  stage: HTMLElement,
  covers: HTMLCanvasElement[],
  settings: CascadeSettings,
): CascadeScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  // The stage's own colour field, so the canvas has no visible edge.
  scene.background = new THREE.Color(getComputedStyle(stage).backgroundColor);
  scene.environment = studioEnvironment(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-2, 3, 4);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.5));
  const camera = new THREE.PerspectiveCamera();

  // The "sheen" materials: matte plastic, and glass that draws only its reflections,
  // added on top of the Cover behind it. The Cover is unlit, so its colours are exact.
  const plastic = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.8 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: 0.02,
    ior: 2.1,
    envMapIntensity: 2.5,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const stripX = -WIDTH / 2 + STRIP / 2;
  const tray = new THREE.BoxGeometry(WIDTH, HEIGHT, TRAY_DEPTH);
  const strip = new THREE.BoxGeometry(STRIP, HEIGHT, DEPTH);
  const ridge = new THREE.BoxGeometry(STRIP * 0.62, 0.012, 0.008);
  const sheet = new THREE.PlaneGeometry(WIDTH - STRIP - COVER_INSET, HEIGHT - COVER_INSET);
  const lid = new THREE.BoxGeometry(WIDTH - STRIP, HEIGHT, LID_DEPTH);
  const disposables: { dispose(): void }[] = [plastic, glass, tray, strip, ridge, sheet, lid, scene.environment];

  const cases = covers.map((cover) => {
    const group = new THREE.Group();
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      group.add(mesh);
    };
    add(tray, plastic, 0, 0, (TRAY_DEPTH - DEPTH) / 2);
    add(strip, plastic, stripX, 0, 0);
    for (let i = 0; i < RIDGES; i++) {
      const y = -HEIGHT / 2 + RIDGE_INSET + i * ((HEIGHT - RIDGE_INSET * 2) / (RIDGES - 1));
      add(ridge, plastic, stripX, y, DEPTH / 2 + 0.003);
    }
    const map = new THREE.CanvasTexture(cover);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    const print = new THREE.MeshBasicMaterial({ map });
    disposables.push(map, print);
    add(sheet, print, STRIP / 2, 0, COVER_Z);
    add(lid, glass, STRIP / 2, 0, (DEPTH - LID_DEPTH) / 2);
    scene.add(group);
    return group;
  });

  const raycaster = new THREE.Raycaster();
  const mobile = matchMedia(MOBILE_QUERY);
  let target = 0;
  // Unset until the first `show`, which is drawn as it is rather than animated to.
  let progress: number | undefined;
  // Nothing is drawn while the stage is off screen.
  let visible = false;

  function draw() {
    if (!visible) return;
    const current = mobile.matches ? settings.mobile : settings.desktop;
    camera.position.set(current.camera.posX, current.camera.posY, current.camera.dolly);
    camera.fov = current.camera.fov;
    camera.updateProjectionMatrix();

    const { right, rise, depth } = current.cascade;
    const { yaw, roll, size } = current.case;
    cases.forEach((group, i) => {
      // How many steps behind the front this Case stands; negative once it has been passed.
      const behind = i - (progress ?? target);
      group.visible = behind > PASSED_AT;
      group.position.set(behind * right, behind * rise, -behind * depth);
      group.rotation.set(0, THREE.MathUtils.degToRad(yaw), THREE.MathUtils.degToRad(roll));
      group.scale.setScalar(size);
    });
    renderer.render(scene, camera);
  }

  // Frames run only while the stage is on screen and the Cascade is still catching up.
  let frame = 0;
  let last = 0;
  function tick(now: number) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    progress = progress ?? target;
    progress += (target - progress) * Math.min(1, dt * CATCH_UP);
    if (Math.abs(target - progress) < SETTLED) progress = target;
    draw();
    wake();
  }
  function wake() {
    if (frame || !visible || progress === target) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    draw();
  }

  const onScreen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    draw();
    wake();
  });
  onScreen.observe(stage);
  const resized = new ResizeObserver(resize);
  resized.observe(stage);
  // Crossing the mobile width swaps the settings in use.
  mobile.addEventListener('change', draw);
  // Last, so a scene that failed to build leaves no canvas behind.
  stage.prepend(canvas);

  return {
    show(next) {
      target = next;
      if (progress === undefined) {
        progress = next;
        draw();
      }
      wake();
    },
    caseAt(clientX, clientY) {
      // The Cases stand where the last frame drew them.
      const box = canvas.getBoundingClientRect();
      if (!visible || !box.width || !box.height) return null;
      const point = new THREE.Vector2(
        ((clientX - box.left) / box.width) * 2 - 1,
        1 - ((clientY - box.top) / box.height) * 2,
      );
      raycaster.setFromCamera(point, camera);
      // The nearest Case wins; one that has been passed is not there to be pressed.
      const shown = cases.filter((group) => group.visible);
      const hit = raycaster.intersectObjects(shown)[0];
      const index = hit ? cases.indexOf(hit.object.parent as THREE.Group) : -1;
      return index < 0 ? null : index;
    },
    dispose() {
      cancelAnimationFrame(frame);
      onScreen.disconnect();
      resized.disconnect();
      mobile.removeEventListener('change', draw);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
