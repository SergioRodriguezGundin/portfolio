// The portrait's pointer effect: where the pointer passes, the image breaks into
// square blocks in the four palette colours, and the blocks dissolve back as the
// trail cools. The plain <img> stays underneath as the fallback and for a11y.

const CELL = 16; // block size in CSS px: two steps of the design system's 8px pixel pitch
const RADIUS = 3.2; // trail radius, in cells
const COOLING = 1.6; // heat lost per second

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
  uniform vec2 uGrid;
  uniform vec3 uNight;
  uniform vec3 uUltramarine;
  uniform vec3 uTennisBall;
  uniform vec3 uPaper;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 cell = floor(vUv * uGrid);
    vec2 cellUv = (cell + 0.5) / uGrid;
    float heat = texture2D(uTrail, cellUv).r;

    vec4 image = texture2D(uMap, vUv);
    vec4 block = texture2D(uMap, cellUv);

    // Dark to light: night, ultramarine, tennis-ball, paper.
    float tone = dot(block.rgb, vec3(0.299, 0.587, 0.114));
    vec3 palette = tone < 0.3 ? uNight : tone < 0.55 ? uUltramarine : tone < 0.78 ? uTennisBall : uPaper;
    vec4 pixel = vec4(palette, step(0.5, block.a));

    // Each cell switches on at its own heat level, so the trail dissolves cell by cell.
    float on = step(0.08 + 0.55 * hash(cell), heat);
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
      uGrid: { value: new THREE.Vector2(1, 1) },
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

  function resize() {
    const { width, height } = root.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    cols = Math.max(1, Math.round(width / CELL));
    rows = Math.max(1, Math.round(height / CELL));
    heat = new Float32Array(cols * rows);
    bytes = new Uint8Array(cols * rows);
    trail.dispose();
    trail = new THREE.DataTexture(bytes, cols, rows, THREE.RedFormat);
    trail.minFilter = THREE.NearestFilter;
    trail.magFilter = THREE.NearestFilter;
    material.uniforms.uTrail.value = trail;
    material.uniforms.uGrid.value.set(cols, rows);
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

  function warm(event: PointerEvent) {
    const box = root.getBoundingClientRect();
    const cx = ((event.clientX - box.left) / box.width) * cols;
    const cy = (1 - (event.clientY - box.top) / box.height) * rows; // texture row 0 is the bottom
    const r = Math.ceil(RADIUS);
    for (let y = Math.floor(cy) - r; y <= Math.floor(cy) + r; y++) {
      for (let x = Math.floor(cx) - r; x <= Math.floor(cx) + r; x++) {
        if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / RADIUS;
        if (d < 1) heat[y * cols + x] = Math.max(heat[y * cols + x], 1 - d * d * 0.6);
      }
    }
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

document.querySelectorAll<HTMLElement>('[data-portrait]').forEach((root) => void mount(root));

// A module, so its names stay out of the other scripts' scope.
export {};
