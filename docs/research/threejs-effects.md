# The 3D effects: how they are built, and where WebGPU and TSL fit

Research note, 2026-12-22, branch `review-defects` at `ebff5dd`. It documents the code as it stands and weighs ways to improve it. Nothing here is decided: decisions belong in `docs/adr/`.

Terms are the ones in `GLOSSARY.md`. Repo claims cite `path:line`. Facts about three.js cite the installed source under `node_modules/three/` (version 0.187.0), which wins over the web docs where the two differ. External facts cite a URL.

## 1. Summary

- **Only two effects use three.js**: the Portrait trail (`src/scripts/portrait.ts`) and the Cascade scene, which is everything 3D in Journey: the Cases, the Glass, the Disc with its Sheen and Disc stickers, the Float and the Float shadow (`src/scripts/cascade-scene.ts`, `src/scripts/case-model.ts`).
- **The animated background is not three.js.** The Grid, the Ribbon and the Pointer halo are drawn with Canvas 2D (`src/scripts/grid.ts:84`). So is the Loading screen (`src/scripts/loading-screen.ts:51`). They are documented in section 5 because they were asked about, and because the Grid is the one effect a shader would change the most.
- There are **three hand-written shaders**: the Portrait trail's fragment shader, the Disc face patch (Disc stickers, vinyl, Sheen) and the Glass patch. The last two are injected into three.js's built-in materials with `onBeforeCompile`, which `WebGPURenderer` does not run.
- **Recommendation: do not migrate to `WebGPURenderer` now.** Nothing on the site needs what WebGPU adds, the migration costs about 88 KB of gzipped JavaScript, the renderer is still called experimental by its own manual, and the Glass, the look ADR-0001 exists for, would have to be rewritten on different primitives. Four cheaper changes are worth more first (section 9). Then a time-boxed prototype can answer the WebGPU question with measurements (section 8).

## 2. What is installed

| Package | Version | Source |
| --- | --- | --- |
| `three` | `^0.187.0`, installed 0.187.0 (r187) | `package.json:25`, `node_modules/three/package.json` |
| `@types/three` | `^0.187.0` | `package.json:31` |

There is no other 3D dependency: no post-processing library, no Draco, Meshopt or KTX2 decoder. The one addon used is `GLTFLoader` (`src/scripts/case-model.ts:7`).

The installed package exposes the entry points that matter here (`node_modules/three/package.json`, `exports`):

- `three` → `build/three.module.js`: `WebGLRenderer` and the classic materials.
- `three/webgpu` → `build/three.webgpu.js`: `WebGPURenderer`, the node materials, `RenderPipeline`.
- `three/tsl` → `build/three.tsl.js`: the TSL functions.
- All three import the shared `build/three.core.js`.

What the site ships today, from the `dist/` folder found on disk (built 2026-12-22 09:49, not rebuilt for this note):

| Chunk | Raw | Gzip | Loaded by |
| --- | --- | --- | --- |
| `three.module.*.js` | 753,417 B | 191,369 B | Portrait and Cascade scene |
| `case-model.*.js` (with `GLTFLoader`) | 49,183 B | 14,856 B | Journey |
| `cascade-scene.*.js` | 17,170 B | 7,371 B | Journey |
| `disc-stickers.*.js` | 12,003 B | 5,175 B | first Held Case |
| `back-cover.*.js` | 3,270 B | 1,710 B | Journey |
| `public/models/case.glb` | 135,620 B | 39,607 B | Journey |

## 3. The Portrait trail

**Purpose.** The Portrait is a plain image. Where the pointer passes, it fills with square dots in the four palette colours, and the dots thin out as the trail cools (`GLOSSARY.md:72-74`).

**Files.**

- `src/components/Portrait.astro:5-14`: an `<img>` and an empty `<canvas>` in one box. The image is the fallback and what assistive technology reads.
- `src/scripts/portrait.ts`: everything else.
- `src/styles/design-system.css:91-99`: the canvas is hidden until the script sets `data-portrait="ready"`, then the image goes to opacity 0.
- `src/scripts/scale.ts:11-12`: the scale of ADR-0003, which sizes the dots.

**Mounting.** The script runs as soon as the page's scripts do. It is not lazy: `three` is fetched with a dynamic import at mount (`portrait.ts:72`), the image is decoded (`portrait.ts:73`), and a `WebGLRenderer` is built on the canvas with `alpha: true, antialias: false` (`portrait.ts:77`). The Loading screen waits for it: the script settles the `portrait` part whether it mounts or not (`portrait.ts:209-213`, `src/scripts/loading.ts:5`).

**Scene.** One `PlaneGeometry(2, 2)` with a `ShaderMaterial`, a bare `Camera`, no lights (`portrait.ts:117-119`). Blending and the depth test are off (`portrait.ts:104-105`).

**Textures.**

- `uMap`: the image, linear filtering, no mipmaps (`portrait.ts:85-89`). `outputColorSpace` is set to linear so the shader works on the image's sRGB values untouched (`portrait.ts:81-82`).
- `uTrail`: the heat field, a one-channel `DataTexture` with one byte per cell, linear filtering (`portrait.ts:141-143`). A cell is 8 design pixels (`portrait.ts:9`), so a 960 px wide Portrait has about 120 × 100 cells.

**The heat field lives on the CPU.** A `Float32Array` holds the heat (`portrait.ts:138`). Each pointer event stamps soft blobs along the way from the last position, so a fast pointer leaves a stroke (`portrait.ts:181-192`, `portrait.ts:166-178`). Each frame every cell loses `COOLING` per second (`portrait.ts:155-160`), the floats are copied to bytes and the texture is re-uploaded (`portrait.ts:121-124`).

**Vertex shader** (`portrait.ts:15-21`). Passes `uv` on as `vUv` and writes the plane's corners straight to clip space. No matrices.

**Fragment shader** (`portrait.ts:23-60`).

| Uniform | Meaning |
| --- | --- |
| `uMap`, `uTrail` | the image and the heat field |
| `uSize` | the Portrait's size in CSS pixels |
| `uDot` | the dot size, 4 design pixels times the scale (`portrait.ts:8`, `portrait.ts:135`) |
| `uNight`, `uUltramarine`, `uTennisBall`, `uPaper` | the palette, read from the CSS tokens (`portrait.ts:91-92`, `portrait.ts:111-114`) |

1. Turns `vUv` into pixels from the top-left corner and finds the dot the pixel falls in and that dot's centre (`portrait.ts:42-44`).
2. Reads the heat at the dot's centre (`portrait.ts:45`), and the image twice: at the pixel, and at the dot's centre (`portrait.ts:47-48`).
3. Takes the luma of the centre sample and picks one of the four palette colours by threshold (`portrait.ts:51-52`). The dot is opaque where the image is at least half opaque (`portrait.ts:53`).
4. Gives every dot its own switching level from an 8 × 8 Bayer matrix built from three calls of a 2 × 2 one (`portrait.ts:36-38`), and turns the dot on where the heat is above it (`portrait.ts:56`). This is why the trail thins out dot by dot.
5. Mixes image and dot, and writes premultiplied alpha (`portrait.ts:57-58`).

With no heat anywhere the canvas shows exactly the image.

**Loop.** Render on demand. A pointer event starts a `requestAnimationFrame` loop if none is running (`portrait.ts:193-196`), and the loop stops itself once every cell is cold (`portrait.ts:162`). At rest nothing is drawn.

**Resize and pixel ratio.** A `ResizeObserver` on the box resizes the renderer, rebuilds the heat field and redraws (`portrait.ts:130-147`, `portrait.ts:199`). The pixel ratio is capped at 2 and read once (`portrait.ts:83`).

**Reduced motion and fallback.** With reduced motion the script never mounts and the image stays (`portrait.ts:208-212`). If the renderer cannot be built, the image stays (`portrait.ts:76-80`). There are no quality tiers.

**Cleanup.** None: the renderer, the textures and the observer live as long as the page. The one thing disposed is the old heat texture on each resize (`portrait.ts:140`).

## 4. The Cascade scene

**Purpose.** One Case per project in the Cascade, and the Held Case that turns and opens. It is the place where the design system's flat look is broken on purpose: realistic Glass and plastic (ADR-0001, `docs/adr/0001-realistic-cases-and-brand-coloured-covers.md`).

### 4.1 Files

| File | Owns |
| --- | --- |
| `src/components/Journey.astro:26`, `:228-242` | The pane (`[data-pane]`), sticky and one screen tall, and the rule that stretches the scene's canvas over it. |
| `src/scripts/journey.ts` | Decides whether to upgrade the flat list to the Cascade, loads the parts, and turns scroll, pointer and keys into calls on the scene. It holds the Active Case (ADR-0002). |
| `src/scripts/cascade-scene.ts` | The whole scene: renderer, materials, shaders, poses, the loop, picking. It knows nothing about scrolling or content (`cascade-scene.ts:1-9`). Its interface is `CascadeScene` (`cascade-scene.ts:27-81`). |
| `src/scripts/case-model.ts` | Loads `public/models/case.glb` and returns its parts as geometries with material names. |
| `src/scripts/cascade-settings.ts` | Every tunable number, one set for desktop and one for mobile (`cascade-settings.ts:66-92`), and the mobile breakpoint (`cascade-settings.ts:64`). |
| `src/scripts/cover.ts`, `back-cover.ts`, `disc-stickers.ts` (+ `disc-sticker-templates.ts`, `disc-sticker-placement.ts`) | Compose each Case's print on 2D canvases, which the scene uses as textures. |
| `src/scripts/cascade-settings-panel.ts` | A development-only panel that edits the settings live (`journey.ts:370-373`). |
| `assets/3d/case.blend` | The Blender source of the model. |

### 4.2 Mounting

`journey.ts` composes the six Covers first, for the flat list (`journey.ts:45-50`). It upgrades only if the visitor has not asked for reduced motion and a WebGL 2 context can be made (`journey.ts:63`); the probe context is lost again at once (`journey.ts:38-42`).

Then, in parallel (`journey.ts:71-105`): the scene's code, the Case model, and the six Back covers. The Disc stickers are not composed yet. If anything fails, the flat list stays and the error is logged (`journey.ts:112-116`).

`createCascadeScene` is synchronous and throws where 3D cannot be drawn (`cascade-scene.ts:384-392`). The canvas is added to the pane last, so a failed build leaves nothing behind (`cascade-scene.ts:1146-1147`). The Loading screen waits for the `case model` and `cascade` parts (`journey.ts:377-379`).

### 4.3 The model

`case.glb` is 135,620 bytes, 39,607 gzipped, with 14 primitives, 3,766 triangles, no textures and no geometry compression. Its only extensions are `KHR_materials_transmission` and `KHR_materials_ior` (read from the file's JSON chunk). The scene ignores the file's materials and uses only their names.

`loadCaseModel` (`case-model.ts:62-96`) bakes each mesh's world matrix into a clone of its geometry at 10 scene units per metre (`case-model.ts:52`, `:64-65`, `:78`), and sorts the parts three ways:

- `hinged`: under the `bisagra` node, so it turns with the lid (`case-model.ts:79`).
- `drawnIn: 'held'`: the interior, meaning the detailed Tray, the hub and the Disc. Only the Held Case draws it (`case-model.ts:55`, `:81-85`).
- `drawnIn: 'cascade'`: the plain Tray that stands in for the interior in the Cascade (`case-model.ts:56`, `:90`).

A material name the scene has no material for throws, naming the mesh (`case-model.ts:82-89`, commit `2f91887`).

### 4.4 Scene graph

- One `Scene`, one `PerspectiveCamera`, a `DirectionalLight` (1.2) and an `AmbientLight` (0.5), both on every layer (`cascade-scene.ts:411-422`).
- `cascade`, a `Group` that the cursor tilts as a whole (`cascade-scene.ts:509-510`).
- Six Case groups in it. Each has a `lid` group at the hinge and eight meshes, all built from the model's shared geometries (`cascade-scene.ts:525-548`). Per Case: two Glass meshes, three black plastic, one paper, the Cover and the Back cover.
- One `interior` group of six meshes, moved into whichever Case is out of the Cascade (`cascade-scene.ts:551-555`, `:676-692`).
- Six Float shadow planes, direct children of the scene (`cascade-scene.ts:577-585`).

So the Cascade is 48 meshes of about 900 triangles per Case. Geometry is small. The cost is in pixels: see 4.6.

### 4.5 Materials and textures

| Material | Type | Notes | Lines |
| --- | --- | --- | --- |
| black plastic, paper | `MeshStandardMaterial` | matte | `cascade-scene.ts:425-426` |
| Disc face (graphite) | `MeshStandardMaterial` + shader patch | metalness 0.6, roughness 0.1 | `:430-436` |
| Disc edge and underside | `MeshStandardMaterial` | silver | `:437` |
| Glass | `MeshPhysicalMaterial` + shader patch | `transmission: 1`, IOR 1.58, thickness 0.012 | `:441-453` |
| Glass fallback | `MeshPhysicalMaterial` | black, additive, reflections only | `:456-466` |
| Clear ring | clones of the two Glass materials | reflects the Disc's studio | `:469-475` |
| Cover, Back cover | `MeshBasicMaterial` | unlit, so the colours sent to the Glass are exact | `:511-520` |
| Float shadow | `MeshBasicMaterial` | a 128 px radial gradient inked in night | `:167-181`, `:578` |

Textures:

- **Two environments**, each painted on a 2048 × 1024 canvas and run through `PMREMGenerator` at start-up (`cascade-scene.ts:184-200`). One is the studio of light bars that the Disc and the plastic reflect (`:203-218`). The other is dark with three dim strips, for the Glass, laid out so one strip crosses a Cover as its Case moves (`:227-248`, `:124-131`).
- **Twelve prints**: six Covers at 1000 × 1024 (`cover.ts:17-18`) and six sheets at 1384 × 1024 (`back-cover.ts:32-33`), as `CanvasTexture` with anisotropy 8 (`cascade-scene.ts:511-516`).
- **Disc stickers**: one 1024 × 1024 canvas per Case, composed the first time that Case leaves the Cascade, uploaded ahead of the frame with `renderer.initTexture`, and kept (`cascade-scene.ts:594-623`, `disc-stickers.ts:30`). Not composed at all on a narrow screen (`cascade-scene.ts:596`).

There is no post-processing and no render target of the scene's own. The one render target is three.js's internal one for transmission (4.6).

### 4.6 The Glass

The Glass is a physical material: it transmits and refracts what is behind it (ADR-0001). In `WebGLRenderer` that works by drawing every opaque object a second time into an off-screen picture, which the Glass then reads (`node_modules/three/src/renderers/WebGLRenderer.js:2015-2092`). That picture is half-float where supported, multisampled with at least 4 samples, and has its mipmaps rebuilt every frame (`WebGLRenderer.js:2027-2033`, `:2091-2092`).

The scene changes three things about it.

**Its size.** The picture is always taken at pixel ratio 2, whatever the screen's, so a Cover behind Glass stays sharp: `transmissionResolutionScale = MAX_PIXEL_RATIO / pixelRatio` (`cascade-scene.ts:396-407`). On a screen of ratio 1, that is four times the canvas's pixels.

**`seeThroughToThePage`** (`cascade-scene.ts:257-296`). The canvas is transparent so the Grid shows behind the Cascade (`cascade-scene.ts:393-394`, `:414`). With a transparent clear colour, three.js clears the Glass's picture to white at half alpha (`WebGLRenderer.js:2069`), and Glass over empty page comes out white. The patch rewrites two of three.js's shader chunks by string replacement, and throws if a string it expects is gone (`cascade-scene.ts:259-262`):

1. `textureBicubic` → `textureLod`: the picture is read plainly, not through the smoothing filter meant for rough glass (`:269-275`).
2. The white is taken back out of the transmitted colour: `max(rgb - (1 - a), 0)` (`:276-277`).
3. The transmitted alpha is remapped from 0.5–1 to 0–1: `saturate(2a - 1)` (`:281-287`).
4. The premultiplied-alpha chunk is replaced: the colour is not multiplied by alpha again, and alpha is raised to the brightest channel so a reflection over empty page still shows (`:291-294`).

**The fallback, judged on the device** (ADR-0001, last consequence). `judge` collects frame times while the Cascade is in motion, at least 500 ms and five frames (`cascade-scene.ts:139-141`, `:793-809`). If the median is over 25 ms it swaps every pane to the reflections-only material (`:802-805`), judges that too, and returns to the physical Glass unless the fallback's median is 0.8 of the physical one or less (`:145`, `:807`). Frames at rest, and frames with a Case out of the Cascade, do not count (`:1036-1040`). Commit `d5f6aa7` made this reachable on slow phones.

### 4.7 The Disc face shader

`drawDiscFace` (`cascade-scene.ts:311-323`) patches the graphite `MeshStandardMaterial` at three points of three.js's fragment shader. It defines `USE_UV` so the shader has `vUv` (`:313`).

| Uniform | Meaning | Driven by |
| --- | --- | --- |
| `discStickers` | the Disc stickers' image, premultiplied | swapped per Held Case (`:435`, `:617`) |
| `sheenTurn` | extra turn of the wedges, radians | pointer x while the Case is open (`:891`) |
| `sheenShift` | shift of the wedges' colours | pointer y (`:892`) |
| `sheenStrength` | brightness | settings (`:893`) |

- **`STICKERS`**, after `map_fragment` (`:338-344`): samples the image and lays it over the graphite, `diffuse * (1 - a) + rgb`.
- **`VINYL`**, after `metalnessmap_fragment` (`:346-350`): where there is a Disc sticker, metalness goes to 0 and roughness to 0.55.
- **`SHEEN`**, after `emissivemap_fragment` (`:352-382`): the angle about the Disc's centre, turned by three times the view-space normal's x plus `sheenTurn` (`:355-359`). Four wedges, each a Gaussian of the angular distance from its middle (`:366-372`). Each wedge's colour runs green → blue → violet → green along the radius (`:374-377`). The sum is added to the emissive light, and masked out under Disc stickers (`:380`).

The Sheen's colours are neither palette nor brand colours; ADR-0001 covers that as reflected light.

### 4.8 Drawing a frame

`draw` (`cascade-scene.ts:879-1011`):

1. Reads the settings in use, which can change under it (`:881-889`, `:629`).
2. Places each Case along the Cascade by how many steps behind the front it is, hides the ones passed, gives each its share of the Float and its Float shadow (`:906-925`).
3. Poses the Case that is out of the Cascade between its place there and the held pose, by how far the Approach has got, with the opening's full turn and the lid's angle (`:926-989`).
4. Draws in up to two passes into the same canvas:
   - **The Cascade**, on layer 0, through a view offset that slides it up as the Approach advances, so it leaves by the top exactly as the page would take it (`:993-1001`).
   - **The Case that is out**, on layer 1, after clearing depth only, so it is drawn over the Cascade (`:1002-1010`, `:161-164`).

Each pass with Glass in it makes its own transmission picture, so during the Approach there are two.

### 4.9 The loop and what drives it

The loop is `requestAnimationFrame`, running only while an `IntersectionObserver` says the pane is on screen (`cascade-scene.ts:1115-1121`, `:1081`). While it is, **every frame is drawn**: the Float never rests, and the code says a lower rate would show it stepping (`:1013-1014`).

| Input | Effect | Lines |
| --- | --- | --- |
| time | the Float's cycle; opening, closing and relief run by the clock | `:1024`, `:1048-1079` |
| `show(progress)` from the Index, a click, a drag or the arrow keys | the Cascade eases to it, 6 per second | `:1150-1173`, `:1042` |
| `approach(progress)` from scroll | followed exactly, no easing | `:1201-1208`, `journey.ts:354-362` |
| mouse position over the pane | tilts the Cascade, 4 per second; moves the Sheen while the Case is open | `:1091-1101`, `:1044-1047` |
| `turn(dx, dy)` from a drag | turns the Held Case | `:1209-1214` |

Picking is a `Raycaster` against the Case groups, shifted by how far the Cascade has gone up (`:1174-1200`). `journey.ts` calls it on every mouse move over the pane to set the cursor (`journey.ts:342-345`).

### 4.10 Resize, pixel ratio, mobile

- A `ResizeObserver` on the pane sets the renderer's size from the pane's own size, not the size the Passage shows it at (`cascade-scene.ts:1103-1113`, `:1122-1123`).
- The pixel ratio is capped at 2 (`:83`) and followed as it changes: on every resize, and through a `resolution` media query for a zoom or a move to another screen (`:396-404`, `:1124-1135`). Commit `2be85cb`.
- Crossing 768 px swaps the settings set, shuts the Case and lays the Disc anew (`:1136-1145`).

### 4.11 Reduced motion, fallback, cleanup

- Reduced motion or no WebGL 2: the scene is never built and the flat list stays (`journey.ts:63`).
- `dispose()` cancels the loop, disconnects the observers, removes the listeners, disposes every material, geometry and texture it collected, disposes the renderer and removes the canvas (`cascade-scene.ts:1242-1253`, `:490-503`). Nothing calls it: `journey.ts` keeps the scene for the life of the page.

### 4.12 Sharing

The two three.js effects share nothing but the downloaded `three` chunk. Each has its own canvas, WebGL context and renderer (`portrait.ts:77`, `cascade-scene.ts:394`). They cannot share one canvas as the page is laid out: the Portrait sits between the Role word and the Name heading (`src/components/Intro.astro:56-60`), and the Cascade between the Backdrop name and the Details card.

## 5. The Grid, the Ribbon and the Pointer halo (not three.js)

**Files.** `src/components/Grid.astro:7` (the canvas), `src/scripts/grid.ts`, `src/scripts/ribbon-silhouette.ts`, `src/scripts/scale.ts:15`.

**How it is drawn.** A 2D canvas, fixed to the screen behind every section unless reduced motion is asked for (`grid.ts:87-93`). The squares at rest are drawn once per resize into a second canvas (`grid.ts:124`, `:144-150`) and copied under each frame (`grid.ts:201-202`). Then, in JavaScript, for every column and every cell between the Ribbon silhouette's edges:

- `ribbonColumn(u, t)` sums sines whose periods share no beat, giving the Ribbon's width, sway, split and second arm for that column (`grid.ts:44-69`).
- `ribbonAt` turns the distance from the Ribbon's centre into an intensity with a bell curve (`grid.ts:72-81`).
- `ribbonPaint` turns the intensity into a square's size and colours: night, then ultramarine, then tennis-ball, each growing as a smaller square inside the last (`grid.ts:106-113`).
- `square` clears the cell and fills one or two rectangles (`grid.ts:180-189`).

The Pointer halo is a second pass over the cells within 120 design pixels of the pointer (`grid.ts:226-241`), scaled down near a Quiet zone (`grid.ts:158-173`).

**Loop.** `requestAnimationFrame`, drawing at most 30 times a second, forever (`grid.ts:24`, `:274-289`). The browser pauses it in a hidden tab (`grid.ts:271`).

**Resolution.** The canvas is `devicePixelRatio × pitchScale` with no cap (`grid.ts:133-142`), unlike the two WebGL canvases. ADR-0003 fixes the pitch at 8 design pixels times the scale, rounded to a whole pixel.

**Reduced motion.** One still frame of the Ribbon at `t = 5`, no halo, and the canvas stays in Intro (`grid.ts:245-251`).

## 6. WebGPURenderer and TSL in three.js 0.187

**What they are.** `WebGPURenderer` is the newer renderer. It draws with WebGPU where the browser has it and falls back to a WebGL 2 backend of its own where not (`node_modules/three/src/renderers/webgpu/WebGPURenderer.js:21-27`, `:57-73`). TSL, the Three.js Shading Language, is shader code written as JavaScript function calls that build a node graph; three.js compiles the graph to WGSL for WebGPU or GLSL for WebGL 2 (https://github.com/mrdoob/three.js/wiki/Three.js-Shading-Language, as edited 2026-06-24).

**Imports.** `import * as THREE from 'three/webgpu'` in place of `'three'`, and TSL functions from `'three/tsl'` (manual, "Usage": https://github.com/mrdoob/three.js/blob/r187/manual/pages/webgpurenderer.html).

**Initialisation is asynchronous.** Either use `renderer.setAnimationLoop()`, which waits for it, or `await renderer.init()` before the first `render()` (same page). `render()` before that throws (`node_modules/three/src/renderers/common/Renderer.js:1821-1823`). `renderAsync()` is deprecated since r181 (`Renderer.js:1480-1482`).

**Defaults differ.** `alpha` defaults to `true` and `antialias` to `false` (`WebGPURenderer.js:36`, `:39`). `forceWebGL: true` forces the WebGL 2 backend (`WebGPURenderer.js:41`).

**What does not carry over.** The manual's "Migration" section says:

- `ShaderMaterial`, `RawShaderMaterial` and `onBeforeCompile()` "are not supported in `WebGPURenderer`" and must be ported to node materials and TSL.
- `EffectComposer` is not supported. Its replacement is `RenderPipeline`, where effects are TSL nodes (https://github.com/mrdoob/three.js/blob/r187/manual/pages/webgpu-postprocessing.html). It was called `PostProcessing` until r183 (`node_modules/three/src/renderers/common/PostProcessing.js:4-20`). The site uses no post-processing, so this does not touch it.
- The renderer "is still in an experimental state", and "you will encounter missing features or a better performance with `WebGLRenderer`" depending on the scene.

The installed source agrees on materials. The renderer converts a classic material to its node twin by type name, copying every property (`node_modules/three/src/renderers/common/nodes/NodeLibrary.js`, `fromMaterial`; the list is in `src/renderers/webgpu/nodes/StandardNodeLibrary.js:74-86`). `MeshStandardMaterial`, `MeshPhysicalMaterial` and `MeshBasicMaterial` are on the list. `ShaderMaterial` is not: it logs `Material "ShaderMaterial" is not compatible` and draws with an empty node material (`src/nodes/core/NodeBuilder.js:3628-3634`). `onBeforeCompile` appears nowhere outside `Material.js` and `WebGLRenderer.js`, so a patched material is converted and drawn **without its patch, and without an error**.

**Node materials.** Each classic material has a twin with node slots. The ones relevant here: `colorNode`, `opacityNode`, `fragmentNode`, `vertexNode`, `backdropNode`, `backdropAlphaNode` on every `NodeMaterial` (`src/materials/nodes/NodeMaterial.js:153`, `:179`, `:372`, `:382`, `:200`, `:208`), and `emissiveNode`, `metalnessNode`, `roughnessNode` on `MeshStandardNodeMaterial` (`src/materials/nodes/MeshStandardNodeMaterial.js:64`, `:77`, `:90`).

**WebGLRenderer keeps working.** The manual's "State of WebGLRenderer" section: it "is still maintained and the recommended choice for pure WebGL 2 applications", with no larger new features planned. The installed version also has an experimental bridge that runs node materials inside `WebGLRenderer` (`node_modules/three/examples/jsm/tsl/WebGLNodesHandler.js:270`, `WebGLRenderer.js:1077`). Its own header lists "Transmission not supported" among its limits (`WebGLNodesHandler.js:31-38`), and neither the manual nor the migration guide documents it.

**Browser support for WebGPU**, from the W3C GPU for the Web group's status page as read on 2026-12-22 (https://github.com/gpuweb/gpuweb/wiki/Implementation-Status):

| Browser | Status |
| --- | --- |
| Chrome, Edge on Windows x64, macOS, ChromeOS | shipped in 113 |
| Chrome on Android | 121, on Android 12+ with ARM, Qualcomm or Intel GPUs; Imagination GPUs from 139 on Android 16+; Samsung Xclipse and others not yet |
| Chrome on Linux | 144 for Intel Gen12+, 147 for NVIDIA on Wayland; otherwise behind a flag |
| Firefox | Windows 141; macOS on Apple Silicon 145 to 147; Linux Nightly only; Android behind a flag |
| Safari | 26, on macOS, iOS, iPadOS and visionOS |

MDN still marks WebGPU "Limited availability", not Baseline, and secure-context only (https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API). The site is served over HTTPS, so the second point is met.

So a real share of visitors would run the WebGL 2 fallback backend: older iPhones, Firefox on Android and Linux, some Android GPUs. That backend is not `WebGLRenderer`; it is a different code path with the node system on top.

## 7. What a TSL port of each shader would involve

Every TSL name below was checked against the exports of the installed `build/three.tsl.js`. The snippets are illustrations and have not been run.

### 7.1 The Portrait trail: low risk, little gain

The `ShaderMaterial` becomes a `NodeMaterial` whose `fragmentNode` replaces the whole fragment stage and whose `vertexNode` writes the plane's corners.

| GLSL (`portrait.ts`) | TSL |
| --- | --- |
| `uniform` declarations | `uniform(value)`; the value is still set through `.value` |
| `texture2D(uMap, vUv)` | `texture(map, uv())`; a texture node's `.value` swaps the texture |
| `floor`, `fract`, `step`, `mix`, `dot` | same names |
| the nested `? :` palette pick | `select(cond, a, b)`, nested |
| `bayer2/4/8` | three `Fn(([a]) => …)` functions |
| `gl_Position = vec4(position.xy, 0, 1)` | `material.vertexNode = vec4(positionGeometry.xy, 0, 1)` |

```js
const bayer2 = Fn(([a]) => {
  const f = floor(a);
  return fract(f.x.div(2).add(f.y.mul(f.y).mul(0.75)));
});
```

Not one to one:

- three.js ships a Bayer helper, `bayer16` (`node_modules/three/examples/jsm/tsl/math/Bayer.js:22`), but it is a 16 × 16 texture: the trail would thin out in a different order. Port the arithmetic instead.
- The output is premultiplied by hand (`portrait.ts:58`) and the colour space is side-stepped (`portrait.ts:82`). `WebGPURenderer` changed its premultiplied-alpha handling in r185 (https://github.com/mrdoob/three.js/wiki/Migration-Guide, "184 → 185"). Whether the edges of the Portrait come out identical is unverified and must be checked by eye.
- The heat field can stay on the CPU as it is. A GPU version is possible only on the WebGPU backend's terms and is not worth it for about 12,000 cells.

The port buys nothing by itself: same quad, same cost, larger bundle.

### 7.2 The Disc face: low to medium risk, cleaner code

The three string patches become four node slots on a `MeshStandardNodeMaterial`.

```js
const sticker = texture(bare, uv());       // later: sticker.value = composed
graphite.colorNode = vec4(materialColor.mul(sticker.a.oneMinus()).add(sticker.rgb), 1);
graphite.metalnessNode = mix(materialMetalness, 0, sticker.a);
graphite.roughnessNode = mix(materialRoughness, 0.55, sticker.a);
graphite.emissiveNode = sheen.mul(sheenStrength).mul(sticker.a.oneMinus());
```

| GLSL (`cascade-scene.ts:352-382`) | TSL |
| --- | --- |
| `atan(y, x)` | `atan(y, x)`: two parameters give atan2 (`node_modules/three/src/nodes/math/MathNode.js:709-719`); there is no `atan2` export |
| `normalize(vNormal).x` | `normalView.x` |
| `length`, `exp`, `pow`, `mod`, `abs`, `fract`, `mix` | same names |
| `PI`, `2.0 * PI` | `PI`, `TWO_PI` (`PI2` is deprecated since r181, `MathNode.js:451-459`) |
| the `vec3 wedges[4]` array and the `for` loop | a plain JavaScript loop over a JavaScript array while the graph is built; TSL's `array()` and `Loop()` exist but are not needed |
| the three sheen uniforms | `uniform(0)`, updated per frame as now |

Not one to one:

- `texture.premultiplyAlpha` is passed through by the WebGPU backend's upload (`node_modules/three/src/renderers/webgpu/utils/WebGPUTextureUtils.js:1001-1004`), but the dark-fringe behaviour at a Disc sticker's edge must be checked by eye.
- The gain is real but is not speed: the patch no longer depends on the names and order of three.js's shader chunks.

### 7.3 The Glass: high risk, a rewrite

This is the one that decides the migration. None of the four patches in `seeThroughToThePage` has a place to go, because transmission is built differently:

- `WebGPURenderer` does not draw the opaque objects twice. The Glass reads a **copy of the framebuffer** made during the frame (`node_modules/three/src/nodes/display/ViewportTextureNode.js:9-16`, `:198`, `:239-256`; used in `src/nodes/functions/PhysicalLightingModel.js:61-73`).
- The read goes through `textureBicubicLevel`, hard-coded (`PhysicalLightingModel.js:73`). That is the smoothing patch 1 removes, and there is no switch for it.
- There is no `transmissionResolutionScale`: the property exists only in `WebGLRenderer.js:298`. The copy is the canvas's own size, so the trick that keeps a Cover sharp on a ratio-1 screen has no equivalent.
- Patches 2 and 3 undo a white half-alpha clear that only `WebGLRenderer` does (`WebGLRenderer.js:2069`). With a framebuffer copy they are probably unnecessary, but what the Glass reads over empty page, and what alpha it writes there, is unverified.

A port would therefore not use built-in transmission. It would set `backdropNode` and `backdropAlphaNode` on a `MeshPhysicalNodeMaterial` and read the scene with `viewportSharedTexture()` (`src/nodes/display/ViewportSharedTextureNode.js:64-73`), computing the refraction offset and the alpha over the page in TSL. That is new shader code, and it has to be re-proven against `.scratch/ps1-case/screenshots/15-*.png` to `18-*.png`.

Also unverified, and each could sink it:

- Whether the framebuffer copy works with a multisampled, transparent canvas and gives clean edges.
- Whether the two-pass draw (`cascade-scene.ts:993-1010`) behaves the same. `autoClear`, `clear()`, `clearDepth()`, layers and `setViewOffset` exist on the common renderer (`Renderer.js:197`, `:2785`, `:2846`), but whether the second pass's Glass sees the first pass in its copy is not something the source settles.
- Frame time on the WebGL 2 fallback backend, on the slow phones the fallback Glass exists for.

ADR-0001 is not contradicted by a port, but its last three consequences describe behaviour that would have to be re-established one by one.

### 7.4 Everything else in the Cascade scene: no port needed

- The plain materials, the fallback Glass and the prints are converted automatically (section 6).
- `PMREMGenerator` must come from `three/webgpu`; the two are different classes. Under `WebGPURenderer` an equirectangular texture set as `envMap` or `scene.environment` is also prefiltered automatically (`node_modules/three/src/nodes/lighting/EnvironmentNode.js:67-73`). r187 changed how PMREMs are built and warns that materials may look slightly different (migration guide, "186 → 187").
- `createCascadeScene` would become `async`. `journey.ts:71-111` already awaits its parts inside a `try`, so the fallback to the flat list keeps working.
- The frame-time judgement is renderer-agnostic and stays.

### 7.5 The Grid and the Ribbon: the best fit for a shader, with or without TSL

Not a port from GLSL, since there is none: a move from Canvas 2D to one full-screen quad.

- Per fragment: the cell from `screenCoordinate` and the pitch; `u` across the screen; the Ribbon's column maths (`grid.ts:44-69`) with `sin`, `smoothstep`, `max`, `abs`, `pow`; the intensity (`grid.ts:72-81`); then the square as two nested `step` tests on the distance from the cell's centre, in the colours of `ribbonPaint` (`grid.ts:106-113`).
- The Ribbon silhouette becomes a small data texture rebuilt on resize: `silhouetteAt` depends on the screen's proportions (`ribbon-silhouette.ts:52-63`).
- The Pointer halo is four uniforms: x, y, strength, room. The Quiet zones stay in JavaScript, which already reduces them to `room` (`grid.ts:158-173`).
- The clock stays a uniform of its own, not TSL's `time`, because it is clamped after a pause (`grid.ts:278-281`).

Not one to one:

- The squares must stay on whole pixels (ADR-0003). In a fragment shader that is a matter of rounding the pitch as now; it needs checking at fractional pixel ratios.
- Canvas 2D works everywhere. A GPU Grid needs the 2D path kept as the fallback, so there are two implementations to keep in step.
- It would be a third GPU context on the page.

The value is unknown until the current Grid is profiled: see ticket 8.

## 8. Is WebGPU worth it here?

**What WebGPU would add.**

- **Compute shaders.** The headline feature (https://webkit.org/blog/16993/news-from-wwdc25-web-technology-coming-this-fall-in-safari-26-beta/). Nothing on this site needs them: the largest per-frame data is a heat field of about 12,000 cells (section 3).
- **Glass without the second pass.** A framebuffer copy in place of drawing every opaque object twice into a multisampled half-float picture. This is the one change that could matter for frame time, and it is exactly the part that must be rewritten and re-proven (7.3).
- **One device for several canvases.** `CanvasTarget` and `renderer.setCanvasTarget()` exist (`node_modules/three/src/renderers/common/CanvasTarget.js`, `Renderer.js:3122`). The Portrait and the Cascade could share one renderer and one compiled library. Whether that works on the WebGL 2 fallback backend is unverified.
- **No fragile patches.** TSL replaces `onBeforeCompile` string surgery. This is a maintenance gain, and half of it (the Disc face) is small.

**What it costs.**

- **Bundle.** Measured for this note with the repo's own esbuild 0.21.5, bundling and minifying the classes the Cascade scene uses: 542,576 B raw and 134,848 B gzipped from `three`; 819,824 B and 222,816 B from `three/webgpu` plus `three/tsl`. That is about **+277 KB raw, +88 KB gzipped**, and it includes both backends, since the fallback must ship.
- **Start-up.** An asynchronous `init()` before the first frame, and node materials whose shaders are generated at run time before they are compiled. How long that takes on a phone is unverified; `compileAsync()` exists to move it behind the Loading screen (`Renderer.js:1019`).
- **Two code paths to test.** WebGPU and the WebGL 2 fallback backend, on top of the flat-list fallback that already exists.
- **Maturity.** The manual's own words: experimental, with missing features or better performance in `WebGLRenderer` depending on the scene.
- **Phones.** The devices where the Cascade already struggles are the ones least likely to have WebGPU (section 6), so they would get the less-travelled fallback backend.

**Recommendation.** Stay on `WebGLRenderer` for now. Do tickets 1 to 4 below, which need no new renderer. Then, if the Glass is still too slow where it matters, run ticket 9: a throwaway prototype of the Cascade under `WebGPURenderer`, measured on WebGPU, on `forceWebGL`, and against today's build, on a slow phone. Migrate only if the prototype's Glass matches the screenshots and its frame times beat today's on the fallback backend too.

This rests on five things: the manual's statement on maturity; the measured bundle difference; the absence of any need for compute; the Glass's dependence on shader chunks that the new renderer does not have; and the support table. It would change if a future effect needed compute, or if three.js made the WebGLRenderer node bridge official with transmission.

## 9. Improvements that need no WebGPU

Only what applies to this code. Sizes of GPU memory are arithmetic from the code, not measurements.

**The Cascade drew every frame while it was hidden under Intro (fixed in the working tree on 2026-12-22, see the end of this paragraph).** With the Passage on, the pane starts one screen above its section, under Intro (`src/styles/passage.css:59-64`), at opacity 0 until 45% of the Passage (`passage.css:25-26`, `:99-101`). The scene decides whether to draw with an `IntersectionObserver` (`cascade-scene.ts:1115-1121`), which does not look at opacity or at what covers an element. So from the moment the page opens, the full Cascade with its transmission pass is drawn on every frame behind Intro. Observed on 2026-12-22 in the dev server (`astro dev`, 1009×768 window, scroll at 0, `data-passage="intro"`): with the pane's computed opacity at 0 and its scale at 0.55, the Cascade's WebGL context took 680 draw calls and 16 clears over 8 animation frames, which is 85 draw calls and 2 clears a frame; the same count came back on a second sample. The calls were counted by wrapping the `draw*` and `clear` methods of the WebGL prototypes, keyed by canvas. The frame rate of that window was low and says nothing about a real device; the count per frame is the finding. It was the largest saving here, and it lands on the first screen. The fix: the scene has a `seen` switch that stops its frames, and `journey.ts` sets it on every scroll from how far through the Passage the page is, against `--passage-journey-from`. The pane's computed opacity is not usable for this: where the scroll drives the animation, it is a frame behind the scroll event. Measured after the fix in headless Chromium at 1280×800 against `astro dev`: 0 draw calls a second at scroll 0, 300 and 350 (before the pane appears at 360), 85 a frame from 380 on, and 0 again on the way back up, by jumps and by the wheel. Rendering only when something visible changes is the three.js manual's own advice (https://github.com/mrdoob/three.js/blob/r187/manual/pages/rendering-on-demand.html).

**The Portrait's import defeats tree-shaking for the whole `three` chunk.** `const THREE = await import('three')` (`portrait.ts:72`) asks for the whole namespace, so the bundler keeps every export. Measured for this note with the repo's Rollup 4.21.0: that import alone produces a chunk of 753,417 bytes, byte for byte the size of the shipped `dist/_astro/three.module.*.js`. The same import destructured to the ten names the Portrait uses produces 520,826 B (129,416 gzipped). The Cascade scene's set measured 542,576 B (134,848 gzipped). The shared chunk would land near there: roughly **200 KB raw and 55 KB gzipped off the first load**.

**The loop runs while the open Case is still.** The Float stops while the Held Case is open (`cascade-scene.ts:918-919`), and `tick` already works out `resting` (`:1028-1034`), yet it draws and asks for the next frame regardless (`:1080-1081`). With the Case open and the pointer still, nothing changes on screen.

**The first frame does all the uploads.** Twelve prints, as canvases of 1000 × 1024 and 1384 × 1024 with mipmaps, are uploaded when first drawn, and every shader is compiled then. Only the Disc stickers are sent ahead with `initTexture` (`cascade-scene.ts:606-607`). `WebGLRenderer` has `initTexture` and `compileAsync` (`node_modules/three/src/renderers/WebGLRenderer.js:3627`, `:1519`), and the Loading screen is already waiting for the `cascade` part (`journey.ts:377`). MDN: uploads from DOM elements cause a pipeline flush, so "prefer doing uploads before starting drawing", and prefer `KHR_parallel_shader_compile`, which `compileAsync` uses (https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).

**The Glass's picture is large on ordinary screens.** At pixel ratio 1 it is taken at 2 (`cascade-scene.ts:400-406`): on a 1920 × 950 pane that is 3840 × 1900, multisampled 4 times, in half-float, with mipmaps rebuilt each frame (`WebGLRenderer.js:2027-2033`, `:2091-2092`). The mipmaps are never read: the lookup level is `log2(size) × roughness`, and roughness is 0 (`node_modules/three/src/renderers/shaders/ShaderChunk/transmission_pars_fragment.glsl.js:147`, `cascade-scene.ts:443`). During the Approach there are two such passes (4.8). The size was chosen on purpose for sharp Covers, and patch 1 in 4.6 removed the other source of blur since. Whether a scale of 1.5, or 2 only for the Held Case, is still sharp is a judgement by eye. This reopens a decision made in `.scratch/ps1-case/issues/06-clean-glass.md` and commit `2be85cb`, so it needs the owner's eye.

**The prints are full size on phones.** Six Covers and six sheets as uncompressed RGBA with mipmaps come to about 78 MB of texture memory, on every screen. On a narrow screen a Case is drawn far smaller than 1000 pixels wide. Composing at half size there would cut that to a quarter. The layouts are in absolute pixels (`cover.ts:17-34`, `back-cover.ts:32-55`), so it means a scale factor through both composers. MDN: "Budget VRAM conservatively" (same page).

**The Grid is uncapped and CPU-drawn.** It is the only canvas that multiplies by the full `devicePixelRatio` (`grid.ts:134`), it is full-screen, and it redraws thousands of cells in JavaScript 30 times a second for the life of the page (`grid.ts:205-223`). Profile before acting; see 7.5.

**The Portrait's pixel ratio is read once** (`portrait.ts:83`): the defect commit `2be85cb` fixed in the Cascade scene. Cheap to fix the same way.

Looked at and **not** worth doing:

- **Instancing or batching.** 48 draw calls of about 900 triangles per Case is not where the time goes. Instancing would also break the per-Case layer that draws the Held Case over the Cascade (`cascade-scene.ts:688`) and the per-Case lid (`:532-541`).
- **KTX2/Basis textures.** Every texture is composed at run time on a canvas from live text, fonts and CSS tokens (`cover.ts:131`, `back-cover.ts:69`, `disc-stickers.ts:462`). Compressed formats must be made ahead of time; using them would mean rendering the prints at build time, a different design.
- **Draco or Meshopt.** The model is 39,607 bytes gzipped. A decoder costs more than it saves. Whether the host compresses `.glb` in transit is unverified and worth one look at the response headers.
- **Lower shader precision in the Portrait.** `highp` is needed: the Bayer function squares a cell index that passes 200 (`portrait.ts:36`), beyond what `mediump` guarantees. MDN warns of exactly this corruption on mobile (same page, "highp float").
- **A lower frame rate for the Cascade.** The code records that the Float steps visibly at fewer frames (`cascade-scene.ts:1013-1014`). `requestAnimationFrame` follows the display, so a 120 Hz screen draws 120 times a second (https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame); that is a cost to know about, not a recommendation to cap.
- **One shared WebGL context.** The three.js manual recommends one canvas for many views because contexts cannot share resources (https://github.com/mrdoob/three.js/blob/r187/manual/pages/multiple-scenes.html). Here the two canvases sit at different depths among DOM layers and share no resources worth sharing, and two contexts is far from the limit the manual cites.
- **Hidden tabs.** Already handled by the browser: `requestAnimationFrame` is paused in background tabs (MDN, same page).
- **Disposal.** Nothing leaks in normal use: both scenes live as long as the page, and the heat texture is disposed on resize (`portrait.ts:140`).

## 10. Defects noticed in passing

Described, not fixed.

1. **The Cascade drew while invisible under Intro (fixed in the working tree, uncommitted).** See section 9. Follows from `passage.css:59-64` and `cascade-scene.ts:1115-1121`, and observed in the browser on 2026-12-22.
2. **The Portrait ignores a change of pixel ratio** (`portrait.ts:83`). A zoom or a move to another screen leaves it blurred or heavy until a reload.
3. **The Portrait's namespace import ships all of three.js** (`portrait.ts:72`). See section 9.
4. **`dispose()` frees the environments' textures but not their render targets.** `environmentFrom` keeps only `.texture` of what `PMREMGenerator` returns (`cascade-scene.ts:196`), and that texture is what is disposed (`:500-501`). Harmless today, since nothing calls `dispose()` and the renderer is disposed in the same breath; it would matter if the scene were ever rebuilt on one renderer.
5. **Two luminance functions disagree.** `cover.ts:74` uses the sRGB threshold 0.04045 and `disc-stickers.ts:438` uses 0.03928. The difference cannot change which ink is chosen for any real colour, but they are meant to be the same rule.
6. **The foil Disc sticker is specified but not built.** `GLOSSARY.md:158` and ADR-0001 describe its shine; no code draws it (`.scratch/disc-stickers/issues/05-the-foil-flames-disc-sticker.md`, status `ready-for-agent`). Not a defect, but it is the next shader this code will get, and under `WebGLRenderer` it means a fourth `onBeforeCompile` patch or `MeshPhysicalMaterial`'s iridescence.

## 11. Candidate tickets

Ordered by value against effort. None is filed.

| # | Ticket | Value | Effort | Files |
| --- | --- | --- | --- | --- |
| 1 | The Cascade rests until Journey can be seen. Done in the working tree (section 9): it draws only from the point of the Passage where the pane appears. | high: GPU and battery on the first screen | low | `src/scripts/cascade-scene.ts`, `src/scripts/journey.ts`, perhaps `src/scripts/passage.ts` |
| 2 | The Portrait imports from three.js by name. | about 55 KB gzipped off the first load | very low | `src/scripts/portrait.ts` |
| 3 | The Cascade's textures and shaders are ready before the Loading screen leaves (`initTexture` for the prints, `compileAsync`). | removes a first-frame hitch; measure before and after | low | `src/scripts/cascade-scene.ts`, `src/scripts/journey.ts` |
| 4 | The scene rests while the Held Case is open and nothing moves. | medium: battery while a Case is open | low | `src/scripts/cascade-scene.ts` |
| 5 | The Portrait follows the screen's pixel ratio. | low: correctness | very low | `src/scripts/portrait.ts` |
| 6 | The Glass's picture is as large as it needs to be and no larger. Judge sharpness by eye at ratio 1; reopens the clean-glass decision. | medium to high on ordinary desktop screens | low to code, needs the owner's eye | `src/scripts/cascade-scene.ts` |
| 7 | On a narrow screen the prints are composed at the size they are seen. | memory on phones, about 78 MB to about 20 MB | medium | `src/scripts/cover.ts`, `src/scripts/back-cover.ts`, `src/scripts/journey.ts` |
| 8 | Profile the Grid. If it costs, draw the Grid, the Ribbon and the Pointer halo in one fragment shader, keeping the 2D drawing as the fallback and for reduced motion. | unknown until profiled | medium to high | `src/scripts/grid.ts`, `src/scripts/ribbon-silhouette.ts`, `src/components/Grid.astro` |
| 9 | Prototype, to be thrown away: the Cascade under `WebGPURenderer`, with the Disc face in TSL and the Glass on `backdropNode`. Compare look and frame times on WebGPU, on `forceWebGL` and against today's build, on a slow phone. Its result decides 10. | answers the migration question with numbers | medium, time-boxed | a branch of `src/scripts/cascade-scene.ts` only |
| 10 | Only if 9 says yes: migrate, in this order: Disc face, Glass, Portrait trail, then one shared renderer for both canvases. | depends on 9 | high | `src/scripts/cascade-scene.ts`, `src/scripts/portrait.ts`, `src/scripts/journey.ts`, a new ADR |

## 12. Not verified

- What the Cascade's drawing under Intro costs on a real device: that it draws is observed (section 9), but in a dev-server window whose frame rate was low, so no frame time or battery figure comes from it.
- Every GPU memory figure: arithmetic from sizes in the code.
- The `dist/` sizes: from the folder on disk, not from a fresh build.
- Under `WebGPURenderer`: frame time of the WebGL 2 fallback backend against `WebGLRenderer`; the framebuffer copy with a multisampled transparent canvas; the second pass seeing the first; premultiplied-alpha parity for the Portrait and the Disc stickers; `CanvasTarget` on the fallback backend; start-up time on a phone.
- Whether `WebGLNodesHandler` is fit for production use. It is in the installed addons but undocumented.
- MDN's browser-compatibility table for WebGPU did not load; the support table comes from the gpuweb status page alone.
- The API reference at threejs.org/docs was not consulted; the installed source's own JSDoc was used in its place.
- Whether the host compresses `.glb` responses.
