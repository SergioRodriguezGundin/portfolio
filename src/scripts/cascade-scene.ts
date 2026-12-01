// Cascade scene: everything 3D in Journey. It is given a stage element, the Case model, each
// Case's composed print and the scene settings, draws the Cases at a progress through the Cascade, and tells which
// Case is under a point. The ambient motion is its own too: the Cascade tilts toward the
// cursor and the Cases float. It knows nothing about scrolling, content or the details card.

import * as THREE from 'three';
import type { CaseMaterial, CaseModel } from './case-model';
import { MOBILE_QUERY, type CascadeSettings } from './cascade-settings';

/** What is printed for one Case, composed. */
export interface CasePrint {
  cover: HTMLCanvasElement;
  /** The sheet with the Back cover and both Spines. */
  backCover: HTMLCanvasElement;
}

export interface CascadeScene {
  /** Brings the Cascade to `progress`: 0 puts the first Case at the front, 1 the second, and so on. */
  show(progress: number): void;
  /** The index of the Case drawn under a point of the viewport, or null where there is none. */
  caseAt(clientX: number, clientY: number): number | null;
  dispose(): void;
}

const MAX_PIXEL_RATIO = 2;
// How fast the Cascade catches up with the progress it was asked to show, per second.
const CATCH_UP = 6;
// Closer to where it is going than this, the Cascade's progress or its tilt has arrived.
const SETTLED = 0.001;
// With only the float left to draw, which is slow and small, this many frames a second are enough.
const RESTING_FRAME_RATE = 30;
// A Case that has been passed leaves past the camera: for each step past the front it slides
// this many Case sizes sideways and this far towards the camera. A whole step past, it is
// clear of the screen and hidden, so no passed Case is left standing at the edge of a wide one.
const EXIT_SIDEWAYS = 3.4;
const EXIT_TOWARDS_CAMERA = 0.5;
const PASSED_AT = -1;
// How fast the tilt catches up with the cursor, per second.
const TILT_CATCH_UP = 4;
// The float: radians per second, and how far each Case is out of step with the one before.
const FLOAT_SPEED = 0.9;
const FLOAT_OFFSET = 1.3;
// The Case's clear plastic: polystyrene, 1.2 mm thick, in scene units.
const GLASS_IOR = 1.58;
const GLASS_THICKNESS = 0.012;
// The studio's light bars are brighter than paper, as a real softbox is. The environment
// image tops out at white, so the glass reflects it this many times brighter.
const GLASS_STUDIO_BRIGHTNESS = 2.5;
// Whether the Cascade is smooth with physical glass is judged on the device, while the Cascade
// moves, by the median time of this many frames in a row. Longer than this many milliseconds
// is not smooth: on a 60 Hz screen, half the frames or more are missing their turn.
const JUDGED_FRAMES = 30;
const SMOOTH_FRAME = 25;
// The fallback glass is then tried over as many frames, and kept only if their median time is
// this fraction of the physical glass's or less. Where frames are slow for another reason, such
// as a browser that halves the frame rate to save battery, the physical glass comes back.
const WORTH_FALLING_BACK = 0.8;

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
  model: CaseModel,
  prints: CasePrint[],
  settings: CascadeSettings,
): CascadeScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  // What shows through glass is read from a picture of the scene without its glass, and the read
  // softens it by about a pixel of that picture. So the picture is always taken at the highest
  // pixel ratio, and on a screen with fewer pixels a Cover behind glass stays sharp.
  renderer.transmissionResolutionScale = MAX_PIXEL_RATIO / renderer.getPixelRatio();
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

  // Matte plastic and paper. The print is unlit, so the colours it sends to the glass are exact.
  const plastic = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.8 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.9 });
  // The Disc: plain silver on both faces, with no label.
  const silver = new THREE.MeshStandardMaterial({ color: 0xd8dadc, metalness: 1, roughness: 0.25 });
  // Physical glass: it transmits and refracts what is behind it, and it is colourless, so a
  // Cover is not tinted. Drawing it costs a second pass over everything that is not glass.
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0,
    transmission: 1,
    ior: GLASS_IOR,
    thickness: GLASS_THICKNESS,
    // The brightness only applies to an environment the material is given itself.
    envMap: scene.environment,
    envMapIntensity: GLASS_STUDIO_BRIGHTNESS,
  });
  // The fallback where the Cascade is not smooth with physical glass: glass that draws only
  // its reflections, added on top of what is behind it. It costs no second pass.
  const reflections = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: 0.02,
    ior: 2.1,
    envMapIntensity: 2.5,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shared: Record<Exclude<CaseMaterial, 'portada' | 'contraportada'>, THREE.Material> = {
    plastico_transparente: glass,
    plastico_negro: plastic,
    papel: paper,
    cd_etiqueta: silver,
    cd_cara_lectura: silver,
  };
  const disposables: { dispose(): void }[] = [plastic, paper, silver, glass, reflections, scene.environment];
  for (const part of model.parts) disposables.push(part.geometry);
  // A Case in the Cascade is closed: it has a plain tray and none of the interior.
  const closed = model.parts.filter((part) => part.drawnIn !== 'held');

  // The Cases stand in one group, which the cursor tilts as a whole. Every Case is drawn
  // from the model's geometries; only its print is its own.
  const cascade = new THREE.Group();
  scene.add(cascade);
  function printed(image: HTMLCanvasElement): THREE.Material {
    const map = new THREE.CanvasTexture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    // The model's UVs start at the top of the image, as glTF's do.
    map.flipY = false;
    const print = new THREE.MeshBasicMaterial({ map });
    disposables.push(map, print);
    return print;
  }
  const cases = prints.map(({ cover, backCover }) => {
    const materials: Record<CaseMaterial, THREE.Material> = {
      ...shared,
      portada: printed(cover),
      contraportada: printed(backCover),
    };
    const group = new THREE.Group();
    for (const part of closed) group.add(new THREE.Mesh(part.geometry, materials[part.material]));
    cascade.add(group);
    return group;
  });

  const raycaster = new THREE.Raycaster();
  const mobile = matchMedia(MOBILE_QUERY);
  let target = 0;
  // Unset until the first `show`, which is drawn as it is rather than animated to.
  let progress: number | undefined;
  // Nothing is drawn while the stage is off screen.
  let visible = false;
  // Seconds of motion drawn so far: the float stands still while the stage is off screen.
  let time = 0;
  // Where the cursor is over the stage, from -1 to 1 each way and 0 at the centre, where it
  // also counts as being once it leaves. The tilt follows it.
  const cursor = new THREE.Vector2();
  const tilt = new THREE.Vector2();

  // Which glass the Cases are drawn with, readable from outside the scene.
  const panes = cases.flatMap((group) => (group.children as THREE.Mesh[]).filter((mesh) => mesh.material === glass));
  function glaze(material: THREE.Material, name: 'physical' | 'reflections') {
    for (const pane of panes) pane.material = material;
    canvas.dataset.glass = name;
  }
  glaze(glass, 'physical');
  // How long the last frames of motion took, in milliseconds, until the glass is settled.
  let frameTimes: number[] = [];
  // The median frame time that put the fallback on trial; unset before any trial.
  let slow: number | undefined;
  let settled = false;
  /** Takes one frame of motion into account: the physical glass first, then, if the Cascade is not smooth, the fallback. */
  function judge(frameTime: number) {
    if (settled) return;
    frameTimes.push(frameTime);
    if (frameTimes.length < JUDGED_FRAMES) return;
    const median = frameTimes.sort((a, b) => a - b)[JUDGED_FRAMES >> 1];
    frameTimes = [];
    if (slow === undefined) {
      if (median <= SMOOTH_FRAME) return;
      slow = median;
      glaze(reflections, 'reflections');
      return;
    }
    if (median > slow * WORTH_FALLING_BACK) glaze(glass, 'physical');
    settled = true;
  }

  function draw() {
    if (!visible) return;
    const current = mobile.matches ? settings.mobile : settings.desktop;
    camera.position.set(current.camera.posX, current.camera.posY, current.camera.dolly);
    camera.fov = current.camera.fov;
    camera.updateProjectionMatrix();

    const { right, rise, depth } = current.cascade;
    const { yaw, roll, size } = current.case;
    const { pushX, pushY, float } = current.parallax;
    const rad = THREE.MathUtils.degToRad;
    // A passed Case carries on the way the Cases were coming, away from the side the Cascade runs to.
    const exit = -(Math.sign(right) || 1) * EXIT_SIDEWAYS * size;
    cases.forEach((group, i) => {
      // How many steps behind the front this Case stands; negative once it has been passed.
      const behind = i - (progress ?? target);
      group.visible = behind > PASSED_AT;
      if (behind >= 0) group.position.set(behind * right, behind * rise, -behind * depth);
      else group.position.set(-behind * exit, 0, -behind * EXIT_TOWARDS_CAMERA);
      group.position.y += Math.sin(time * FLOAT_SPEED + i * FLOAT_OFFSET) * float;
      group.rotation.set(0, rad(yaw), rad(roll));
      group.scale.setScalar(size);
    });
    cascade.rotation.set(rad(tilt.y * pushY), rad(tilt.x * pushX), 0);
    renderer.render(scene, camera);
  }

  // Frames run only while the stage is on screen. The float never rests, so there they run on,
  // at the resting rate once the Cascade has caught up with its progress and the cursor.
  let frame = 0;
  let last = 0;
  let drawn = 0;
  // Whether the frame before this one was drawn with the Cascade in motion.
  let inMotion = false;
  function tick(now: number) {
    frame = 0;
    const frameTime = now - last;
    const dt = Math.min(frameTime / 1000, 0.1);
    last = now;
    time += dt;
    progress = progress ?? target;
    const resting = progress === target && tilt.equals(cursor);
    // Only frames between two drawn in motion count: at rest, frames are skipped on purpose.
    if (inMotion && !resting) judge(frameTime);
    else frameTimes = [];
    inMotion = !resting;
    progress += (target - progress) * Math.min(1, dt * CATCH_UP);
    if (Math.abs(target - progress) < SETTLED) progress = target;
    tilt.lerp(cursor, Math.min(1, dt * TILT_CATCH_UP));
    if (tilt.distanceTo(cursor) < SETTLED) tilt.copy(cursor);
    // A few milliseconds of slack, so a frame that arrives a little early is not skipped.
    if (!resting || now - drawn > 1000 / RESTING_FRAME_RATE - 4) {
      drawn = now;
      draw();
    }
    if (visible) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame || !visible) return;
    inMotion = false;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // Only a mouse has a cursor to tilt toward; a finger on the stage is a drag or a scroll.
  function followCursor(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const box = stage.getBoundingClientRect();
    cursor.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      ((event.clientY - box.top) / box.height) * 2 - 1,
    );
  }
  const rest = () => cursor.set(0, 0);
  stage.addEventListener('pointermove', followCursor);
  stage.addEventListener('pointerleave', rest);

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
      stage.removeEventListener('pointermove', followCursor);
      stage.removeEventListener('pointerleave', rest);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
