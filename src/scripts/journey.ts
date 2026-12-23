// Journey section: composes each entry's flat Cover, and, when the browser can draw 3D and
// the visitor has not asked for reduced motion, upgrades the list to the Cascade.
// The Active Case is state the section keeps, and the visitor chooses it: by a click or a tap on
// an entry of the Index or on a Case further back, a sideways drag on the Cascade or the left and right
// arrow keys. Scrolling the page does not change it (ADR-0002): the section is two screens long,
// and the scroll from the first to the second is the Approach, which brings the Active Case out
// of the Cascade to be the Held Case, exactly as far as the page has scrolled. A click on the
// Active Case scrolls through it. Only once the Case is held is the Details card shown; a drag
// then turns the Case and a click on it opens or closes it. Esc, a click outside it, on the Details card and the Index too, and scrolling close an open Case, and none of them returns it
// to the Cascade: only scrolling back does. Choosing another project while a Case is held, in the
// Index or with the arrow keys, relieves the Held Case with that project's.

import { cascadeSettings, discStickerSeeds, MOBILE_QUERY } from './cascade-settings';
import { composeCover } from './cover';
import { settle } from './loading';

/**
 * A press that travels further than this, in pixels, is a drag; a shorter one is a click. On the
 * Cascade it is how far sideways the press ends from where it began; with a Held Case, how far
 * it has moved in all, so a turn that ends where it began is still a drag.
 */
const DRAG_DISTANCE = 50;
/** How many Cases each arrow key moves by. */
const ARROWS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

type Scene = import('./cascade-scene').CascadeScene;

/**
 * Whether Journey has arrived: always, unless the Passage into it is on (`passage.ts`) and the
 * page is before its end. Until then the section answers neither the pointer nor the keyboard,
 * and is inert.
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
    covers.map((canvas) => composeCover(canvas, JSON.parse(canvas.dataset.parts!))),
  );
  const covered = () => settle('covers');
  void composed.then(covered, covered);

  const pane = section.querySelector<HTMLElement>('[data-pane]');
  const counter = section.querySelector<HTMLElement>('[data-counter]');
  const entries = [...section.querySelectorAll<HTMLElement>('article')];
  const card = section.querySelector<HTMLElement>('[data-card]');
  const backdropName = section.querySelector<HTMLElement>('[data-backdrop-name]');
  const indexColumn = section.querySelector<HTMLElement>('[data-index]');
  // The Index's entries, one per Case, in the Cases' order.
  const indexEntries = [...section.querySelectorAll<HTMLButtonElement>('[data-index] button')];
  // Each project's period and Role line, for under the Backdrop name on a narrow screen.
  const captions = [...section.querySelectorAll<HTMLElement>('[data-caption] > p')];
  if (!pane || !counter || !card || !backdropName || entries.length < 2) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !canDraw3D()) return;

  const narrow = matchMedia(MOBILE_QUERY);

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
      // Disc stickers are composed later still, by the scene, when the Case first leaves the Cascade.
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
    // Upgraded first, so the scene is built on a pane that already has its size and colour.
    section.dataset.cascade = '';
    scene = createCascadeScene(pane, model, prints, cascadeSettings, (state) => {
      // The Details card is there only while the Case is held (`data-held`).
      section.toggleAttribute('data-held', state !== 'cascade');
    });
  } catch (error) {
    console.error('Journey: the Cascade could not be built, so the list stays.', error);
    delete section.dataset.cascade;
    return;
  }

  // On a wide screen the Held Case stands between the Index and the Details card, open or closed: the scene keeps
  // clear of the pane from its left edge to the Index's right one, and from the card's left edge
  // to its right one. On a narrow screen the card has the lower half, and the whole width is the
  // Case's: there the scene keeps the Held Case's Float shadow out of the Details card's part of the pane.
  function keepTextClear() {
    const { left, right, bottom, width, height } = pane!.getBoundingClientRect();
    if (!width) return scene.keepClear(0, 0);
    if (narrow.matches) return scene.keepClear(0, 0, (bottom - card!.getBoundingClientRect().top) / height);
    // Where the Index is not shown it has no box, and takes no room.
    const indexRight = indexColumn?.getClientRects().length ? indexColumn.getBoundingClientRect().right : left;
    scene.keepClear((indexRight - left) / width, (right - card!.getBoundingClientRect().left) / width);
  }
  // The Details card is as tall as the Active Case's entry, so its top moves with the Active Case.
  const textMoved = new ResizeObserver(keepTextClear);
  textMoved.observe(pane);
  textMoved.observe(card!);
  keepTextClear();

  // Each project's name, as its entry of the Details card says it: the Backdrop name is the Active Case's.
  const names = entries.map((entry) => entry.querySelector('h2')?.textContent ?? '');
  const last = entries.length - 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  let active = -1;

  /** Makes a Case the Active Case: the Cascade brings it to the front, and the Details card, the Index, its counter and the Backdrop name follow. */
  function choose(index: number) {
    if (index === active) return;
    const first = active < 0;
    active = index;
    // The Case that is out of the Cascade is always the Active Case: the scene swaps it, and
    // relieves a Held Case.
    scene.show(index);
    // Only the Index says which is current: it is the list the visitor chooses from. The Details
    // card's entry and the caption are marked for the styles alone.
    indexEntries.forEach((entry, i) => {
      if (i === index) entry.setAttribute('aria-current', 'true');
      else entry.removeAttribute('aria-current');
    });
    for (const list of [entries, captions]) {
      list.forEach((entry, i) => entry.toggleAttribute('data-active', i === index));
    }
    counter!.textContent = `${pad(index + 1)} / ${pad(entries.length)}`;
    writeBackdropName(names[index], first);
    keepActiveEntryInView();
  }

  /**
   * Writes the Backdrop name, a span for each letter: each has its own fade, from its top to its
   * foot, and when the name is a new Active Case's they wipe in one after the other (`--i` is a
   * letter's place in the name). The letters of a word are kept together, so a name breaks only
   * between its words. The first name is there whole, as the one that comes back with the page is.
   */
  function writeBackdropName(name: string, whole: boolean) {
    let place = 0;
    const words = name.split(' ').map((word) => {
      const span = document.createElement('span');
      span.className = 'journey__backdrop-word';
      for (const letter of word) {
        const one = document.createElement('span');
        one.className = 'journey__backdrop-letter';
        one.style.setProperty('--i', String(place++));
        one.textContent = letter;
        span.append(one);
      }
      return span;
    });
    backdropName!.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));
    backdropName!.toggleAttribute('data-entering', !whole);
  }

  /**
   * On a narrow screen the Index is a row that slides sideways: slides it to bring the Active
   * Case's entry to its middle, or as near as the row's ends allow. A column has nowhere to slide.
   */
  function keepActiveEntryInView() {
    const entry = indexEntries[active];
    const row = entry?.closest('ol');
    if (!entry || !row) return;
    const { left, width } = entry.getBoundingClientRect();
    const middle = left - row.getBoundingClientRect().left + width / 2;
    row.scrollTo({ left: row.scrollLeft + middle - row.clientWidth / 2, behavior: 'smooth' });
  }
  // Crossing the mobile width makes the column a row, which starts at its first entry: it slides to the Active Case's.
  narrow.addEventListener('change', keepActiveEntryInView);

  /** Moves `delta` Cases from the Active Case. False at either end, where there is no such Case. */
  function move(delta: number): boolean {
    const wanted = active + delta;
    if (wanted < 0 || wanted > last) return false;
    choose(wanted);
    return true;
  }

  /** How far the page has scrolled into Journey, in pixels: negative before its top reaches the top of the screen. */
  const scrolledInto = () => -section.getBoundingClientRect().top;
  /**
   * How much scroll the Approach takes: what the pane stays on screen for, a pane's height. Not
   * the window's, which on a phone grows as the browser's bars fold away.
   */
  const approachLength = () => section.offsetHeight - pane!.offsetHeight;

  /**
   * How far through the Approach the page has scrolled: 0 until Journey's top reaches the top of
   * the screen, 1 from the second screen on. A pixel of slack at either end absorbs fractional
   * scroll positions.
   */
  function approached(): number {
    const scrolled = scrolledInto();
    const length = approachLength();
    return scrolled <= 1 ? 0 : scrolled >= length - 1 ? 1 : scrolled / length;
  }

  /**
   * The first screen is on screen while more than half of the screen is the Cascade's. Only
   * there does the visitor choose the Active Case on the Cascade.
   */
  const onFirstScreen = () => Math.abs(scrolledInto()) < approachLength() / 2;
  /**
   * Whether a Case is held, open or closed, with more than half of the pane still on screen:
   * another project then relieves it. Past the second screen the Case is held still, and leaves
   * with the page.
   */
  const holding = () =>
    scene.state !== 'cascade' && scrolledInto() - approachLength() < pane.offsetHeight / 2;

  window.addEventListener('keydown', (event) => {
    // Esc closes the open Case, and leaves it held.
    if (event.key === 'Escape') scene.close();
    const delta = ARROWS[event.key];
    if (delta === undefined || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    // In a form field or editable text the arrows move the caret.
    const focused = event.target instanceof HTMLElement ? event.target : null;
    if (focused?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
    // On the first screen the arrows move the Cascade, and with a Case held they relieve it. On
    // the way between the two they do nothing.
    if (!(onFirstScreen() || holding()) || !arrived()) return;
    // A held key moves one Case. At the first and last Case the key does nothing.
    if (!event.repeat && move(delta)) event.preventDefault();
  });

  // A press on an entry of the Index chooses its Case. Hovering one changes nothing here.
  indexEntries.forEach((entry, i) => {
    entry.addEventListener('click', () => {
      if (arrived()) choose(i);
    });
  });

  // A click on the Details card or on the Index is a click outside the open Case, and closes it.
  // A drag that selected the card's text is no click.
  for (const text of [card, indexColumn]) {
    text?.addEventListener('click', () => {
      if (getSelection()?.isCollapsed === false) return;
      scene.close();
    });
  }

  /** Whether a pointer event is on the Details card or the Index, and so not on the pane itself. */
  const overText = (event: PointerEvent) =>
    event.target instanceof Element && event.target.closest('[data-card], [data-index]') !== null;

  // A press on the pane, from where it began. Presses on the Details card and on the Index are
  // not the pane's: they do not turn the Case, open it or move the Cascade. One that began with a Case held turns that Case instead of moving the Cascade:
  // for it, where the press was last seen and how far it has moved in all.
  let press:
    | { id: number; x: number; y: number; turns?: { lastX: number; lastY: number; travel: number } }
    | undefined;
  pane.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    if (overText(event)) return;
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
      // the Held Case, which set off back as the page scrolled, is no click either.
      if (turns.travel > DRAG_DISTANCE || scene.state === 'cascade') return;
    } else {
      if (Math.abs(dx) > DRAG_DISTANCE) {
        // The Cases behind stand to the right: pulling the Cascade right-to-left brings the next.
        if (Math.abs(dx) > Math.abs(dy) && onFirstScreen()) move(dx < 0 ? 1 : -1);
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
      // A click outside the Held Case closes it if it is open, and that is all: it stays held.
      if (clicked !== active || state === 'open') scene.close();
      else scene.open();
    } else if (clicked === active) {
      // Through the Approach, to the second screen.
      window.scrollBy({ top: approachLength() - scrolledInto(), behavior: 'smooth' });
    } else if (clicked !== null) choose(clicked);
  });
  // Over the Active Case the cursor is a hand, unless the Details card or the Index is in the way.
  pane.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pane.style.cursor = !overText(event) && scene.caseAt(event.clientX, event.clientY) === active ? 'pointer' : '';
  });
  // The browser takes a touch over once it turns into a vertical scroll.
  window.addEventListener('pointercancel', (event) => {
    if (event.pointerId === press?.id) press = undefined;
  });

  // The scroll is the Approach: the scene is told how far through it the page is. It is never
  // locked: with the Case open it goes on, and the Case closes. The Active Case stays as it is.
  // The Backdrop name goes up with the page by the same share (`--approached`).
  const approach = () => {
    const through = approached();
    scene.approach(through);
    pane.style.setProperty('--approached', String(through));
  };
  // Until the Passage brings the pane up it is on screen, under Intro, and cannot be seen: the
  // scene rests until it can. The pane appears at its own point of the Passage (`passage.css`),
  // and how far through the Passage the page is, is worked out as `passage.ts` does. The pane's
  // opacity is not asked: where the scroll draws the Passage, it is a frame behind the scroll.
  const intro = document.querySelector<HTMLElement>('#intro');
  const appearsAt = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--passage-journey-from')) || 0;
  const sight = () => {
    if (!intro || document.documentElement.dataset.passage === undefined) return scene.seen(true);
    scene.seen(1 + scrolledInto() / intro.offsetHeight > appearsAt);
  };
  window.addEventListener('scroll', () => {
    scene.close();
    approach();
    sight();
  }, { passive: true });
  window.addEventListener('resize', () => {
    approach();
    sight();
  });
  // On arrival the most recent project is the Active Case.
  choose(0);
  approach();
  sight();

  // The settings panel: in a development build only, and only when the address asks for it
  // (`?settings`). The condition is false at build time, so a production build drops the panel's code.
  if (import.meta.env.DEV && new URLSearchParams(location.search).has('settings')) {
    const { mountSettingsPanel } = await import('./cascade-settings-panel');
    mountSettingsPanel(pane, cascadeSettings);
  }
}

// Once the section has upgraded, or has settled for the list, the Loading screen stops waiting for the Cascade.
const done = () => settle('case model', 'cascade');
const journey = document.querySelector<HTMLElement>('#journey');
if (journey) void mount(journey).finally(done);
else settle('covers', 'case model', 'cascade');
