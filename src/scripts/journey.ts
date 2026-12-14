// Journey section: composes each entry's flat Cover, and, when the browser can draw 3D and
// the visitor has not asked for reduced motion, upgrades the list to the Cascade.
// The Active Case is state the section keeps, and the visitor chooses it: by a click on an entry
// of the Index or on a Case further back, a sideways drag on the Cascade or the left and right
// arrow keys. Scrolling the
// page does not change it (ADR-0002). A click on the Active Case picks it up, as the Held Case; a
// drag then turns it, a click on it opens or closes it, and Esc, a click outside it, scrolling or
// choosing another Case puts it back. The Details card's button does the same without a pointer.
// The Details card stays where it is, and the open Case lies beside it.

import { cascadeSettings, discStickerSeeds, MOBILE_QUERY } from './cascade-settings';
import { composeCover } from './cover';
import { settle } from './loading';

/**
 * A press that travels further than this, in pixels, is a drag; a shorter one is a click. On the
 * Cascade it is how far sideways the press ends from where it began; with a Held Case, how far
 * it has moved in all, so a turn that ends where it began is still a drag.
 */
const DRAG_DISTANCE = 50;
/** How many Cases each arrow key moves by. The up and down arrows scroll the page, as anywhere: they move none. */
const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 0, ArrowUp: 0 };

type Scene = import('./cascade-scene').CascadeScene;
/**
 * The Details card's button in each state of the scene: what it says, and what a press does. It
 * always says what the next press does, so it goes ahead of `data-case`: it says "Put back" from
 * the start of the opening, when a press reverses it, and "Open" from the start of the closing.
 */
const PICK_UP = { label: 'Pick up', press: (scene: Scene) => scene.pickUp() };
const OPEN = { label: 'Open', press: (scene: Scene) => scene.open() };
const PUT_BACK = { label: 'Put back', press: (scene: Scene) => scene.putBack() };
const BUTTON = { cascade: PICK_UP, held: OPEN, closing: OPEN, opening: PUT_BACK, open: PUT_BACK };

/**
 * Whether Journey has arrived: always, unless the Passage into it is on (`passage.ts`) and the
 * page is before its end. Until then the section answers neither the pointer nor the keyboard.
 */
function arrived(): boolean {
  const { passage } = document.documentElement.dataset;
  return passage === undefined || passage === 'journey';
}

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
  const covered = () => settle('covers');
  void composed.then(covered, covered);

  const stage = section.querySelector<HTMLElement>('[data-stage]');
  const counter = section.querySelector<HTMLElement>('[data-counter]');
  const entries = [...section.querySelectorAll<HTMLElement>('article')];
  const button = section.querySelector<HTMLButtonElement>('[data-action]');
  const card = section.querySelector<HTMLElement>('[data-card]');
  // The Index's entries, one per Case, in the Cases' order.
  const indexEntries = [...section.querySelectorAll<HTMLButtonElement>('[data-index] button')];
  if (!stage || !counter || !button || !card || entries.length < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canDraw3D()) return;

  // On a narrow screen the Details card is folded to a strip until the visitor taps it. A wide
  // screen has no strip, and what the section says here changes nothing there.
  const narrow = matchMedia(MOBILE_QUERY);
  const fold = section.querySelector<HTMLButtonElement>('[data-fold]');
  function setFolded(folded: boolean) {
    section.dataset.details = folded ? 'folded' : 'unfolded';
    fold?.setAttribute('aria-expanded', String(!folded));
  }
  const unfolded = () => narrow.matches && section.dataset.details === 'unfolded';

  // The scene's code and the Case model are fetched only now that the section is going to upgrade.
  // Until both are here, and for good if either fails, the list stays.
  let scene: Scene;
  try {
    const [{ createCascadeScene }, model, prints] = await Promise.all([
      import('./cascade-scene'),
      import('./case-model')
        .then(({ loadCaseModel }) => loadCaseModel())
        .then((model) => {
          settle('case model');
          return model;
        }),
      // The sheet at the back of each Case is composed only here: the list never shows it. The
      // Disc stickers are composed later still, by the scene, when the Case is first held.
      import('./back-cover').then(({ composeBackCover }) =>
        Promise.all(
          covers.map(async (cover, i) => {
            const backCover = document.createElement('canvas');
            const parts = JSON.parse(cover.dataset.parts!);
            await composeBackCover(backCover, parts);
            // The ideas are the ones the Details card lists.
            const ideas = [...entries[i].querySelectorAll('[data-key-ideas] li')].map(
              (idea) => idea.textContent!.trim(),
            );
            const discStickers = async () => {
              const { composeDiscStickers } = await import('./disc-stickers');
              // A project with no seed gets no Disc stickers, rather than another project's Disc.
              const seed = discStickerSeeds[parts.name];
              if (seed === undefined) throw new Error(`${parts.name} has no Disc sticker seed`);
              const image = document.createElement('canvas');
              await composeDiscStickers(image, { ideas, colours: parts.colours, seed });
              return image;
            };
            return { cover, backCover, discStickers };
          }),
        ),
      ),
      composed,
    ]);
    // Upgraded first, so the scene is built on a stage that already has its size and colour.
    section.dataset.cascade = '';
    setFolded(true);
    scene = createCascadeScene(stage, model, prints, cascadeSettings, (state) => {
      button.textContent = BUTTON[state].label;
      // A Case that leaves the Cascade has the stage: the card folds out of its way.
      if (state !== 'cascade') setFolded(true);
    });
  } catch {
    delete section.dataset.cascade;
    return;
  }

  // On a wide screen the open Case lies beside the Details card: the scene keeps clear of the
  // stage from the card's left edge to the stage's right one. On a narrow screen the card is at
  // the bottom, and the whole width is the Case's.
  function keepCardClear() {
    const { right, width } = stage!.getBoundingClientRect();
    scene.keepClear(narrow.matches || !width ? 0 : (right - card!.getBoundingClientRect().left) / width);
  }
  new ResizeObserver(keepCardClear).observe(stage);
  keepCardClear();

  const last = entries.length - 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  let active = -1;

  /** Makes a Case the Active Case: the Cascade brings it to the front, and the Details card, the Index and its counter follow. */
  function choose(index: number) {
    if (index === active) return;
    active = index;
    // A Held Case is always the Active Case: the scene puts another one back.
    scene.show(index);
    for (const list of [entries, indexEntries]) {
      list.forEach((entry, i) => {
        if (i === index) entry.setAttribute('aria-current', 'true');
        else entry.removeAttribute('aria-current');
      });
    }
    counter!.textContent = `${pad(index + 1)} / ${pad(entries.length)}`;
  }

  /** Moves `delta` Cases from the Active Case. False at either end, where there is no such Case. */
  function move(delta: number): boolean {
    const wanted = active + delta;
    if (wanted < 0 || wanted > last) return false;
    choose(wanted);
    return true;
  }

  /** Journey fills the screen while more than half of the screen is the section's. */
  function fillsScreen(): boolean {
    const { top, bottom } = section.getBoundingClientRect();
    return Math.min(bottom, window.innerHeight) - Math.max(top, 0) > window.innerHeight / 2;
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      scene.putBack();
      setFolded(true);
    }
    const delta = ARROWS[event.key];
    if (delta === undefined || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    // In a form field or editable text the arrows move the caret.
    const focused = event.target instanceof HTMLElement ? event.target : null;
    if (focused?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    if (!fillsScreen() || !arrived()) return;
    // The up and down arrows are the browser's. Where it does not scroll the page on them, the
    // scroll would not put the Held Case back.
    if (!delta) scene.putBack();
    // A held key moves one Case. At the first and last Case the key does nothing.
    else if (!event.repeat && move(delta)) event.preventDefault();
  });

  // A press on an entry of the Index chooses its Case. Hovering one changes nothing here.
  indexEntries.forEach((entry, i) => {
    entry.addEventListener('click', () => {
      if (arrived()) choose(i);
    });
  });

  // The button takes the Case through its states, so none of them needs a pointer.
  button.textContent = BUTTON[scene.state].label;
  button.hidden = false;
  button.addEventListener('click', () => {
    if (arrived()) BUTTON[scene.state].press(scene);
  });
  // The strip's own button unfolds the Details card and folds it. Crossing the mobile width
  // leaves it as it arrives.
  fold?.addEventListener('click', () => {
    if (arrived()) setFolded(section.dataset.details === 'unfolded');
  });
  narrow.addEventListener('change', () => setFolded(true));

  /** Whether a pointer event is on the Details card or the Index, and so not on the stage itself. */
  const overText = (event: PointerEvent) =>
    event.target instanceof Element && event.target.closest('[data-card], [data-index]') !== null;

  // A press on the stage, from where it began. Presses on the Details card and on the Index are
  // their own.
  // One that began with a Case held turns that Case instead of moving the Cascade: for it, where
  // the press was last seen and how far it has moved in all.
  let press:
    | { id: number; x: number; y: number; turns?: { lastX: number; lastY: number; travel: number } }
    | undefined;
  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (overText(event)) return;
    // A press outside the unfolded Details card only folds it: it is no press on the stage.
    if (unfolded()) {
      setFolded(true);
      return;
    }
    // Keeps a mouse drag from selecting the card's text on its way.
    if (event.pointerType === 'mouse') event.preventDefault();
    const { pointerId: id, clientX: x, clientY: y } = event;
    press = { id, x, y, turns: scene.state !== 'cascade' ? { lastX: x, lastY: y, travel: 0 } : undefined };
  });
  // The Held Case turns with the press as it moves.
  window.addEventListener('pointermove', (event) => {
    if (!press?.turns || event.pointerId !== press.id) return;
    // A press whose release was never heard of is over.
    if (!(event.buttons & 1)) {
      press = undefined;
      return;
    }
    const { turns } = press;
    const dx = event.clientX - turns.lastX;
    const dy = event.clientY - turns.lastY;
    scene.turn(dx, dy);
    turns.lastX = event.clientX;
    turns.lastY = event.clientY;
    turns.travel += Math.hypot(dx, dy);
  });
  window.addEventListener('pointerup', (event) => {
    if (!press || event.pointerId !== press.id) return;
    const { x, y, turns } = press;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    press = undefined;
    if (turns) {
      // A drag has turned the Case already, and does not move the Cascade. A press that outlived
      // the Held Case, put back with a key or by scrolling, is no click either.
      if (turns.travel > DRAG_DISTANCE || scene.state === 'cascade') return;
    } else {
      if (Math.abs(dx) > DRAG_DISTANCE) {
        // The Cascade runs off to the left, so pulling it right-to-left brings the next Case.
        if (Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
        return;
      }
      if (Math.abs(dy) > DRAG_DISTANCE) return;
    }
    // The Case under where the press began, so one released over the details card still counts.
    const clicked = scene.caseAt(x, y);
    const { state } = scene;
    if (state === 'opening') {
      // Any click during the opening is kept: mid-turn, the Case is too thin to aim at.
      scene.close();
    } else if (state !== 'cascade') {
      // A click outside the Held Case only puts it back, even on another Case.
      if (clicked !== active) scene.putBack();
      else if (state === 'open') scene.close();
      else scene.open();
    } else if (clicked === active) scene.pickUp();
    else if (clicked !== null) choose(clicked);
  });
  // Over the Active Case the cursor is a hand, unless the Details card or the Index is in the way.
  stage.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    stage.style.cursor = !overText(event) && scene.caseAt(event.clientX, event.clientY) === active ? 'pointer' : '';
  });
  // The browser takes a touch over once it turns into a vertical scroll.
  window.addEventListener('pointercancel', (event) => {
    if (event.pointerId === press?.id) press = undefined;
  });

  // The scroll is never locked: it goes on, the Held Case is put back and the Details card folds.
  // The Active Case stays as it is.
  window.addEventListener('scroll', () => {
    scene.putBack();
    setFolded(true);
  }, { passive: true });
  // On arrival the most recent project is the Active Case.
  choose(0);

  // The settings panel: in a development build only, and only when the address asks for it
  // (`?settings`). The condition is false at build time, so a production build drops the panel's code.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('settings')) {
    const { mountSettingsPanel } = await import('./cascade-settings-panel');
    mountSettingsPanel(stage, cascadeSettings);
  }
}

// Once the section has upgraded, or has settled for the list, the Loading screen stops waiting for the Cascade.
const done = () => settle('case model', 'cascade');
const journey = document.querySelector<HTMLElement>('#journey');
if (journey) void mount(journey).finally(done);
else settle('covers', 'case model', 'cascade');
