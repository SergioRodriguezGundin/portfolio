// Cascade scene: everything 3D in Journey. It is given a pane element, the Case model, each
// Case's composed print and the scene settings, draws the Cases at a progress through the
// Cascade, and tells which Case is under a point. The ambient motion is its own too: the Cascade
// tilts toward the cursor and the front Case has the Float. It also brings the front Case out of the
// Cascade as far through the Approach as it is told, to be the Held Case, while the rest of the
// Cascade goes up and away; it turns the Held Case, opens and closes it, and relieves it with
// another. It knows nothing
// about scrolling or content, and of the details card only that the Held Case's pose is chosen to
// stand clear of it, and that the open Case lies in the part of the pane it is told is free.

import * as THREE from 'three';
import type { CaseMaterial, CaseModel } from './case-model';
import { MOBILE_QUERY, type CascadeSettings } from './cascade-settings';

/** What is printed for one Case, composed. */
export interface CasePrint {
  cover: HTMLCanvasElement;
  /** The sheet with the Back cover and both Spines. */
  backCover: HTMLCanvasElement;
  /**
   * Composes the Disc stickers laid over the Disc face. Asked the first time the Case leaves the
   * Cascade, and only then: the image is kept from then on.
   */
  discStickers(): Promise<HTMLCanvasElement>;
}

export interface CascadeScene {
  /**
   * Brings the Cascade to `progress`: 0 puts the first Case at the front, 1 the second, and so on.
   * With a Case held, the new front Case relieves it: the Held Case closes first if it is not
   * shut, then leaves by the left while the new one arrives from the right, held already and
   * closed. With a Case on its way out of the Cascade or back, the new front Case takes its place
   * at once.
   */
  show(progress: number): void;
  /** The index of the Case drawn under a point of the viewport, or null where there is none. */
  caseAt(clientX: number, clientY: number): number | null;
  /**
   * Has the scene this far through the Approach: 0 is the Cascade, 1 the front Case held and the
   * rest of the Cascade a whole pane higher, out of sight. In between, the Cascade is that share
   * of the pane's height on its way up, and the front Case alone travels from its place in it to
   * the held pose, over the stretch of the Approach the settings give it. It is drawn exactly
   * where it is told, with no catching up. The canvas's `data-case` says `held` once the Case has
   * arrived, and `cascade` again as soon as it sets off back; an open Case closes on its way.
   * While a Case is out of the Cascade, `data-case-box` says where on the canvas it is drawn, lid
   * and tray: the left, top, right and bottom of the box around it, in CSS pixels. It is the box
   * of where the Case stands: the Float is not in it. `data-float` says where the Float has the
   * front Case at this moment, away from where it stands: how far up, in scene units, how far
   * leant to one side and how far nodded towards the camera, in degrees, and how many times its
   * own size. It is `0 0 0 1` while there is no Float, which is while the Case is open.
   * `data-float-shadow` says where the front Case's Float shadow is drawn, its left, top, right
   * and bottom in CSS pixels, and how dark it is at its centre, from 0 to 1; there is no such
   * attribute while it has none.
   */
  approach(progress: number): void;
  /**
   * Says whether the pane can be seen at all. While it cannot, as under Intro before the Passage
   * brings it up, the scene rests: no frames run and the Float stands still. What changes it at
   * once is still drawn, so the pane appears with the scene as it is.
   */
  seen(is: boolean): void;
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
   * Where the front Case is: in the Cascade (or on its way out of it or back), or at the end of
   * the Approach as the Held Case, which is closed (`held`), `opening`, `open` or `closing`. Only
   * a closed one turns. An open one is closed at once when the pane leaves the screen or the
   * window crosses the mobile width.
   */
  readonly state: 'cascade' | 'held' | 'opening' | 'open' | 'closing';
  /**
   * Has the Held Case stand clear of these shares of the pane's width, one counted from the
   * pane's left edge and one from its right: 0 for none of it, and the two together a share
   * short of all of it at most. What is left between them is the free part. Closed, the Held Case
   * stands at the middle of it, smaller if it would not fit; open, it lies in the middle of it, as wide as
   * it is let fill of it. `below` is the share of the pane's height, counted from its bottom
   * edge, that the Held Case's Float shadow is kept out of: where the Float shadow would reach
   * into it, the Held Case has none.
   */
  keepClear(left: number, right: number, below?: number): void;
  dispose(): void;
}

const MAX_PIXEL_RATIO = 2;
// How fast the Cascade catches up with the progress it was asked to show, per second.
const CATCH_UP = 6;
// Closer to where it is going than this, the Cascade's progress or its tilt has arrived.
const SETTLED = 0.001;
// A Case that has been passed leaves past the camera: for each step past the front it slides
// this many Case sizes sideways and this far towards the camera. A whole step past, it is
// clear of the screen and hidden, so no passed Case is left standing at the edge of a wide one.
const EXIT_SIDEWAYS = 3.4;
const EXIT_TOWARDS_CAMERA = 0.5;
const PASSED_AT = -1;
// How fast the tilt catches up with the cursor, per second.
const TILT_CATCH_UP = 4;
// How fast the Sheen catches up with the cursor while the Case is open, per second, and how far its
// colours shift from the middle of the scene to its top or bottom, where 2 is all the way round
// them.
const SHEEN_CATCH_UP = 4;
const SHEEN_COLOUR_SHIFT = 0.5;
// The Float's four movements share one cycle and are out of step with one another, so the Case
// never swings like a pendulum: how far behind the rise the lean and the nod run, in cycles. The
// swell goes with the rise.
const LEAN_BEHIND = 0.25;
const NOD_BEHIND = 0.6;
// The Float shadow, with the Case where it stands: how wide it is, as a share of the Case's
// width as it is seen, how far under the Case's foot its top is, in Case sizes, and how tall it
// is, as a share of the Case's width, and of its own at most. With the Case at the top of its
// rise it is this share smaller and this share fainter, and at the bottom as much larger and
// darker: at its largest it is still no wider than the Case.
const SHADOW_WIDTH = 0.88;
const SHADOW_GAP = 0.03;
const SHADOW_FLAT = 0.16;
const SHADOW_MOST_FLAT = 0.6;
const SHADOW_GIVE = 0.14;
const SHADOW_FADE = 0.3;
// The Case's clear plastic: polystyrene, 1.2 mm thick, in scene units.
const GLASS_IOR = 1.58;
const GLASS_THICKNESS = 0.012;
// The studio's lights are brighter than paper, as a real softbox is. The picture of the studio
// tops out at white, so the glass reflects it this many times brighter.
const GLASS_STUDIO_BRIGHTNESS = 2.5;
const STUDIO_DARK = '#0b0c0d';
// The strips of light the Glass reflects over a Cover: where each is across the picture of the
// glass's studio, how wide, and how bright against white. The Active Case's Cover reflects
// 0.90 to 0.97 of the way across at rest in the Cascade, and the cursor's tilt moves that by
// 0.035 either way: the last two strips stand just outside it, one on each side. The Held
// Case's reflects 0.72 to 0.80 at rest, and turned it sweeps past all three.
const STRIPS = [0.64, 0.875, 0.985];
const STRIP_WIDTH = 0.01;
const STRIP_LIGHT = 0.4;
// Whether the Cascade is smooth with physical glass is judged on the device, while the Cascade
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
// The closed Held Case takes no more than this share of the width of the pane's free part, so
// it stands clear of what is on either side of it.
const HELD_FILL = 0.9;
// The opening: how far the lid turns about the hinge.
const LID_OPEN = THREE.MathUtils.degToRad(175);
const FULL_TURN = 2 * Math.PI;
// Seconds for an open Case to close once it has set off back to the Cascade.
const SET_OFF_CLOSE_TIME = 0.9;
// How fast a Case that was left turned comes to the front before it opens, per second, and how
// close to the front, in radians, counts as there.
const FRONT_CATCH_UP = 8;
const AT_THE_FRONT = 0.02;
// The Cascade is drawn first, and the Case that is out of it over it, from this layer. Glass
// shows only what is drawn with it and is clear over the rest, so through that Case's glass the
// Cascade is seen as it was drawn.
const HELD_LAYER = 1;

/** The picture of a Float shadow, to be inked in night: whole at its centre, dying away to nothing at its edge. */
function shadowPicture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const soft = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  soft.addColorStop(0, 'rgba(255, 255, 255, 1)');
  soft.addColorStop(0.35, 'rgba(255, 255, 255, 0.6)');
  soft.addColorStop(0.7, 'rgba(255, 255, 255, 0.15)');
  soft.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = soft;
  ctx.fillRect(0, 0, 128, 128);
  const picture = new THREE.CanvasTexture(canvas);
  picture.colorSpace = THREE.SRGBColorSpace;
  return picture;
}

/** Makes an environment to reflect of a picture of all that is around the scene, painted by `paint`: the way the camera looks is a quarter of the way across it, and behind the camera three quarters. */
function environmentFrom(
  renderer: THREE.WebGLRenderer,
  paint: (ctx: CanvasRenderingContext2D, width: number, height: number) => void,
): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  paint(canvas.getContext('2d')!, canvas.width, canvas.height);
  const picture = new THREE.CanvasTexture(canvas);
  picture.colorSpace = THREE.SRGBColorSpace;
  picture.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(picture).texture;
  pmrem.dispose();
  picture.dispose();
  return environment;
}

/** The studio the Disc and the black plastic reflect: dark walls with thin slanted light bars all round. */
function studioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  return environmentFrom(renderer, (ctx, width, height) => {
    ctx.fillStyle = STUDIO_DARK;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#fff';
    const widths = [46, 8, 20, 6, 60, 12, 28, 6, 36, 10, 16, 6];
    const bars = 36;
    for (let i = 0; i < bars; i++) {
      ctx.save();
      ctx.translate((i / bars) * width + 10, height / 2);
      ctx.rotate(i % 3 ? 0.3 : -0.2);
      ctx.fillRect(0, -360, widths[i % widths.length], 700);
      ctx.restore();
    }
  });
}

/**
 * The studio the glass reflects, laid out by where a Case looks. The half behind the camera is
 * what a face turned to the camera reflects: dark, with a few narrow strips of dim light, so a
 * Cover is clean and one strip of light comes over it as its Case moves. The half behind the
 * Cases is what a wall of glass seen edge on reflects, and it is dark all over: a bright wall there
 * turns that wall of glass white, which hides the Spine behind it and parts it from the Case.
 */
function glassStudio(renderer: THREE.WebGLRenderer): THREE.Texture {
  return environmentFrom(renderer, (ctx, width, height) => {
    ctx.fillStyle = STUDIO_DARK;
    ctx.fillRect(0, 0, width, height);
    // The strips, soft at their edges and a little off the vertical.
    const grey = Math.round(255 * STRIP_LIGHT ** (1 / 2.2));
    const wide = STRIP_WIDTH * width;
    const strip = ctx.createLinearGradient(-wide / 2, 0, wide / 2, 0);
    strip.addColorStop(0, `rgba(${grey}, ${grey}, ${grey}, 0)`);
    strip.addColorStop(0.35, `rgb(${grey}, ${grey}, ${grey})`);
    strip.addColorStop(0.65, `rgb(${grey}, ${grey}, ${grey})`);
    strip.addColorStop(1, `rgba(${grey}, ${grey}, ${grey}, 0)`);
    ctx.fillStyle = strip;
    for (const at of STRIPS) {
      ctx.save();
      ctx.translate(at * width, height / 2);
      ctx.rotate(-0.15);
      ctx.fillRect(-wide / 2, -height / 2, wide, height);
      ctx.restore();
    }
  });
}

/**
 * Has physical glass show the page where nothing of the scene is behind it, with its
 * reflections over it. Left alone, three.js fills that part of the picture the glass reads from
 * with half-clear white, and the glass, drawn solid, comes out white: a white edge round every
 * Case. Here the white is taken back out of what the glass reads, and the glass is as clear
 * there as the picture is empty.
 */
function seeThroughToThePage(glass: THREE.MeshPhysicalMaterial) {
  glass.onBeforeCompile = (shader) => {
    const within = (chunk: string, from: string, to: string) => {
      if (!chunk.includes(from)) throw new Error('Cascade scene: three.js draws transmission another way now');
      return chunk.replace(from, to);
    };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <transmission_pars_fragment>',
        // The picture is cleared to white at half alpha, premultiplied: an empty texel reads
        // 0.5 in every channel, a solid one has alpha 1, and in between `1 - alpha` is the white.
        within(
          // three.js reads the picture through a filter that smooths it, for rough glass. This
          // glass is not rough, and read plainly a Cover behind it is as sharp as it is drawn.
          within(
            THREE.ShaderChunk.transmission_pars_fragment,
            'return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );',
            'return textureLod( transmissionSamplerMap, fragCoord.xy, lod );',
          ),
          'vec3 attenuatedColor = transmittance * transmittedLight.rgb;',
          'vec3 attenuatedColor = transmittance * max( transmittedLight.rgb - ( 1.0 - transmittedLight.a ), 0.0 );',
        ),
      )
      .replace(
        '#include <transmission_fragment>',
        within(
          THREE.ShaderChunk.transmission_fragment,
          'material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );',
          'material.transmissionAlpha = mix( material.transmissionAlpha, saturate( 2.0 * transmitted.a - 1.0 ), material.transmission );',
        ),
      )
      // What shows through is already weighted by how solid it is, and the reflections are to
      // stay whole over the page, so the colour is not multiplied by the alpha again. A
      // reflection brighter than the alpha raises it, so the pixel stays a colour the page can take.
      .replace(
        '#include <premultiplied_alpha_fragment>',
        'gl_FragColor.a = min( 1.0, max( gl_FragColor.a, max( gl_FragColor.r, max( gl_FragColor.g, gl_FragColor.b ) ) ) );',
      );
  };
}

/**
 * Draws the Disc stickers and the Sheen on the Disc face.
 *
 * The Disc stickers are an image over the whole Disc, clear where there are none: where it is
 * solid, the Disc face is vinyl in its colours, satin and not metal, so duller than the glossy
 * graphite round it. `stickers` holds the image of the Disc in the Case that is out of the Cascade.
 *
 * The Sheen is soft wedges of green, violet and blue light that fan out from the centre. It is
 * light the Disc reflects, so it is added to what the material sends back, and it turns about
 * the centre with the angle the Disc is seen from. `tilt` says the rest: how much further the
 * wedges are turned, in radians, how far their colours are shifted, and how bright they are. It
 * is not drawn over a Disc sticker.
 */
function drawDiscFace(discFace: THREE.MeshStandardMaterial, tilt: SheenUniforms, stickers: { value: THREE.Texture }) {
  // The Disc face's UVs: its centre is (0.5, 0.5) and its edge is 0.5 away.
  discFace.defines = { ...discFace.defines, USE_UV: '' };
  discFace.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, tilt, { discStickers: stickers });
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
${DISC_FACE_UNIFORMS}`)
      .replace('#include <map_fragment>', STICKERS)
      .replace('#include <metalnessmap_fragment>', VINYL)
      .replace('#include <emissivemap_fragment>', SHEEN);
  };
}

type SheenUniforms = Record<'sheenTurn' | 'sheenShift' | 'sheenStrength', { value: number }>;

// The vinyl's roughness: satin.
const VINYL_ROUGHNESS = 0.55;

const DISC_FACE_UNIFORMS = /* glsl */ `
  uniform float sheenTurn;
  uniform float sheenShift;
  uniform float sheenStrength;
  uniform sampler2D discStickers;
`;

// \`sticker\` is declared here and read again by VINYL and SHEEN, which come later in the shader.
const STICKERS = /* glsl */ `
  #include <map_fragment>
  // Its alpha is how much of the Disc face is vinyl there. Its colour is premultiplied by it, so
  // the edge of a Disc sticker blends into the graphite without a dark fringe.
  vec4 sticker = texture2D( discStickers, vUv );
  diffuseColor.rgb = diffuseColor.rgb * ( 1.0 - sticker.a ) + sticker.rgb;
`;

const VINYL = /* glsl */ `
  #include <metalnessmap_fragment>
  metalnessFactor = mix( metalnessFactor, 0.0, sticker.a );
  roughnessFactor = mix( roughnessFactor, ${VINYL_ROUGHNESS.toFixed(2)}, sticker.a );
`;

const SHEEN = /* glsl */ `
  #include <emissivemap_fragment>
  {
    vec2 fromCentre = vUv - 0.5;
    float around = atan( fromCentre.y, fromCentre.x );
    float outwards = 2.0 * length( fromCentre );
    // How far the Disc face leans sideways from the camera turns the wedges about the centre.
    float turned = around + 3.0 * normalize( vNormal ).x + sheenTurn;
    vec3 green = vec3( 0.1, 0.85, 0.45 );
    vec3 blue = vec3( 0.15, 0.35, 1.0 );
    vec3 violet = vec3( 0.55, 0.25, 1.0 );
    vec3 sheen = vec3( 0.0 );
    // Each wedge: where it lies about the centre, how wide it is, and where it starts in the
    // colours.
    vec3 wedges[4] = vec3[4](
      vec3( 0.5, 0.34, 0.63 ), vec3( 2.1, 0.22, 0.03 ), vec3( 3.75, 0.4, 1.77 ), vec3( 5.3, 0.26, 0.3 )
    );
    for ( int i = 0; i < 4; i ++ ) {
      // The angle from the wedge's middle, the short way round.
      float away = abs( mod( turned - wedges[ i ].x + PI, 2.0 * PI ) - PI );
      float light = exp( - pow( away / wedges[ i ].y, 2.0 ) );
      // Green to blue to violet and round to green again, never through the warm colours.
      float hue = 3.0 * fract( 0.5 * ( wedges[ i ].z + 0.6 * outwards + sheenShift ) );
      vec3 colour = hue < 1.0 ? mix( green, blue, hue )
        : hue < 2.0 ? mix( blue, violet, hue - 1.0 )
        : mix( violet, green, hue - 2.0 );
      sheen += light * colour;
    }
    totalEmissiveRadiance += sheenStrength * sheen * ( 1.0 - sticker.a );
  }
`;

/** Throws if the browser cannot draw 3D. */
export function createCascadeScene(
  pane: HTMLElement,
  model: CaseModel,
  prints: CasePrint[],
  settings: CascadeSettings,
  /** Called with each new `state` of the scene, as it is entered. */
  onState: (state: CascadeScene['state']) => void,
): CascadeScene {
  // Clear where nothing is drawn, so the Grid shows through behind the Cascade.
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
  renderer.setPixelRatio(pixelRatio);
  // What shows through glass is read from a picture of the scene without its glass, and the read
  // softens it by about a pixel of that picture. So the picture is always taken at the highest
  // pixel ratio, and on a screen with fewer pixels a Cover behind glass stays sharp.
  renderer.transmissionResolutionScale = MAX_PIXEL_RATIO / pixelRatio;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const scene = new THREE.Scene();
  // The page's paper, wholly clear: what the scene is cleared to.
  const pagePaper = new THREE.Color(getComputedStyle(pane).getPropertyValue('--surface').trim());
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
  // The Disc: a Disc face of glossy graphite, a little lighter than the black plastic, which
  // reflects the studio's light bars softly; silver on its edge and its underside. Its Clear
  // ring is the Glass's material.
  const graphite = new THREE.MeshStandardMaterial({ color: 0x45474d, metalness: 0.6, roughness: 0.1 });
  const sheen: SheenUniforms = { sheenTurn: { value: 0 }, sheenShift: { value: 0 }, sheenStrength: { value: 0 } };
  // Until a Case's Disc stickers are composed, its Disc face is bare.
  const bare = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  bare.needsUpdate = true;
  const stickers = { value: bare as THREE.Texture };
  drawDiscFace(graphite, sheen, stickers);
  const silver = new THREE.MeshStandardMaterial({ color: 0xd8dadc, metalness: 1, roughness: 0.25 });
  const glassEnvironment = glassStudio(renderer);
  // Physical glass: it transmits and refracts what is behind it, and it is colourless, so a
  // Cover is not tinted. Drawing it costs a second pass over everything that is not glass.
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0,
    transmission: 1,
    ior: GLASS_IOR,
    thickness: GLASS_THICKNESS,
    envMap: glassEnvironment,
    envMapIntensity: GLASS_STUDIO_BRIGHTNESS,
    // Clear where there is nothing behind it: see `seeThroughToThePage`.
    transparent: true,
    premultipliedAlpha: true,
  });
  seeThroughToThePage(glass);
  // The fallback where the Cascade is not smooth with physical glass: glass that draws only
  // its reflections, added on top of what is behind it. It costs no second pass.
  const reflections = new THREE.MeshPhysicalMaterial({
    color: 0x000000,
    roughness: 0.02,
    ior: GLASS_IOR,
    envMap: glassEnvironment,
    // Where one pane is seen through another their reflections add up, so each has half.
    envMapIntensity: GLASS_STUDIO_BRIGHTNESS / 2,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  // The Clear ring is the Glass's material, physical and fallback, but it reflects the studio
  // the rest of the Disc does, so its moulded rings catch the light bars.
  const ringGlass = glass.clone();
  seeThroughToThePage(ringGlass);
  const ringReflections = reflections.clone();
  ringGlass.envMap = ringReflections.envMap = scene.environment;
  ringGlass.envMapIntensity = 1;
  // Its two faces are seen one through the other, so in the fallback each has half.
  ringReflections.envMapIntensity = 0.5;
  // The fallback of each physical glass.
  const fallbackOf = new Map<THREE.Material, THREE.Material>([
    [glass, reflections],
    [ringGlass, ringReflections],
  ]);
  const shared: Record<Exclude<CaseMaterial, 'portada' | 'contraportada'>, THREE.Material> = {
    plastico_transparente: glass,
    plastico_negro: plastic,
    papel: paper,
    cd_cara_vista: graphite,
    cd_anillo_transparente: ringGlass,
    cd_canto: silver,
    cd_cara_lectura: silver,
  };
  const disposables: { dispose(): void }[] = [
    plastic,
    paper,
    graphite,
    bare,
    silver,
    glass,
    reflections,
    ringGlass,
    ringReflections,
    scene.environment,
    glassEnvironment,
  ];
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
  // For each Case: its lid, which turns about the hinge with what hangs from it, and its plain
  // tray, which the interior takes the place of while the Case is out of the Cascade.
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
      if (part.drawnIn === 'cascade') plainTray.push(mesh);
    }
    lids.push(lid);
    plainTrays.push(plainTray);
    cascade.add(group);
    return group;
  });
  // The interior is the Held Case's alone: one set of meshes, put in whichever Case is out of
  // the Cascade, in place of its plain tray.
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
  // The closed Case's width, in Case sizes.
  const closedWidth = reach.max.x - reach.min.x;
  // Its thickness, where its middle is and how far under it its foot.
  const closedDepth = reach.max.z - reach.min.z;
  const middle = reach.getCenter(new THREE.Vector3());
  const footUnder = (reach.max.y - reach.min.y) / 2;

  // Each Case's Float shadow: a flat picture in night that faces the camera, under the Case's
  // foot. It is not part of what the physical glass shows through itself.
  const night = new THREE.Color(getComputedStyle(pane).getPropertyValue('--night').trim());
  const shadowPrint = shadowPicture();
  const shadowShape = new THREE.PlaneGeometry();
  disposables.push(shadowPrint, shadowShape);
  const shadows = cases.map(() => {
    const ink = new THREE.MeshBasicMaterial({ map: shadowPrint, color: night, transparent: true, depthWrite: false });
    disposables.push(ink);
    const shadow = new THREE.Mesh(shadowShape, ink);
    shadow.visible = false;
    shadow.renderOrder = -1;
    scene.add(shadow);
    return shadow;
  });

  // Each Case's Disc stickers, composed the first time it becomes the Held Case and kept.
  const discStickers = new Map<number, Promise<THREE.Texture>>();
  /**
   * Lays the Disc stickers of this Case over the Disc face, once they are composed. On a narrow
   * screen the Disc is too small for their words to be read, and it carries none: they are not
   * even composed. Crossing the mobile width lays them anew.
   */
  function stickOn(index: number) {
    stickers.value = bare;
    delete canvas.dataset.discStickers;
    if (mobile.matches) return;
    let composed = discStickers.get(index);
    if (!composed) {
      composed = prints[index].discStickers().then((image) => {
        const texture = new THREE.CanvasTexture(image);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        // The image's top is the Disc face's top, as glTF's UVs are.
        texture.flipY = false;
        texture.premultiplyAlpha = true;
        // Sent to the graphics card now, rather than in the middle of a frame of the Approach.
        renderer.initTexture(texture);
        disposables.push(texture);
        return texture;
      });
      discStickers.set(index, composed);
    }
    composed.then(
      (texture) => {
        // The interior may have moved on to another Case in the meantime.
        if (lifted !== index) return;
        stickers.value = texture;
        canvas.dataset.discStickers = String(index);
        wake();
      },
      // Without its Disc stickers, the Disc face stays bare.
      () => discStickers.delete(index),
    );
  }

  const raycaster = new THREE.Raycaster();
  raycaster.layers.enableAll();
  const mobile = matchMedia(MOBILE_QUERY);
  /** The set in use. It is read again on every frame, so the settings can change under the scene. */
  const current = () => settings[mobile.matches ? 'mobile' : 'desktop'];
  let target = 0;
  // Unset until the first `show`, which is drawn as it is rather than animated to.
  let progress: number | undefined;
  // Nothing is drawn while the pane is off screen.
  let visible = false;
  // No frames run while the pane is on screen but cannot be seen (`seen`).
  let inSight = true;
  // How far through its cycle the Float is, from 0 to 1: it stands still while the pane is off
  // screen.
  let floated = 0;
  // Where the cursor is over the pane, from -1 to 1 each way and 0 at the centre, where it
  // also counts as being once it leaves. The tilt follows it.
  const cursor = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  // The Sheen follows the cursor too, anywhere over the pane, but only while the Case is open:
  // as if the visitor tilted the Disc in the hand. At any other time it is at rest.
  const sheenTilt = new THREE.Vector2();
  const AT_REST = new THREE.Vector2();
  // How far through the Approach the scene was last told it is.
  let approached = 0;
  // The Case that is out of the Cascade: held, or on its way there or back.
  let lifted: number | undefined;
  // Whether that Case is held: it has arrived, and has not set off back.
  let holding = false;
  // How far out it is: 0 in its place in the Cascade, 1 held.
  let lift = 0;
  // Whether it has been moved or turned since the last frame.
  let movedThisFrame = false;
  // How the visitor has turned it: radians about the vertical axis, and of tilt.
  const turned = { yaw: 0, tilt: 0 };
  // Whether the Held Case is to be open, and how far open it is: 0 closed, 1 open.
  let wantOpen = false;
  let openness = 0;
  // The shares of the pane's width, from its left edge and from its right, that the Held Case stands clear of.
  // And the share of its height, from its bottom edge, that its Float shadow is kept out of.
  const kept = { left: 0, right: 0, below: 0 };
  // Whether it was asked to close during the opening.
  let closeAfterOpening = false;
  // The relief under way: the Case that is leaving, how it was left turned, where it set off
  // from, in pane widths to the right of the held pose, and how far through the relief is.
  let relief: { leaving: number; yaw: number; tilt: number; from: number; through: number } | undefined;
  canvas.dataset.case = 'cascade';
  /** Has the Case that is out of the Cascade turned this way, as far as its tilt goes, and says so in `data-turn`. */
  function setTurn(yaw: number, heldTilt: number) {
    const limit = THREE.MathUtils.degToRad(current().held.tiltLimit);
    turned.yaw = yaw;
    turned.tilt = THREE.MathUtils.clamp(heldTilt, -limit, limit);
    const degrees = (angle: number) => Math.round(THREE.MathUtils.radToDeg(angle));
    canvas.dataset.turn = `${degrees(turned.yaw)} ${degrees(turned.tilt)}`;
  }
  setTurn(0, 0);
  /** Takes a Case out of the Cascade, or with no Case, has the one that is out be in it again. */
  function takeOut(index?: number) {
    if (lifted !== undefined) {
      cases[lifted].remove(interior);
      cases[lifted].traverse((part) => part.layers.set(0));
      lids[lifted].rotation.y = 0;
      for (const tray of plainTrays[lifted]) tray.visible = true;
    }
    lifted = index;
    openness = 0;
    setTurn(0, 0);
    if (index !== undefined) {
      cases[index].add(interior);
      cases[index].traverse((part) => part.layers.set(HELD_LAYER));
      stickOn(index);
      for (const tray of plainTrays[index]) tray.visible = false;
    }
  }
  /** How far to the right of the held pose the arriving Case is, in pane widths: none but during a relief. */
  const arriving = () => (relief ? 1 - THREE.MathUtils.smootherstep(relief.through, 0, 1) : 0);
  /** Ends the relief at once: the Case that was leaving is in the Cascade again. */
  function endRelief() {
    if (!relief) return;
    cases[relief.leaving].traverse((part) => part.layers.set(0));
    relief = undefined;
  }
  /**
   * Starts the relief of the Held Case, which is shut, with the front Case. A Case that was
   * arriving still is relieved from where it had got to.
   */
  function startRelief(front: number) {
    const leaving = lifted!;
    const from = arriving();
    const { yaw, tilt: heldTilt } = turned;
    endRelief();
    takeOut(front);
    // It is drawn with the Held Case, over the pane, until it has left.
    cases[leaving].traverse((part) => part.layers.set(HELD_LAYER));
    relief = { leaving, yaw, tilt: heldTilt, from, through: 0 };
  }
  /**
   * Has the front Case as far out of the Cascade as the Approach has got, by the settings in
   * use: they can change under the scene, so this is worked out again on every frame.
   */
  function bringOut() {
    const { from, to } = current().approach;
    lift = to > from ? THREE.MathUtils.clamp((approached - from) / (to - from), 0, 1) : approached < 1 ? 0 : 1;
    const front = Math.round(target);
    if (lift > 0 && lifted === undefined) takeOut(front);
    if (holding === (lift === 1)) return;
    holding = lift === 1;
    if (holding) canvas.dataset.case = 'held';
    else {
      // It has set off back: it closes on its way, and a relief is over. One that was waiting
      // for the Case to close is not made: the front Case takes its place at once.
      wantOpen = false;
      closeAfterOpening = false;
      endRelief();
      if (lifted !== undefined && lifted !== front) {
        shut();
        takeOut(front);
      }
      canvas.dataset.case = 'cascade';
    }
    reportState();
  }
  /** Closes the Case that is out of the Cascade at once, with no closing to be seen. */
  function shut() {
    wantOpen = false;
    closeAfterOpening = false;
    openness = 0;
    if (lifted !== undefined) lids[lifted].rotation.y = 0;
    if (holding) canvas.dataset.case = 'held';
    reportState();
  }
  function state(): CascadeScene['state'] {
    if (!holding) return 'cascade';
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
  const facing = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const heldPosition = new THREE.Vector3();
  const heldFacing = new THREE.Quaternion();
  const heldTurn = new THREE.Euler();
  const openingTurn = new THREE.Quaternion();
  const VERTICAL = new THREE.Vector3(0, 1, 0);
  const heldScale = new THREE.Vector3();
  const pose = new THREE.Matrix4();
  const intoCascade = new THREE.Matrix4();

  // Which glass the Cases are drawn with, readable from outside the scene.
  const panes: { mesh: THREE.Mesh; physical: THREE.Material; reflections: THREE.Material }[] = [];
  for (const group of [...cases, interior]) {
    group.traverse((part) => {
      if (!(part instanceof THREE.Mesh)) return;
      const fallback = fallbackOf.get(part.material);
      if (fallback) panes.push({ mesh: part, physical: part.material, reflections: fallback });
    });
  }
  function glaze(name: 'physical' | 'reflections') {
    for (const pane of panes) pane.mesh.material = pane[name];
    canvas.dataset.glass = name;
  }
  glaze('physical');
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
      glaze('reflections');
      return;
    }
    if (median > slow * WORTH_FALLING_BACK) glaze('physical');
    settled = true;
  }

  // Where the Float has a Case that has all of it: how far up, how far leant and nodded, in
  // radians, and how much larger, as a share of its size.
  // And how far up its rise that is, from -1 at the bottom to 1 at the top.
  const afloat = { rise: 0, lean: 0, nod: 0, swell: 0, up: 0 };
  // How much of the Float each Case has, from none to all of it.
  const floats = cases.map(() => 0);
  const floatTurn = new THREE.Quaternion();
  const floatAngles = new THREE.Euler();
  const toMiddle = new THREE.Vector3();
  /**
   * Moves a pose as far as the Float has a Case with this much of it. The lean and the nod are
   * about the axes the pose is given in, which are the screen's, whichever way the Case faces,
   * and they and the swell leave the Case's middle where it is.
   */
  function setAfloat(strength: number, at: THREE.Vector3, turnedTo: THREE.Quaternion, sized: THREE.Vector3) {
    floatTurn.setFromEuler(floatAngles.set(afloat.nod * strength, 0, afloat.lean * strength));
    const swell = 1 + afloat.swell * strength;
    toMiddle.copy(middle).multiply(sized).applyQuaternion(turnedTo);
    at.add(toMiddle).sub(toMiddle.applyQuaternion(floatTurn).multiplyScalar(swell));
    at.y += afloat.rise * strength;
    turnedTo.premultiply(floatTurn);
    sized.multiplyScalar(swell);
  }
  const sideways = new THREE.Vector3();
  const under = new THREE.Vector3();
  /** How far down the canvas a point of the scene is drawn, in CSS pixels. */
  const downCanvas = (point: THREE.Vector3) => ((1 - point.project(camera).y) / 2) * canvas.clientHeight;
  /**
   * Draws a Case's Float shadow under where the Case stands, which is this pose in the scene's
   * space, the Float aside: as strong as that Case's Float, smaller and fainter the higher the
   * Float has it, and as narrow as the Case is seen. `out` is how far out of the Cascade the Case
   * is: held, it has no Float shadow where one would reach into the part of the pane kept clear
   * below, and on its way there it loses it by degrees.
   */
  function castShadow(index: number, at: THREE.Vector3, turnedTo: THREE.Quaternion, sized: THREE.Vector3, out: number) {
    const shadow = shadows[index];
    const strength = floats[index];
    shadow.visible = false;
    if (!strength) return;
    const size = sized.x;
    const up = afloat.up * strength;
    // The Case's width and its thickness, as much of each as is seen from the front.
    const seen =
      closedWidth * Math.abs(sideways.set(1, 0, 0).applyQuaternion(turnedTo).x) +
      closedDepth * Math.abs(sideways.set(0, 0, 1).applyQuaternion(turnedTo).x);
    const width = seen * size * SHADOW_WIDTH * (1 - SHADOW_GIVE * up);
    const flat = Math.min(closedWidth * SHADOW_FLAT, seen * SHADOW_WIDTH * SHADOW_MOST_FLAT) * size;
    const height = flat * (1 - SHADOW_GIVE * up);
    under.copy(middle).multiplyScalar(size).applyQuaternion(turnedTo).add(at);
    under.y -= (footUnder + SHADOW_GAP) * size + height / 2;
    shadow.position.copy(under);
    shadow.scale.set(width, height, 1);
    // There is room for it where its foot at its largest, with the Case at the bottom of its
    // rise, is clear of the part kept clear below: all of it by a whole Float shadow's height,
    // and less and less of it nearer, so it neither blinks with the Float nor goes at a stroke.
    under.y = shadow.position.y + height / 2 - flat * (1 + SHADOW_GIVE);
    camera.updateMatrixWorld();
    const foot = downCanvas(under);
    under.y += flat;
    const tall = foot - downCanvas(under);
    const room = THREE.MathUtils.clamp(((1 - kept.below) * canvas.clientHeight - foot) / tall, 0, 1);
    const darkness = current().float.shadow * strength * (1 - SHADOW_FADE * up) * (1 - out * (1 - room));
    (shadow.material as THREE.MeshBasicMaterial).opacity = darkness;
    shadow.visible = darkness > 0.001;
    // With its Case: over the pane while the Case is out of the Cascade.
    shadow.layers.set(index === lifted || index === relief?.leaving ? HELD_LAYER : 0);
  }
  /** Says in `data-float-shadow` where a Float shadow is drawn and how dark, or that there is none. */
  function sayShadow(shadow: THREE.Mesh | undefined) {
    if (!shadow?.visible) {
      delete canvas.dataset.floatShadow;
      return;
    }
    const { position: at, scale: sized } = shadow;
    under.set(at.x - sized.x / 2, at.y + sized.y / 2, at.z).project(camera);
    const left = ((under.x + 1) / 2) * canvas.clientWidth;
    const top = ((1 - under.y) / 2) * canvas.clientHeight;
    under.set(at.x + sized.x / 2, at.y - sized.y / 2, at.z).project(camera);
    const right = ((under.x + 1) / 2) * canvas.clientWidth;
    const bottom = ((1 - under.y) / 2) * canvas.clientHeight;
    const darkness = (shadow.material as THREE.MeshBasicMaterial).opacity;
    const said = [...[left, top, right, bottom].map((edge) => edge.toFixed(1)), darkness.toFixed(3)].join(' ');
    if (canvas.dataset.floatShadow !== said) canvas.dataset.floatShadow = said;
  }
  /** Says in `data-float` where the Float has the front Case, which has this much of it. */
  function sayFloat(strength: number) {
    const said = [
      afloat.rise * strength,
      THREE.MathUtils.radToDeg(afloat.lean * strength),
      THREE.MathUtils.radToDeg(afloat.nod * strength),
      1 + afloat.swell * strength,
    ]
      // Without the sign of a nought.
      .map((value) => Number(value.toFixed(4)) + 0)
      .join(' ');
    if (canvas.dataset.float !== said) canvas.dataset.float = said;
  }

  const corner = new THREE.Vector3();
  /** Says in `data-case-box` where on the canvas a Case is about to be drawn, lid and tray. */
  function sayBox(group: THREE.Group) {
    camera.updateMatrixWorld();
    cascade.updateMatrixWorld(true);
    let left = Infinity;
    let top = Infinity;
    let right = -Infinity;
    let bottom = -Infinity;
    group.traverse((part) => {
      if (!(part instanceof THREE.Mesh) || !part.visible) return;
      if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
      const { min, max } = part.geometry.boundingBox as THREE.Box3;
      for (let i = 0; i < 8; i++) {
        corner
          .set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z)
          .applyMatrix4(part.matrixWorld)
          .project(camera);
        const x = ((corner.x + 1) / 2) * canvas.clientWidth;
        const y = ((1 - corner.y) / 2) * canvas.clientHeight;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    });
    canvas.dataset.caseBox = [left, top, right, bottom].map(Math.round).join(' ');
  }

  function draw() {
    if (!visible) return;
    const inUse = current();
    camera.position.set(inUse.camera.posX, inUse.camera.posY, inUse.camera.dolly);
    camera.fov = inUse.camera.fov;
    camera.updateProjectionMatrix();

    const { right, rise, depth } = inUse.cascade;
    const { yaw, roll, size } = inUse.case;
    const { pushX, pushY } = inUse.parallax;
    const { float } = inUse;
    // From one side of the scene to the other the wedges turn by the whole of their travel.
    sheen.sheenTurn.value = (THREE.MathUtils.degToRad(inUse.sheen.travel) / 2) * sheenTilt.x;
    sheen.sheenShift.value = SHEEN_COLOUR_SHIFT * sheenTilt.y;
    sheen.sheenStrength.value = inUse.sheen.strength;
    const rad = THREE.MathUtils.degToRad;
    // Where the Float has a Case that has all of it, at this point of its cycle.
    const wave = (behind: number) => Math.sin(FULL_TURN * (floated - behind));
    afloat.rise = wave(0) * float.height;
    afloat.lean = wave(LEAN_BEHIND) * rad(float.lean);
    afloat.nod = wave(NOD_BEHIND) * rad(float.nod);
    afloat.swell = wave(0) * float.swell;
    afloat.up = wave(0);
    // A passed Case carries on the way the Cases were coming, away from the side the Cascade runs to.
    const exit = -(Math.sign(right) || 1) * EXIT_SIDEWAYS * size;
    cascade.rotation.set(rad(tilt.y * pushY), rad(tilt.x * pushX), 0);
    cascade.updateMatrix();
    cases.forEach((group, i) => {
      // How many steps behind the front this Case stands; negative once it has been passed.
      const behind = i - (progress ?? target);
      // A Case that is out of the Cascade is seen all the way back, even to a place it has passed.
      group.visible = behind > PASSED_AT || i === lifted;
      if (behind >= 0) group.position.set(behind * right, behind * rise, -behind * depth);
      else group.position.set(-behind * exit, 0, -behind * EXIT_TOWARDS_CAMERA);
      group.rotation.set(0, rad(yaw), rad(roll));
      group.scale.setScalar(size);
      // Only the front Case has the Float. One on its way to the front or away from it has as
      // much of it as it is there, so the Float neither starts nor stops with a jump.
      floats[i] = Math.max(0, 1 - Math.abs(behind));
      // It comes to a stop as the Case opens, and returns as it closes.
      if (i === lifted) floats[i] *= 1 - THREE.MathUtils.smootherstep(openness, 0, 1);
      // A Case that is out of the Cascade is set afloat where it is taken to, further down.
      if (i !== lifted && i !== relief?.leaving) {
        castShadow(i, position.copy(group.position).applyMatrix4(cascade.matrix), facing.copy(cascade.quaternion).multiply(group.quaternion), group.scale, 0);
        setAfloat(floats[i], group.position, group.quaternion, group.scale);
      }
    });
    if (lifted !== undefined) {
      // The lifted Case stands between its place in the Cascade, tilt included, and the held
      // pose, which has none. The Float moves it from there, wherever that is.
      const group = cases[lifted];
      const { held } = inUse;
      // A tilt limit that was lowered since holds for a Case left tilted past it.
      if (Math.abs(turned.tilt) > rad(held.tiltLimit)) setTurn(turned.yaw, turned.tilt);
      const out = THREE.MathUtils.smootherstep(lift, 0, 1);
      // The held pose itself goes from closed to open: the lid turns about the hinge while the
      // Case makes one full turn, moves until its hinge is at the centre of the pane's free
      // part, or as far from it as the settings shift it, and shrinks as much as its spread
      // needs to fit its share of that part's width. The open lid slants towards the camera, so
      // it is drawn larger than its share of the spread.
      const eased = THREE.MathUtils.smootherstep(openness, 0, 1);
      lids[lifted].rotation.y = -LID_OPEN * eased;
      const paneWidth = 2 * (camera.position.z - held.z) * Math.tan(rad(camera.fov / 2)) * camera.aspect;
      const freeWidth = paneWidth * (1 - kept.left - kept.right);
      const freeCentre = ((kept.left - kept.right) * paneWidth) / 2;
      // Closed and facing the front, it fits the free part.
      const closedSize = Math.min(held.heldSize, (HELD_FILL * freeWidth) / closedWidth);
      const openSize = Math.min(held.openSize, (held.openFill * freeWidth) / spread);
      const size = THREE.MathUtils.lerp(closedSize, openSize, eased);
      const closedX = freeCentre + held.x;
      const x = THREE.MathUtils.lerp(closedX, held.openShift + freeCentre - model.hinge.x * openSize, eased);
      cascade.updateMatrixWorld(true);
      intoCascade.copy(cascade.matrixWorld).invert();
      if (relief) {
        // The relieved Case goes from the held pose, as it was left turned, a whole pane to the
        // left, where none of it is on screen.
        const leaving = cases[relief.leaving];
        const gone = THREE.MathUtils.smootherstep(relief.through, 0, 1);
        const along = relief.from - gone * (1 + relief.from);
        leaving.visible = true;
        position.set(camera.position.x + closedX + along * paneWidth, camera.position.y + held.y, held.z);
        facing.setFromEuler(heldTurn.set(relief.tilt, relief.yaw, 0));
        castShadow(relief.leaving, position, facing, scale.setScalar(closedSize), 1);
        setAfloat(floats[relief.leaving], position, facing, scale);
        pose
          .compose(position, facing, scale)
          .premultiply(intoCascade)
          .decompose(leaving.position, leaving.quaternion, leaving.scale);
      }
      group.matrixWorld.decompose(position, facing, scale);
      // In a relief the new Case arrives from a whole pane to the right.
      position.lerp(heldPosition.set(camera.position.x + x + arriving() * paneWidth, camera.position.y + held.y, held.z), out);
      // Turned about the vertical axis first, then tilted towards the camera or away from it.
      // The opening's full turn is about the Case's own vertical axis, and is made on top of
      // that: on the way back to the Cascade it is unmade as a turn, not cut short.
      facing
        .slerp(heldFacing.setFromEuler(heldTurn.set(turned.tilt, turned.yaw, 0)), out)
        .multiply(openingTurn.setFromAxisAngle(VERTICAL, FULL_TURN * eased));
      scale.lerp(heldScale.setScalar(size), out);
      // The Case stays in the Cascade's group: its pose is brought into the group's space.
      pose
        .compose(position, facing, scale)
        .premultiply(intoCascade)
        .decompose(group.position, group.quaternion, group.scale);
      sayBox(group);
      castShadow(lifted, position, facing, scale, out);
      setAfloat(floats[lifted], position, facing, scale);
      pose
        .compose(position, facing, scale)
        .premultiply(intoCascade)
        .decompose(group.position, group.quaternion, group.scale);
    } else delete canvas.dataset.caseBox;
    sayFloat(floats[Math.round(target)] ?? 0);
    sayShadow(shadows[Math.round(target)]);
    // The Cascade goes up with the page: it is drawn through a window on the scene that is as
    // far down as the Approach has got, so it leaves by the top exactly as the page would take
    // it. At the end of the Approach none of it is left on the pane, and it is not drawn.
    renderer.clear();
    if (approached < 1) {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (approached > 0) camera.setViewOffset(width, height, 0, approached * height, width, height);
      renderer.autoClear = false;
      renderer.render(scene, camera);
      renderer.autoClear = true;
      camera.clearViewOffset();
    }
    if (lifted !== undefined) {
      // Over what is drawn already, and in front of all of it, where the pane itself has it.
      camera.layers.set(HELD_LAYER);
      renderer.autoClear = false;
      renderer.clearDepth();
      renderer.render(scene, camera);
      renderer.autoClear = true;
      camera.layers.set(0);
    }
  }

  // Frames run only while the pane is on screen and can be seen. The Float never rests, so there they run on,
  // every one of them drawn: at fewer the Float would be seen to step.
  let frame = 0;
  let last = 0;
  // Whether the frame before this one was drawn with the Cascade in motion.
  let inMotion = false;
  function tick(now: number) {
    frame = 0;
    const frameTime = now - last;
    const dt = Math.min(frameTime / 1000, 0.1);
    last = now;
    floated = (floated + dt / current().float.period) % 1;
    progress = progress ?? target;
    bringOut();
    const sheenTowards = state() === 'open' ? cursor : AT_REST;
    const resting =
      progress === target &&
      tilt.equals(cursor) &&
      sheenTilt.equals(sheenTowards) &&
      openness === (wantOpen ? 1 : 0) &&
      !relief &&
      !movedThisFrame;
    movedThisFrame = false;
    // Only frames between two drawn in motion count: at rest there is only the Float to draw.
    // Nor do frames with a Case out of the Cascade: that Case is drawn a second time, with its
    // interior, and its frames say nothing of how smooth the Cascade is.
    if (inMotion && !resting && lifted === undefined) judge(frameTime);
    else frameTimes = [];
    inMotion = !resting;
    progress += (target - progress) * Math.min(1, dt * CATCH_UP);
    if (Math.abs(target - progress) < SETTLED) progress = target;
    tilt.lerp(cursor, Math.min(1, dt * TILT_CATCH_UP));
    if (tilt.distanceTo(cursor) < SETTLED) tilt.copy(cursor);
    sheenTilt.lerp(sheenTowards, Math.min(1, dt * SHEEN_CATCH_UP));
    if (sheenTilt.distanceTo(sheenTowards) < SETTLED) sheenTilt.copy(sheenTowards);
    // The Held Case opens and closes by the clock, however slow the frames, so each takes the
    // time it is meant to. The opening runs both ways, so closing mid-way reverses it from
    // where it is.
    const elapsed = frameTime / 1000;
    const { openTime, closeTime } = current().held;
    if (!holding) {
      // A Case that set off back open closes on its way, by the clock: the Approach does not wait
      // for it. It is in the Cascade again once it is in its place and shut.
      openness = Math.max(0, openness - elapsed / SET_OFF_CLOSE_TIME);
      if (lift === 0 && openness === 0 && lifted !== undefined) takeOut();
    } else {
      // The Held Case is to be relieved while another Case is at the front. It closes first, as
      // fast as one that sets off back, and the relief starts once it is shut.
      const front = Math.round(target);
      const toRelieve = lifted !== undefined && lifted !== front;
      if (toRelieve && openness === 0) startRelief(front);
      if (relief) {
        relief.through = Math.min(1, relief.through + elapsed / current().held.reliefTime);
        if (relief.through === 1) endRelief();
      }
      if (!wantOpen) openness = Math.max(0, openness - elapsed / (toRelieve ? SET_OFF_CLOSE_TIME : closeTime));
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
    draw();
    if (visible && inSight) frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame || !visible || !inSight) return;
    inMotion = false;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // Only a mouse has a cursor to tilt toward; a finger on the pane is a drag or a scroll.
  function followCursor(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return;
    const box = pane.getBoundingClientRect();
    cursor.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      ((event.clientY - box.top) / box.height) * 2 - 1,
    );
  }
  const rest = () => cursor.set(0, 0);
  pane.addEventListener('pointermove', followCursor);
  pane.addEventListener('pointerleave', rest);

  function resize() {
    // The pane's own size, not the size it is seen at: the Passage shows it smaller while it
    // comes up, and it would be drawn with that few pixels for good.
    const width = pane.clientWidth;
    const height = pane.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    draw();
  }

  const onScreen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) shut();
    draw();
    wake();
  });
  onScreen.observe(pane);
  const resized = new ResizeObserver(resize);
  resized.observe(pane);
  // Crossing the mobile width swaps the settings in use: the Case that is out of the Cascade is
  // shut and faces the front again, and its Disc is laid anew.
  function swapSettings() {
    endRelief();
    shut();
    if (lifted !== undefined) takeOut(lifted);
    bringOut();
    draw();
  }
  mobile.addEventListener('change', swapSettings);
  // Last, so a scene that failed to build leaves no canvas behind.
  pane.prepend(canvas);

  return {
    show(next) {
      const front = Math.round(next);
      const changed = front !== Math.round(target);
      target = next;
      // The Case that is out of the Cascade is always the one at the front. A Held Case is
      // relieved by it, on the next frame if it is shut and once it has closed if not; one on
      // its way out or back is swapped for it at once.
      if (changed && lifted !== undefined) {
        if (holding) {
          wantOpen = false;
          closeAfterOpening = false;
          reportState();
        } else {
          shut();
          takeOut(front);
        }
        movedThisFrame = true;
        wake();
      }
      if (progress === undefined) {
        progress = next;
        draw();
      }
    },
    caseAt(clientX, clientY) {
      // The Cases stand where the last frame drew them.
      const box = canvas.getBoundingClientRect();
      if (!visible || !box.width || !box.height) return null;
      /** The nearest of these Cases under the point, once they have gone up this share of the pane's height. */
      const under = (groups: THREE.Group[], risen: number) => {
        const point = new THREE.Vector2(
          ((clientX - box.left) / box.width) * 2 - 1,
          1 - ((clientY - box.top + risen * box.height) / box.height) * 2,
        );
        raycaster.setFromCamera(point, camera);
        return raycaster.intersectObjects(groups)[0];
      };
      // The Case that is out of the Cascade is drawn over the rest, where the pane has it. The
      // Cascade is as far up as the Approach has got, until none of it is left on the pane. A
      // Case that has been passed is not there to be pressed.
      const inCascade = cases.filter((group, i) => group.visible && i !== lifted);
      const hit =
        (lifted !== undefined ? under([cases[lifted]], 0) : undefined) ??
        (approached < 1 ? under(inCascade, approached) : undefined);
      // A part is in its Case, or in the lid or the interior that is.
      for (let part = hit?.object.parent; part; part = part.parent) {
        const index = cases.indexOf(part as THREE.Group);
        if (index >= 0) return index;
      }
      return null;
    },
    approach(next) {
      const asked = THREE.MathUtils.clamp(next, 0, 1);
      if (asked === approached) return;
      approached = asked;
      bringOut();
      movedThisFrame = true;
      wake();
    },
    seen(is) {
      if (is === inSight) return;
      inSight = is;
      wake();
    },
    turn(right, down) {
      if (state() !== 'held') return;
      setTurn(turned.yaw + right * TURN_PER_PIXEL, turned.tilt + down * TURN_PER_PIXEL);
      movedThisFrame = true;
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
    keepClear(left, right, below = 0) {
      // Short of all of it: each side gives way in proportion.
      const most = 0.9;
      const asked = Math.max(0, left) + Math.max(0, right);
      const fit = asked > most ? most / asked : 1;
      const next = { left: Math.max(0, left) * fit, right: Math.max(0, right) * fit, below: THREE.MathUtils.clamp(below, 0, 1) };
      if (next.left === kept.left && next.right === kept.right && next.below === kept.below) return;
      Object.assign(kept, next);
      wake();
    },
    dispose() {
      cancelAnimationFrame(frame);
      onScreen.disconnect();
      resized.disconnect();
      mobile.removeEventListener('change', swapSettings);
      pane.removeEventListener('pointermove', followCursor);
      pane.removeEventListener('pointerleave', rest);
      for (const item of disposables) item.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
