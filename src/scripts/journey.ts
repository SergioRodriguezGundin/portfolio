// Journey section: composes each entry's flat Cover, and, when the browser can draw 3D and
// the visitor has not asked for reduced motion, upgrades the list to the pinned Cascade.
// The page's scroll position alone decides the Active Case.

import { cascadeSettings } from './cascade-settings';
import { composeCover } from './cover';

function canDraw3D(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return gl !== null;
}

async function mount(section: HTMLElement) {
  const covers = [...section.querySelectorAll<HTMLCanvasElement>('canvas[data-cover]')];
  const composed = Promise.all(
    covers.map(async (canvas) => {
      await composeCover(canvas, JSON.parse(canvas.dataset.parts!));
      canvas.dataset.cover = 'ready';
    }),
  );

  const stage = section.querySelector<HTMLElement>('[data-stage]');
  const counter = section.querySelector<HTMLElement>('[data-counter]');
  const entries = [...section.querySelectorAll<HTMLElement>('article')];
  if (!stage || !counter || entries.length < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canDraw3D()) return;

  // The scene's code is fetched only now that the section is going to upgrade.
  const [{ createCascadeScene }] = await Promise.all([import('./cascade-scene'), composed]);
  // Pinned first, so the scene is built on a stage that already has its size and colour.
  section.dataset.cascade = '';
  let scene: import('./cascade-scene').CascadeScene;
  try {
    scene = createCascadeScene(stage, covers, cascadeSettings);
  } catch {
    delete section.dataset.cascade; // The list stays.
    return;
  }

  const last = entries.length - 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  let active = -1;

  function update() {
    // The section is one stage tall plus one scroll step per further Case.
    const step = (section.offsetHeight - stage!.offsetHeight) / last;
    const scrolled = -section.getBoundingClientRect().top;
    const index = Math.max(0, Math.min(last, Math.round(scrolled / step)));
    scene.show(index);
    if (index === active) return;
    active = index;
    entries.forEach((entry, i) => {
      if (i === index) entry.setAttribute('aria-current', 'true');
      else entry.removeAttribute('aria-current');
    });
    counter!.textContent = `${pad(index + 1)} / ${pad(entries.length)}`;
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

const journey = document.querySelector<HTMLElement>('#journey');
if (journey) void mount(journey);
