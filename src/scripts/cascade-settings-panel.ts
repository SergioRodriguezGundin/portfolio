// Settings panel: a development tool over Journey for tuning the scene settings by eye.
// It edits the settings object the Cascade scene reads on every frame, so a slider changes
// the Cascade at once. Only a development build loads this module, and only when asked.

import '../styles/cascade-settings-panel.css';
import { MOBILE_QUERY, type CascadeSettings, type SceneSettings } from './cascade-settings';

type Range = [min: number, max: number, step: number];

// How far each slider reaches. The groups and names are the scene settings' own.
const RANGES: { [Group in keyof SceneSettings]: Record<keyof SceneSettings[Group], Range> } = {
  camera: { posX: [-4, 4, 0.01], posY: [-3, 3, 0.01], dolly: [1, 16, 0.05], fov: [8, 90, 1] },
  case: { yaw: [-80, 80, 1], roll: [-30, 30, 0.5], size: [0.3, 2, 0.01] },
  cascade: { right: [-2, 2, 0.01], rise: [-1.5, 1.5, 0.01], depth: [0, 3, 0.01] },
  parallax: { pushX: [0, 15, 0.1], pushY: [0, 15, 0.1] },
  float: {
    height: [0, 0.15, 0.005],
    lean: [0, 10, 0.1],
    nod: [0, 10, 0.1],
    swell: [0, 0.05, 0.001],
    // Never zero: a cycle takes some time.
    period: [0.5, 12, 0.1],
    shadow: [0, 1, 0.01],
  },
  held: {
    x: [-2, 2, 0.01],
    y: [-2, 2, 0.01],
    // Short of the camera, wherever its dolly is.
    z: [-1, 0.95, 0.01],
    heldSize: [0.3, 2, 0.01],
    openSize: [0.3, 2, 0.01],
    openFill: [0.3, 1, 0.01],
    openShift: [-2, 2, 0.01],
    tiltLimit: [0, 90, 1],
    // Never zero: a move takes some time.
    openTime: [0.1, 6, 0.05],
    closeTime: [0.1, 6, 0.05],
    reliefTime: [0.1, 6, 0.05],
  },
  approach: { from: [0, 1, 0.01], to: [0, 1, 0.01] },
  sheen: { travel: [0, 180, 1], strength: [0, 1, 0.01] },
};

type Viewport = keyof CascadeSettings;
/** One group of a set, by setting name. */
type Values = Record<string, number>;

function el<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

/** One viewport's set, written the way the scene settings are, to be pasted over them. */
function asCode(viewport: Viewport, set: SceneSettings): string {
  const groups = Object.entries(set).map(([group, values]) => {
    const pairs = Object.entries(values as Values).map(([name, value]) => `${name}: ${value}`);
    return `    ${group}: { ${pairs.join(', ')} },`;
  });
  return [`  ${viewport}: {`, ...groups, '  },'].join('\n');
}

/** Mounts the panel on the Cascade's pane. `settings` is edited in place. */
export function mountSettingsPanel(pane: HTMLElement, settings: CascadeSettings): void {
  // The values in the code, for the reset.
  const coded = structuredClone(settings);
  const mobile = matchMedia(MOBILE_QUERY);
  const viewport = (): Viewport => (mobile.matches ? 'mobile' : 'desktop');

  const panel = el('aside', 'cascade-panel');
  panel.setAttribute('aria-label', 'Cascade settings');
  const toggle = el('button', '', 'settings');
  toggle.type = 'button';
  const body = el('div', 'cascade-panel__body');
  body.id = 'cascade-panel-body';
  toggle.setAttribute('aria-controls', body.id);
  const editing = el('p', 'cascade-panel__editing');
  body.append(editing);

  // Each slider, with how to read and write its setting in the set being edited.
  const sliders: { input: HTMLInputElement; output: HTMLOutputElement; group: string; name: string }[] = [];
  const groupOf = (group: string) => (settings[viewport()] as unknown as Record<string, Values>)[group];

  for (const [group, ranges] of Object.entries(RANGES)) {
    const fieldset = el('fieldset');
    fieldset.append(el('legend', '', group));
    for (const [name, [min, max, step]] of Object.entries(ranges as Record<string, Range>)) {
      const label = el('label', '', name);
      const input = el('input');
      input.type = 'range';
      input.id = label.htmlFor = `cascade-panel-${group}-${name}`;
      input.min = String(min);
      input.max = String(max);
      input.step = String(step);
      const output = el('output');
      output.htmlFor.add(input.id);
      input.addEventListener('input', () => {
        groupOf(group)[name] = Number(input.value);
        sync();
      });
      sliders.push({ input, output, group, name });
      fieldset.append(label, input, output);
    }
    body.append(fieldset);
  }

  const readout = el('pre', 'cascade-panel__readout');
  const actions = el('div', 'cascade-panel__actions');
  const reset = el('button', '', 'reset');
  const copy = el('button', '', 'copy values');
  reset.type = copy.type = 'button';
  actions.append(reset, copy);
  body.append(readout, actions);

  /** Shows the set for the current viewport. */
  function sync() {
    editing.textContent = `editing the ${viewport()} values`;
    for (const { input, output, group, name } of sliders) {
      const value = groupOf(group)[name];
      input.value = String(value);
      output.textContent = String(value);
    }
    readout.textContent = asCode(viewport(), settings[viewport()]);
  }

  reset.addEventListener('click', () => {
    settings[viewport()] = structuredClone(coded[viewport()]);
    sync();
  });

  let relabel = 0;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(readout.textContent ?? '');
      copy.textContent = 'copied';
    } catch {
      // No clipboard here: select the values, so they can be copied by hand.
      getSelection()?.selectAllChildren(readout);
      copy.textContent = 'selected: copy by hand';
    }
    clearTimeout(relabel);
    relabel = window.setTimeout(() => (copy.textContent = 'copy values'), 1500);
  });

  function setOpen(open: boolean) {
    body.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }
  toggle.addEventListener('click', () => setOpen(body.hidden));
  // A press on the panel is the panel's own, never a drag or a click on the Cascade. So is a key
  // pressed in it, but for Esc, which closes the open Case from anywhere.
  panel.addEventListener('pointerdown', (event) => event.stopPropagation());
  panel.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') event.stopPropagation();
  });
  // Crossing the mobile width swaps the set being edited, as it swaps the one the scene uses.
  mobile.addEventListener('change', sync);

  setOpen(!mobile.matches);
  sync();
  panel.append(toggle, body);
  pane.append(panel);
}
