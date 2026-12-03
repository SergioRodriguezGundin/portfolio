// Shelf scene: everything 3D in Journey. It is given a stage element, the Case model, each
// Case's composed print and the scene settings, stands the Cases spine-on in a row with the
// Active Case turned to face the visitor, and tells which Case is under a point. It also picks
// the Active Case up, as the Held Case, turns it, opens and closes it, and puts it back. It knows
// nothing about the pointer or content, and of the details card only that the Held Case's pose
// is chosen to stand clear of it.

import * as THREE from 'three';
import type { CaseMaterial, CaseModel } from './case-model';
import { MOBILE_QUERY, type SceneSettings, type ShelfSettings } from './shelf-settings';

/** What is printed for one Case, composed. */
export interface CasePrint {
  cover: HTMLCanvasElement;
  /** The sheet with the Back cover and both Spines. */
  backCover: HTMLCanvasElement;
}

export interface ShelfScene {
  /**
   * Makes a Case the Active Case: it turns to face the visitor while the one before turns back
   * spine-on, and the gap beside it moves with them. A Held Case that is not that one is put back.
   * The canvas's `data-shelf-boxes` says where each Case stands on the Shelf, in the Shelf's
   * order: the left, top, right and bottom of the box around it, in CSS pixels, comma-separated.
   */
  activate(index: number): void;
  /**
   * The index of the Case under a point of the viewport, or null where there is none: on the
   * Shelf, the Case whose place in the row at rest it is in; with a Case held, the Case drawn there.
   */
  caseAt(clientX: number, clientY: number): number | null;
  /**
   * Picks up the Active Case: it becomes the Held Case, in the foreground with the other Cases
   * behind a veil. The canvas's `data-case` says `held`. While a Case is off the Shelf,
   * `data-case-box` says where on the canvas it is drawn, lid and tray: the left, top, right and
   * bottom of the box around it, in CSS pixels.
   */
  pickUp(): void;
  /**
   * Turns the Held Case by a drag of this many pixels to the right and downwards: freely about
   * the vertical axis, and up to a limit of tilt. It stays as it is left. The canvas's
   * `data-turn` says how it is turned, in degrees: about the vertical axis, then of tilt.
   */
  turn(right: number, down: number): void;
  /**
   * Opens the Held Case like a book: it comes to the front if it was left turned, then makes one
   * full turn while its lid opens. `data-case` says `open` once the opening has ended. Asked
   * while the Case is closing, it reverses the closing from where it is.
   */
  open(): void;
  /**
   * Closes the Held Case; `data-case` says `held` again once it is closed. Asked during the
   * opening, it is kept, and the Case closes when the opening ends.
   */
  close(): void;
  /**
   * Where the Active Case is: on the Shelf (or on its way back there), or off it as the Held
   * Case, which is closed (`held`), `opening`, `open` or `closing`. Only a closed one turns.
   */
  readonly state: 'shelf' | 'held' | 'opening' | 'open' | 'closing';
  /**
   * Puts the Held Case back on the Shelf, from wherever it is and however it is turned; an
   * open one closes on the way. `data-case` says `shelf`. The scene does it itself, at once,
   * when the stage leaves the screen or the window crosses the mobile width.
   */
  putBack(): void;
  dispose(): void;
}

const MAX_PIXEL_RATIO = 2;
// Spine-on, a Case is turned this far from facing the visitor, with its hinge side towards them.
const SPINE_ON = Math.PI / 2;
// The Case's clear plastic: polystyrene, 1.2 mm thick, in scene units.
const GLASS_IOR = 1.58;
const GLASS_THICKNESS = 0.012;
// The studio's light bars are brighter than paper, as a real softbox is. The environment
// image tops out at white, so the glass reflects it this many times brighter.
const GLASS_STUDIO_BRIGHTNESS = 2.5;
// Whether the Shelf is smooth with physical glass is judged on the device, while the Shelf
// moves, by the median time of this many frames in a row. Longer than this many milliseconds
// is not smooth: on a 60 Hz screen, half the frames or more are missing their turn.
const JUDGED_FRAMES = 30;
const SMOOTH_FRAME = 25;
// The fallback glass is then tried over as many frames, and kept only if their median time is
// this fraction of the physical glass's or less. Where frames are slow for another reason, such
// as a browser that halves the frame rate to save battery, the physical glass comes back.
const WORTH_FALLING_BACK = 0.8;
// How far a drag turns the Held Case, in radians per pixel. How far it can tilt is a scene
// setting, as are its poses and its times.
const TURN_PER_PIXEL = 0.008;
// The opening: how far the lid turns about the hinge.
const LID_OPEN = THREE.MathUtils.degToRad(175);
const FULL_TURN = 2 * Math.PI;
// Seconds for an open Case to close on its way back to the Shelf.
const PUT_BACK_OPEN_TIME = 0.9;
// How fast a Case that was left turned comes to the front before it opens, per second, and how
// close to the front, in radians, counts as there.
const FRONT_CATCH_UP = 8;
const AT_THE_FRONT = 0.02;
// How much of the Shelf the veil hides.
const VEIL_OPACITY = 0.82;
// The Shelf and the veil are drawn first, and the Case that is off the Shelf over them, from this
// layer. Glass shows only what is drawn with it, so that Case's glass shows paper where it would
// show the Shelf without its veil.
const HELD_LAYER = 1;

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
export function createShelfScene(
  stage: HTMLElement,
  model: CaseModel,
  prints: CasePrint[],
  settings: ShelfSettings,
  /** Called with each new `state` of the scene, as it is entered. */
  onState: (state: ShelfScene['state']) => void,
): ShelfScene {
  // Clear where nothing is drawn, so the Planet shows through behind the Shelf.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  // What shows through glass is read from a picture of the scene without its glass, and the read
  // softens it by about a pixel of that picture. So the picture is always taken at the highest
  // pixel ratio, and on a screen with fewer pixels a Cover behind glass stays sharp.
  renderer.transmissionResolutionScale = MAX_PIXEL_RATIO / renderer.getPixelRatio();
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  // The page's paper: the colour of the veil.
  const pagePaper = new THREE.Color(getComputedStyle(stage).getPropertyValue('--surface').trim());
  renderer.setClearColor(pagePaper, 0);
  scene.environment = studioEnvironment(renderer);
  const key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(-2, 3, 4);
  const fill = new THREE.AmbientLight(0xffffff, 0.5);
  key.layers.enableAll();
  fill.layers.enableAll();
  scene.add(key, fill);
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
  // The fallback where the Shelf is not smooth with physical glass: glass that draws only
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
  // A Case on the Shelf is closed: it has a plain tray and none of the interior.
  const closed = model.parts.filter((part) => part.drawnIn !== 'held');

  // The Cases stand in one group. Every Case is drawn from the model's geometries; only its
  // print is its own.
  const shelf = new THREE.Group();
  scene.add(shelf);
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
  // For each Case: its lid, which turns about the hinge with what hangs from it, and its plain
  // tray, which the interior takes the place of while the Case is off the Shelf.
  const lids: THREE.Group[] = [];
  const plainTrays: THREE.Mesh[][] = [];
  const cases = prints.map(({ cover, backCover }) => {
    const materials: Record<CaseMaterial, THREE.Material> = {
      ...shared,
      portada: printed(cover),
      contraportada: printed(backCover),
    };
    const group = new THREE.Group();
    const lid = new THREE.Group();
    lid.position.copy(model.hinge);
    group.add(lid);
    const plainTray: THREE.Mesh[] = [];
    for (const part of closed) {
      const mesh = new THREE.Mesh(part.geometry, materials[part.material]);
      if (part.hinged) {
        mesh.position.copy(model.hinge).negate();
        lid.add(mesh);
      } else group.add(mesh);
      if (part.drawnIn === 'shelf') plainTray.push(mesh);
    }
    lids.push(lid);
    plainTrays.push(plainTray);
    shelf.add(group);
    return group;
  });
  // The interior is the Held Case's alone: one set of meshes, put in whichever Case is off the
  // Shelf, in place of its plain tray.
  const interior = new THREE.Group();
  for (const part of model.parts) {
    if (part.drawnIn !== 'held') continue;
    interior.add(new THREE.Mesh(part.geometry, shared[part.material as keyof typeof shared]));
  }
  // The open Case's spread, in Case sizes: the lid lies as far to the left of the hinge as the
  // tray reaches to its right.
  const reach = new THREE.Box3();
  for (const part of closed) {
    part.geometry.computeBoundingBox();
    reach.union(part.geometry.boundingBox!);
  }
  const spread = 2 * (reach.max.x - model.hinge.x);
  // A closed Case's width facing the visitor, and spine-on, in Case sizes.
  const faceWidth = reach.max.x - reach.min.x;
  const spineWidth = reach.max.z - reach.min.z;

  // The veil: a sheet of the page's paper over the whole Shelf, whatever stands in front of it.
  const veil = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.MeshBasicMaterial({ color: pagePaper, transparent: true, depthTest: false, depthWrite: false }),
  );
  veil.renderOrder = 1;
  veil.frustumCulled = false;
  camera.add(veil);
  scene.add(camera);
  disposables.push(veil.geometry, veil.material);

  const raycaster = new THREE.Raycaster();
  raycaster.layers.enableAll();
  const mobile = matchMedia(MOBILE_QUERY);
  /** The set in use. It is read again on every frame, so the settings can change under the scene. */
  const current = () => settings[mobile.matches ? 'mobile' : 'desktop'];
  // The Active Case, and how far each Case is turned to face the visitor: 0 spine-on, 1 facing.
  // On arrival the first Case faces already.
  let active = 0;
  const facing = cases.map((_, i): number => (i === active ? 1 : 0));
  // Nothing is drawn while the stage is off screen.
  let visible = false;
  // The Case that is off the Shelf: held, or on its way there or back.
  let lifted: number | undefined;
  // Whether that Case is held, rather than on its way back.
  let holding = false;
  // How far out it is: 0 in its place on the Shelf, 1 held.
  let lift = 0;
  // How the visitor has turned it: radians about the vertical axis, and of tilt.
  const turned = { yaw: 0, tilt: 0 };
  // Whether the visitor has turned it since the last frame.
  let turnedThisFrame = false;
  // Whether the Held Case is to be open, and how far open it is: 0 closed, 1 open.
  let wantOpen = false;
  let openness = 0;
  // Whether it was asked to close during the opening.
  let closeAfterOpening = false;
  canvas.dataset.case = 'shelf';
  /** Has the Case that is off the Shelf turned this way, as far as its tilt goes, and says so in `data-turn`. */
  function setTurn(yaw: number, heldTilt: number) {
    const limit = THREE.MathUtils.degToRad(current().held.tiltLimit);
    turned.yaw = yaw;
    turned.tilt = THREE.MathUtils.clamp(heldTilt, -limit, limit);
    const degrees = (angle: number) => Math.round(THREE.MathUtils.radToDeg(angle));
    canvas.dataset.turn = `${degrees(turned.yaw)} ${degrees(turned.tilt)}`;
  }
  setTurn(0, 0);
  /** Takes a Case off the Shelf, or with no Case, has the one that is off be on it again. */
  function takeOut(index?: number) {
    if (lifted !== undefined) {
      cases[lifted].remove(interior);
      cases[lifted].traverse((part) => part.layers.set(0));
      lids[lifted].rotation.y = 0;
      for (const tray of plainTrays[lifted]) tray.visible = true;
    }
    lifted = index;
    lift = 0;
    openness = 0;
    setTurn(0, 0);
    if (index !== undefined) {
      cases[index].add(interior);
      cases[index].traverse((part) => part.layers.set(HELD_LAYER));
      for (const tray of plainTrays[index]) tray.visible = false;
    }
  }
  /** The Held Case is held no longer: it is on its way back to the Shelf, closing if it was open. */
  function letGo() {
    holding = false;
    wantOpen = false;
    closeAfterOpening = false;
    canvas.dataset.case = 'shelf';
    reportState();
  }
  /** The Case is back in its place on the Shelf, at once. */
  function drop() {
    takeOut();
    letGo();
  }
  function state(): ShelfScene['state'] {
    if (!holding) return 'shelf';
    if (wantOpen) return openness < 1 ? 'opening' : 'open';
    return openness > 0 ? 'closing' : 'held';
  }
  let reported = state();
  /** Reports the state to `onState`, if it has changed since the last report. */
  function reportState() {
    const now = state();
    if (now === reported) return;
    reported = now;
    onState(now);
  }
  const position = new THREE.Vector3();
  const pointing = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const heldPosition = new THREE.Vector3();
  const heldFacing = new THREE.Quaternion();
  const heldTurn = new THREE.Euler();
  const openingTurn = new THREE.Quaternion();
  const VERTICAL = new THREE.Vector3(0, 1, 0);
  const heldScale = new THREE.Vector3();
  const pose = new THREE.Matrix4();
  const intoShelf = new THREE.Matrix4();

  // Which glass the Cases are drawn with, readable from outside the scene.
  const panes: THREE.Mesh[] = [];
  for (const group of cases) {
    group.traverse((part) => {
      if (part instanceof THREE.Mesh && part.material === glass) panes.push(part);
    });
  }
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
  /** Takes one frame of motion into account: the physical glass first, then, if the Shelf is not smooth, the fallback. */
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

  const corner = new THREE.Vector3();
  /**
   * Where on the canvas these boxes, each in the space of its object, are drawn: one box around
   * them all, rounded to the pixel.
   */
  function boxOnCanvas(boxes: [THREE.Box3, THREE.Object3D][]): string {
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    for (const [{ min, max }, object] of boxes) {
      for (let i = 0; i < 8; i++) {
        corner
          .set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
          .applyMatrix4(object.matrixWorld)
          .project(camera);
        const x = ((corner.x + 1) / 2) * canvas.clientWidth;
        const y = ((1 - corner.y) / 2) * canvas.clientHeight;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
    return [left, top, right, bottom].map(Math.round).join(' ');
  }
  /** Says in `data-case-box` where on the canvas a Case is about to be drawn, lid and tray. */
  function sayBox(group: THREE.Group) {
    shelf.updateMatrixWorld(true);
    const parts: [THREE.Box3, THREE.Object3D][] = [];
    group.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || !part.visible) return;
      if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
      parts.push([part.geometry.boundingBox!, part]);
    });
    canvas.dataset.caseBox = boxOnCanvas(parts);
  }
  /** Says in `data-shelf-boxes` where on the canvas each Case stands on the Shelf, closed. */
  function sayShelfBoxes() {
    shelf.updateMatrixWorld(true);
    const said = cases.map((group) => boxOnCanvas([[reach, group]])).join(', ');
    if (canvas.dataset.shelfBoxes !== said) canvas.dataset.shelfBoxes = said;
  }

  /**
   * The row, left to right, for how far each Case is turned to face: where each Case's slot begins
   * and ends along X, and the size the Cases are drawn at. A slot is as wide as a spine and the
   * spacing, and wider by its Case's share of a face and the gap on either side of it. The shares
   * always add up to one, the Active Case taking what the others leave, so the row is always as
   * wide: it is centred once, and only the gap moves along it, however many Cases are turning.
   */
  function rowLayout(inUse: SceneSettings, faced: number[]) {
    const { spacing, gap, fill } = inUse.shelf;
    const facingExtra = faceWidth - spineWidth + 2 * gap;
    const rowWidth = cases.length * (spineWidth + spacing) + facingExtra;
    const stageWidth = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const size = Math.min(inUse.case.size, (fill * stageWidth) / rowWidth);
    const others = faced.reduce((sum, turned, i) => (i === active ? sum : sum + turned), 0);
    let along = -rowWidth / 2;
    const slots = faced.map((turned, i) => {
      const share = i === active ? Math.max(0, 1 - others) : turned / Math.max(1, others);
      const start = along;
      along += spineWidth + spacing + share * facingExtra;
      return [start * size, along * size] as const;
    });
    return { size, slots };
  }

  const projectedPoint = new THREE.Vector3();
  /**
   * The Case whose slot on the Shelf a point of the canvas is in, from -1 to 1 each way, or null.
   * The slots are those of the row at rest, with the Active Case facing: they hold still while
   * Cases turn, and a spine's slot holds where the spine stood, so the pointer's choice holds too.
   */
  function slotAt(point: THREE.Vector2): number | null {
    const { size, slots } = rowLayout(current(), cases.map((_, i) => (i === active ? 1 : 0)));
    const projected = (x: number, y: number) => projectedPoint.set(x, y, 0).project(camera);
    for (const [i, [start, end]] of slots.entries()) {
      const middle = (start + end) / 2;
      const across = point.x >= projected(start, 0).x && point.x <= projected(end, 0).x;
      const below = projected(middle, reach.min.y * size).y;
      const above = projected(middle, reach.max.y * size).y;
      if (across && point.y >= below && point.y <= above) return i;
    }
    return null;
  }

  function draw() {
    if (!visible) return;
    const inUse = current();
    camera.position.set(inUse.camera.posX, inUse.camera.posY, inUse.camera.dolly);
    camera.fov = inUse.camera.fov;
    camera.updateProjectionMatrix();

    const rad = THREE.MathUtils.degToRad;
    const faced = facing.map((turned) => THREE.MathUtils.smootherstep(turned, 0, 1));
    const { size, slots } = rowLayout(inUse, faced);
    cases.forEach((group, i) => {
      group.position.set((slots[i][0] + slots[i][1]) / 2, 0, 0);
      // Each Case is turned squarely to the camera, so a spine off to the side shows none of the
      // Case's sides, and the row reads flat, as books on a shelf seen from across the room.
      const towardsCamera = Math.atan2(camera.position.x - group.position.x, camera.position.z);
      group.rotation.set(0, SPINE_ON * (1 - faced[i]) + towardsCamera, 0);
      group.scale.setScalar(size);
    });
    sayShelfBoxes();
    veil.visible = lifted !== undefined;
    // The veil fills the view, a little way in front of the camera.
    veil.position.z = -camera.near * 2;
    veil.scale.setScalar(camera.near * 4 * Math.tan(rad(camera.fov / 2)) * Math.max(1, camera.aspect));
    if (lifted !== undefined) {
      // The lifted Case stands between its place on the Shelf and the held pose.
      const group = cases[lifted];
      const { held } = inUse;
      // A tilt limit that was lowered since holds for a Case left tilted past it.
      if (Math.abs(turned.tilt) > rad(held.tiltLimit)) setTurn(turned.yaw, turned.tilt);
      const out = THREE.MathUtils.smootherstep(lift, 0, 1);
      // The held pose itself goes from closed to open: the lid turns about the hinge while the
      // Case makes one full turn, moves until its hinge is at the centre of the stage, or as far
      // from it as the settings shift it, and shrinks as much as its spread needs to fit its
      // share of the stage's width. The open lid slants towards the camera, so it is drawn
      // larger than its share of the spread.
      const eased = THREE.MathUtils.smootherstep(openness, 0, 1);
      lids[lifted].rotation.y = -LID_OPEN * eased;
      const stageWidth = 2 * (camera.position.z - held.z) * Math.tan(rad(camera.fov / 2)) * camera.aspect;
      const openSize = Math.min(held.openSize, (held.openFill * stageWidth) / spread);
      const size = THREE.MathUtils.lerp(held.heldSize, openSize, eased);
      const x = THREE.MathUtils.lerp(held.x, held.openShift - model.hinge.x * openSize, eased);
      shelf.updateMatrixWorld(true);
      group.matrixWorld.decompose(position, pointing, scale);
      position.lerp(heldPosition.set(camera.position.x + x, camera.position.y + held.y, held.z), out);
      // Turned about the vertical axis first, then tilted towards the camera or away from it.
      // The opening's full turn is about the Case's own vertical axis, and is made on top of
      // that: on the way back to the Shelf it is unmade as a turn, not cut short.
      pointing
        .slerp(heldFacing.setFromEuler(heldTurn.set(turned.tilt, turned.yaw, 0)), out)
        .multiply(openingTurn.setFromAxisAngle(VERTICAL, FULL_TURN * eased));
      scale.lerp(heldScale.setScalar(size), out);
      veil.material.opacity = out * VEIL_OPACITY;
      // The Case stays in the Shelf's group: its pose is brought into the group's space.
      pose
        .compose(position, pointing, scale)
        .premultiply(intoShelf.copy(shelf.matrixWorld).invert())
        .decompose(group.position, group.quaternion, group.scale);
      sayBox(group);
    } else delete canvas.dataset.caseBox;
    renderer.render(scene, camera);
    if (lifted !== undefined) {
      // Over what is drawn already, and in front of all of it.
      camera.layers.set(HELD_LAYER);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      camera.layers.set(0);
    }
  }

  // Frames run only while the stage is on screen. At rest nothing is drawn, unless the settings
  // in use have changed since the last frame that was: only the development settings panel
  // changes them, so only a development build looks.
  let frame = 0;
  let last = 0;
  let drawnWith = '';
  // Whether the frame before this one was drawn with the Shelf in motion.
  let inMotion = false;
  function tick(now: number) {
    frame = 0;
    const frameTime = now - last;
    last = now;
    const resting =
      facing.every((faced, i) => faced === (i === active ? 1 : 0)) &&
      lift === (holding ? 1 : 0) &&
      openness === (wantOpen ? 1 : 0) &&
      !turnedThisFrame;
    turnedThisFrame = false;
    // Only frames between two drawn in motion count: at rest, frames are skipped on purpose.
    if (inMotion && !resting) judge(frameTime);
    else frameTimes = [];
    inMotion = !resting;
    // Every move is by the clock, however slow the frames, so each takes the time it is meant to.
    // The turns, the lift and the opening run both ways, so a change mid-way reverses them from
    // where they are.
    const elapsed = frameTime / 1000;
    const { turnTime } = current().shelf;
    facing.forEach((faced, i) => {
      const step = elapsed / turnTime;
      facing[i] = i === active ? Math.min(1, faced + step) : Math.max(0, faced - step);
    });
    const { pickUpTime, openTime, closeTime } = current().held;
    if (!holding) {
      // On its way back an open Case closes in the same gesture: the lid is shut as the Case
      // reaches its place, whichever of the two had further to go.
      const timeLeft = Math.max(lift * pickUpTime, openness * PUT_BACK_OPEN_TIME);
      const remaining = 1 - Math.min(1, elapsed / timeLeft);
      lift = timeLeft ? lift * remaining : 0;
      openness = timeLeft ? openness * remaining : 0;
      if (lift === 0 && lifted !== undefined) takeOut();
    } else {
      lift = Math.min(1, lift + elapsed / pickUpTime);
      if (!wantOpen) openness = Math.max(0, openness - elapsed / closeTime);
      else if (openness === 0 && Math.hypot(turned.yaw, turned.tilt) > AT_THE_FRONT) {
        // Left turned, the Case comes to the front before it opens.
        const remaining = 1 - Math.min(1, elapsed * FRONT_CATCH_UP);
        setTurn(turned.yaw * remaining, turned.tilt * remaining);
      } else {
        setTurn(0, 0);
        openness = Math.min(1, openness + elapsed / openTime);
      }
      if (state() === 'open') {
        canvas.dataset.case = 'open';
        if (closeAfterOpening) wantOpen = closeAfterOpening = false;
      } else if (state() === 'held') canvas.dataset.case = 'held';
      reportState();
    }
    const settingsNow = import.meta.env.DEV ? JSON.stringify(current()) : '';
    if (!resting || settingsNow !== drawnWith) {
      drawnWith = settingsNow;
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

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    draw();
  }

  const onScreen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) drop();
    draw();
    wake();
  });
  onScreen.observe(stage);
  const resized = new ResizeObserver(resize);
  resized.observe(stage);
  // Crossing the mobile width swaps the settings in use, and the Held Case goes back at once.
  function swapSettings() {
    drop();
    draw();
  }
  mobile.addEventListener('change', swapSettings);
  // Last, so a scene that failed to build leaves no canvas behind.
  stage.prepend(canvas);

  function putBack() {
    if (!holding) return;
    letGo();
    wake();
  }

  return {
    activate(index) {
      if (index === active || index < 0 || index >= cases.length) return;
      // The Held Case is always the Active Case.
      putBack();
      active = index;
      wake();
    },
    caseAt(clientX, clientY) {
      // The camera is where the last frame put it.
      const box = canvas.getBoundingClientRect();
      if (!visible || !box.width || !box.height) return null;
      const point = new THREE.Vector2(
        ((clientX - box.left) / box.width) * 2 - 1,
        1 - ((clientY - box.top) / box.height) * 2,
      );
      // On the Shelf a Case is chosen by its slot, which holds still; the Held Case by its parts.
      if (!holding) return slotAt(point);
      raycaster.setFromCamera(point, camera);
      // The nearest Case wins.
      const hit = raycaster.intersectObjects(cases)[0];
      // A part is in its Case, or in the lid or the interior that is.
      for (let part = hit?.object.parent; part; part = part.parent) {
        const index = cases.indexOf(part as THREE.Group);
        if (index >= 0) return index;
      }
      return null;
    },
    pickUp() {
      if (holding || !visible) return;
      // A Case still on its way back carries on from where it is; another one is back at once.
      if (lifted !== active) takeOut(active);
      holding = true;
      canvas.dataset.case = 'held';
      reportState();
      wake();
    },
    turn(right, down) {
      if (state() !== 'held') return;
      setTurn(turned.yaw + right * TURN_PER_PIXEL, turned.tilt + down * TURN_PER_PIXEL);
      turnedThisFrame = true;
      wake();
    },
    open() {
      if (!holding || wantOpen) return;
      wantOpen = true;
      // The short way to the front: whole turns already made do not count.
      setTurn(turned.yaw - FULL_TURN * Math.round(turned.yaw / FULL_TURN), turned.tilt);
      reportState();
      wake();
    },
    close() {
      if (state() === 'opening') closeAfterOpening = true;
      else if (state() === 'open') wantOpen = false;
      reportState();
      wake();
    },
    get state() {
      return state();
    },
    putBack,
    dispose() {
      cancelAnimationFrame(frame);
      onScreen.disconnect();
      resized.disconnect();
      mobile.removeEventListener('change', swapSettings);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
