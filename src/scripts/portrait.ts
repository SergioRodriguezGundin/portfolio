// The Portrait trail: where the pointer passes, the image fills with square dots in the four
// palette colours, dense at the centre and sparse at the edge, and the dots thin out again as
// the trail cools. The plain <img> stays underneath as the fallback and for a11y.

import { settle } from './loading';
import { scale } from './scale';

const DOT = 4; // dot size in design pixels: half a step of the design system's 8px pixel pitch
const FIELD_CELL = 8; // resolution of the heat field in design pixels; the shader reads it smoothed
const RADIUS = 0.1; // radius of one stamp of heat, as a share of the portrait's width
const FALLOFF = 2; // how sharply a stamp's heat drops from its centre to its edge
const STRENGTH = 0.5; // heat one stamp adds at its centre
const COOLING = 0.6; // heat lost per second

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform sampler2D uTrail;
  uniform vec2 uSize; // the portrait's size in CSS px
  uniform float uDot;
  uniform vec3 uNight;
  uniform vec3 uUltramarine;
  uniform vec3 uTennisBall;
  uniform vec3 uPaper;
  varying vec2 vUv;

  // Ordered-dither threshold in [0, 1): the 8x8 Bayer matrix, built from the 2x2 one.
  float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
  float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
  float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

  void main() {
    // The lattice of dots is fixed to the portrait, counted from its top-left corner.
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;
    vec2 cell = floor(px / uDot);
    vec2 centre = (cell + 0.5) * uDot / uSize; // top-left origin, like the heat field
    float heat = texture2D(uTrail, centre).r;

    vec4 image = texture2D(uMap, vUv);
    vec4 under = texture2D(uMap, vec2(centre.x, 1.0 - centre.y));

    // Dark to light: night, ultramarine, tennis-ball, paper.
    float tone = dot(under.rgb, vec3(0.299, 0.587, 0.114));
    vec3 palette = tone < 0.3 ? uNight : tone < 0.55 ? uUltramarine : tone < 0.78 ? uTennisBall : uPaper;
    vec4 pixel = vec4(palette, step(0.5, under.a));

    // Each dot switches on at its own heat level, so the trail thins out dot by dot.
    float on = step(bayer8(cell) + 1.0 / 128.0, heat);
    vec4 colour = mix(image, pixel, on);
    gl_FragColor = vec4(colour.rgb * colour.a, colour.a);
  }
`;

function hexToVec(hex: string): [number, number, number] {
  const n = parseInt(hex.trim().replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

async function mount(root: HTMLElement) {
  const img = root.querySelector('img');
  const canvas = root.querySelector('canvas');
  if (!img || !canvas) return;

  const THREE = await import('three');
  await img.decode().catch(() => {});

  let renderer: import('three').WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  } catch {
    return; // No WebGL: the <img> stays.
  }
  // The shader works on the image's sRGB values as they are.
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const map = new THREE.Texture(img);
  map.minFilter = THREE.LinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;

  const css = getComputedStyle(document.documentElement);
  const colour = (name: string) => new THREE.Vector3(...hexToVec(css.getPropertyValue(name)));

  // The heat field: one value per cell, row 0 at the top.
  let cols = 1;
  let rows = 1;
  let heat = new Float32Array(1);
  let bytes = new Uint8Array(1);
  let trail = new THREE.DataTexture(bytes, 1, 1, THREE.RedFormat);

  const material = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    blending: THREE.NoBlending,
    depthTest: false,
    uniforms: {
      uMap: { value: map },
      uTrail: { value: trail },
      uSize: { value: new THREE.Vector2(1, 1) },
      uDot: { value: DOT },
      uNight: { value: colour('--night') },
      uUltramarine: { value: colour('--ultramarine') },
      uTennisBall: { value: colour('--tennis-ball') },
      uPaper: { value: colour('--paper') },
    },
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
  const camera = new THREE.Camera();

  function draw() {
    for (let i = 0; i < heat.length; i++) bytes[i] = Math.min(255, heat[i] * 255);
    trail.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // How many pixels of the page a cell of the heat field is.
  let fieldCell = FIELD_CELL;

  function resize() {
    const { width, height } = root.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    fieldCell = FIELD_CELL * scale();
    material.uniforms.uDot.value = DOT * scale();
    cols = Math.max(1, Math.round(width / fieldCell));
    rows = Math.max(1, Math.round(height / fieldCell));
    heat = new Float32Array(cols * rows);
    bytes = new Uint8Array(cols * rows);
    trail.dispose();
    trail = new THREE.DataTexture(bytes, cols, rows, THREE.RedFormat);
    trail.minFilter = THREE.LinearFilter;
    trail.magFilter = THREE.LinearFilter;
    material.uniforms.uTrail.value = trail;
    material.uniforms.uSize.value.set(width, height);
    draw();
  }

  let frame = 0;
  let last = 0;
  function tick(now: number) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    let hot = false;
    for (let i = 0; i < heat.length; i++) {
      if (heat[i] > 0) {
        heat[i] = Math.max(0, heat[i] - COOLING * dt);
        hot ||= heat[i] > 0;
      }
    }
    draw();
    frame = hot ? requestAnimationFrame(tick) : 0;
  }

  // One stamp: a soft blob of heat centred on (cx, cy), all in heat-field cells.
  function stamp(cx: number, cy: number, radius: number) {
    const r = Math.ceil(radius);
    for (let y = Math.floor(cy) - r; y <= Math.floor(cy) + r; y++) {
      for (let x = Math.floor(cx) - r; x <= Math.floor(cx) + r; x++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / radius;
        if (d < 1) {
          const i = y * cols + x;
          heat[i] = Math.min(1, heat[i] + STRENGTH * Math.pow(1 - d, FALLOFF));
        }
      }
    }
  }

  let previous: { x: number; y: number; at: number } | null = null;
  function warm(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * cols;
    const y = ((event.clientY - box.top) / box.height) * rows;
    const radius = (RADIUS * box.width) / fieldCell;
    // Stamps along the way from the last position, so a fast pointer leaves a stroke, not beads.
    const from = previous && event.timeStamp - previous.at < 100 ? previous : { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (radius / 2)));
    for (let s = 1; s <= steps; s++) {
      stamp(from.x + ((x - from.x) * s) / steps, from.y + ((y - from.y) * s) / steps, radius);
    }
    previous = { x, y, at: event.timeStamp };
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  new ResizeObserver(resize).observe(root);
  resize();
  root.addEventListener('pointermove', warm);
  root.addEventListener('pointerdown', warm);
  root.dataset.portrait = 'ready'; // the canvas now stands in for the <img>
}

// With reduced motion there is no trail: the <img> stays. Either way the Loading screen waits
// until the Portrait can be shown, or cannot be.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const here = () => settle('portrait');
document.querySelectorAll<HTMLElement>('[data-portrait]').forEach((root) => {
  const shown = still ? Promise.resolve(root.querySelector('img')?.decode()) : mount(root);
  void shown.then(here, here);
});

// A module, so its names stay out of the other scripts' scope.
export {};
