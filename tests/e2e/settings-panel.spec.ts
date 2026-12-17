import { expect, test, type Locator, type Page } from './opened';

// The tests run against the dev server, where the settings panel exists but only appears
// when the address asks for it. A production build does not carry it at all.
const ASKED_FOR = '/?settings';

// The groups and their settings, as the spec's scene settings list them.
const groups = {
  camera: ['posX', 'posY', 'dolly', 'fov'],
  case: ['yaw', 'roll', 'size'],
  cascade: ['right', 'rise', 'depth'],
  parallax: ['pushX', 'pushY'],
  // The Float: how far each of its four movements goes, how long a cycle takes, and how dark the Float shadow is.
  float: ['height', 'lean', 'nod', 'swell', 'period', 'shadow'],
  // The Held Case: where it stands closed, how it lies open, how far it tilts, and its times.
  held: ['x', 'y', 'z', 'heldSize', 'openSize', 'openFill', 'openShift', 'tiltLimit', 'openTime', 'closeTime', 'reliefTime'],
  // The Approach: the stretch of it over which the Active Case travels.
  approach: ['from', 'to'],
  // The Sheen: how far it turns with the pointer, and how bright it is.
  sheen: ['travel', 'strength'],
};

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const panelOf = (page: Page) => page.getByRole('complementary', { name: 'Cascade settings' });
const toggleOf = (page: Page) => panelOf(page).getByRole('button', { name: 'settings' });
const upgraded = (page: Page) =>
  expect(journeyOf(page).locator('canvas[aria-hidden="true"]')).toBeAttached({ timeout: 20_000 });

/**
 * Scrolls Journey's pane to the top of the screen. Until the page has passed the Passage into
 * Journey, Intro is drawn over the pane and takes its clicks, the panel's included.
 */
const toJourney = (page: Page) => page.evaluate(() => document.querySelector('#journey')!.scrollIntoView());

/** Opens the page at Journey with the panel asked for, and the panel itself where it starts collapsed. */
async function openPanel(page: Page) {
  await page.goto(ASKED_FOR);
  await upgraded(page);
  await expect(toggleOf(page)).toBeVisible({ timeout: 20_000 });
  await toJourney(page);
  if ((await toggleOf(page).getAttribute('aria-expanded')) === 'false') await toggleOf(page).click();
}

test('the settings panel is absent unless it is asked for', async ({ page }) => {
  await page.goto('/');
  await upgraded(page);
  // The panel is mounted after the upgrade, so give a stray one time to show up.
  await page.waitForTimeout(2000);
  await expect(panelOf(page)).toHaveCount(0);
  await expect(page.getByRole('slider')).toHaveCount(0);
});

test('the panel has a slider for every scene setting, in the spec\x27s groups', async ({ page }) => {
  await openPanel(page);
  for (const [group, settings] of Object.entries(groups)) {
    const sliders = panelOf(page).getByRole('group', { name: group, exact: true }).getByRole('slider');
    await expect(sliders).toHaveCount(settings.length);
    for (const [i, setting] of settings.entries()) await expect(sliders.nth(i)).toHaveAccessibleName(setting);
  }
  await expect(panelOf(page).getByRole('slider')).toHaveCount(Object.values(groups).flat().length);
});

test('the panel starts open on a wide screen and collapsed on a narrow one, and can be collapsed', async ({
  page,
  isMobile,
}) => {
  await page.goto(ASKED_FOR);
  await upgraded(page);
  await toJourney(page);
  const sliders = panelOf(page).getByRole('slider');
  await expect(toggleOf(page)).toHaveAttribute('aria-expanded', String(!isMobile), { timeout: 20_000 });
  await expect(sliders.first()).toBeVisible({ visible: !isMobile });

  await toggleOf(page).click();
  await expect(sliders.first()).toBeVisible({ visible: !!isMobile });
  await toggleOf(page).click();
  await expect(sliders.first()).toBeVisible({ visible: !isMobile });
});

const viewportOf = (isMobile: boolean | undefined) => (isMobile ? 'mobile' : 'desktop');
const slider = (page: Page, name: string) => panelOf(page).getByRole('slider', { name, exact: true });
/** The current value, as the panel shows it beside a slider. */
const shown = (page: Page, name: string) => panelOf(page).locator(`output[for$="-${name}"]`);
/** What is on the clipboard. Windows hands its line endings back as CRLF. */
const clipboard = async (page: Page) =>
  (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n');

// The values themselves are not the tests' business: the panel exists so that they can be retuned.
// So the tests read them off the panel, and only the shape they are copied in is written out here.
/** The set the panel shows, written the way the scene settings are: one line per group. */
async function shownAsCode(page: Page, viewport: string) {
  // Read in one go: a page busy drawing takes its time over each question.
  const values = await panelOf(page)
    .locator('output')
    .evaluateAll((outputs) => outputs.map((output) => output.textContent));
  const lines = [`  ${viewport}: {`];
  let next = 0;
  for (const [group, settings] of Object.entries(groups)) {
    const pairs = settings.map((setting) => `${setting}: ${values[next++]}`);
    lines.push(`    ${group}: { ${pairs.join(', ')} },`);
  }
  return [...lines, '  },'].join('\n');
}

test('the panel says which viewport\x27s set it is editing and shows each current value', async ({ page, isMobile }) => {
  await openPanel(page);
  await expect(panelOf(page).getByText(`editing the ${viewportOf(isMobile)} values`)).toBeVisible();
  for (const setting of Object.values(groups).flat()) {
    await expect(shown(page, setting)).toHaveText(/^-?\d+(\.\d+)?$/);
    await expect(slider(page, setting)).toHaveValue((await shown(page, setting).textContent())!);
  }
});

test('moving a slider changes its value, and reset returns the set to the values in the code', async ({ page }) => {
  await openPanel(page);
  const coded = { fov: await shown(page, 'fov').textContent(), rise: await shown(page, 'rise').textContent() };
  // Neither is a starting value on either viewport.
  await slider(page, 'fov').fill('70');
  await slider(page, 'rise').fill('0.5');
  await expect(shown(page, 'fov')).toHaveText('70');
  await expect(shown(page, 'rise')).toHaveText('0.5');

  await panelOf(page).getByRole('button', { name: 'reset' }).click();
  await expect(shown(page, 'fov')).toHaveText(coded.fov!);
  await expect(shown(page, 'rise')).toHaveText(coded.rise!);
  await expect(slider(page, 'fov')).toHaveValue(coded.fov!);
});

test('moving a slider changes the Cascade at once', async ({ page, isMobile }) => {
  // A point where a Case behind the first one shows, as in the Cascade's own click test.
  const behind = isMobile ? { x: 0.893, y: 0.38, index: 1 } : { x: 0.827, y: 0.7, index: 1 };
  const { width, height } = page.viewportSize()!;
  const heading = journeyOf(page).locator('article[data-active]').getByRole('heading');
  // The panel opens with the pane at the top of the screen, so the point is where the Cascade's
  // test read it.
  await openPanel(page);
  await expect(heading).toHaveText('Fanship');

  // With the Cascade running off to the left, no Case is under that point: a click there moves nothing.
  await slider(page, 'right').fill('-2');
  await toggleOf(page).click();
  await page.waitForTimeout(500);
  await page.mouse.click(width * behind.x, height * behind.y);
  await page.waitForTimeout(700);
  await expect(heading).toHaveText('Fanship');

  // Back at the values in the code, the same click brings that Case to the front.
  await toggleOf(page).click();
  await panelOf(page).getByRole('button', { name: 'reset' }).click();
  await toggleOf(page).click();
  await page.waitForTimeout(500);
  await page.mouse.click(width * behind.x, height * behind.y);
  await expect(heading).not.toHaveText('Fanship');
});

// As the Held Case's own tests have them.
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state, { timeout: 30_000 });
/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second. */
const toApproach = (page: Page, screens: number) =>
  page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);

test('the stretch of the Approach in which the Case travels follows its sliders at once', async ({ page }) => {
  await openPanel(page);
  await toApproach(page, 0.5);
  await page.waitForTimeout(500);
  await expectCase(page, 'cascade');
  // With its way out of the Cascade over by half-way, the Case is held there.
  await slider(page, 'to').fill('0.5');
  await expectCase(page, 'held');
  await panelOf(page).getByRole('button', { name: 'reset' }).click();
  await expectCase(page, 'cascade');
});

test.describe('with a Case held', () => {
  /** A point on the Held Case, as a fraction of the viewport. */
  const onActive = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.333 } : { x: 0.477, y: 0.475 });
  async function clickCase(page: Page, isMobile: boolean) {
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width * onActive(isMobile).x, height * onActive(isMobile).y);
  }
  type Box = { left: number; top: number; right: number; bottom: number };
  /**
   * The box around the Case that is out of the Cascade, lid and tray, once it has stopped moving.
   * After a change, `from` is the box it had before: the next frame may not be drawn yet.
   */
  async function restingBox(page: Page, from?: Box) {
    const before = from ? Object.values(from).join(' ') : '';
    let last = '';
    let box: Box = { left: 0, top: 0, right: 0, bottom: 0 };
    await expect
      .poll(
        async () => {
          const said = (await sceneCanvas(page).getAttribute('data-case-box')) ?? '';
          const still = said !== '' && said !== before && said === last;
          last = said;
          const [left, top, right, bottom] = said.split(' ').map(Number);
          box = { left, top, right, bottom };
          return still;
        },
        { timeout: 45_000, intervals: [200] },
      )
      .toBe(true);
    return box;
  }
  /**
   * A press of the mouse in the middle of one of the panel's buttons. With a Case out of the
   * Cascade the scene, drawn in software, keeps the page busy, and Playwright's own click waits
   * many seconds for the button to hold still.
   */
  async function press(page: Page, button: Locator) {
    // The panel scrolls, and the button may be past its fold.
    await button.evaluate((node) => node.scrollIntoView({ block: 'nearest' }));
    const box = (await button.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  /** Shows the panel's sliders, or puts them away: on a narrow screen, where they cover the Case. */
  async function showSliders(page: Page, show: boolean) {
    if (page.viewportSize()!.width >= 768) return;
    if ((await toggleOf(page).getAttribute('aria-expanded')) !== String(show)) await press(page, toggleOf(page));
    await expect(toggleOf(page)).toHaveAttribute('aria-expanded', String(show));
  }

  test.beforeEach(async ({ page }) => {
    await page.goto(ASKED_FOR);
    await upgraded(page);
    await expect(toggleOf(page)).toBeVisible({ timeout: 20_000 });
    await toJourney(page);
    // To the second screen, where the Approach has ended.
    await toApproach(page, 1);
    await expectCase(page, 'held');
    // The scene draws only what it has been seen to show.
    await page.waitForTimeout(500);
  });

  test('its size follows its slider at once, reset undoes it, and it stays held', async ({ page }) => {
    const before = await restingBox(page);
    await showSliders(page, true);
    await slider(page, 'heldSize').fill('0.4');
    const smaller = await restingBox(page, before);
    expect(smaller.right - smaller.left).toBeLessThan((before.right - before.left) * 0.7);

    await press(page, panelOf(page).getByRole('button', { name: 'reset' }));
    expect(await restingBox(page, smaller)).toEqual(before);
    await showSliders(page, false);
    await expectCase(page, 'held');
  });

  test('where it stands follows its sliders at once, and it stays held', async ({ page }) => {
    const before = await restingBox(page);
    await showSliders(page, true);
    await slider(page, 'x').fill('0.5');
    await slider(page, 'y').fill('-0.3');
    const moved = await restingBox(page, before);
    expect(moved.left).toBeGreaterThan(before.left + 20);
    expect(moved.top).toBeGreaterThan(before.top + 20);

    // Further from the camera, it is drawn smaller.
    await slider(page, 'z').fill('-0.5');
    const further = await restingBox(page, moved);
    expect(further.right - further.left).toBeLessThan((moved.right - moved.left) * 0.85);
    await expectCase(page, 'held');
  });

  test('its tilt stops at the limit the panel sets, at once', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    const tilt = async () => Number(((await sceneCanvas(page).getAttribute('data-turn')) ?? '').split(' ')[1]);
    await page.mouse.move(width * 0.5, height * 0.12);
    await page.mouse.down();
    await page.mouse.move(width * 0.5, height * 0.9, { steps: 8 });
    await page.mouse.up();
    const coded = await tilt();
    expect(coded).toBeGreaterThan(12);

    await showSliders(page, true);
    await slider(page, 'tiltLimit').fill('12');
    await expect.poll(tilt).toBe(12);
    await expectCase(page, 'held');
  });

  test('the time to open follows its slider', async ({ page, isMobile }) => {
    await showSliders(page, true);
    // Longer than the opening takes with the values in the code, by seconds.
    await slider(page, 'openTime').fill('6');
    await showSliders(page, false);
    // Timed in the page, from the click to the moment the canvas says `open`: a page busy
    // drawing answers the test late.
    await sceneCanvas(page).evaluate((canvas) => {
      const times: number[] = [];
      (window as unknown as { opening: number[] }).opening = times;
      window.addEventListener('pointerup', () => times.push(performance.now()), { once: true });
      new MutationObserver(() => {
        if (canvas.dataset.case === 'open' && times.length === 1) times.push(performance.now());
      }).observe(canvas, { attributes: true, attributeFilter: ['data-case'] });
    });
    await clickCase(page, !!isMobile);
    await expectCase(page, 'open');
    const [clicked, opened] = await page.evaluate(() => (window as unknown as { opening: number[] }).opening);
    // The first frame after the click counts the time since the frame before it, and drawn in
    // software a frame can last over a second. With the values in the code it is 2.3 s at most.
    expect(opened - clicked).toBeGreaterThan(3500);
  });

  test.describe('and open', () => {
    test.beforeEach(async ({ page, isMobile }) => {
      await clickCase(page, !!isMobile);
      await expectCase(page, 'open');
    });

    test('its sideways shift follows its slider at once, and it stays open', async ({ page }) => {
      const before = await restingBox(page);
      await showSliders(page, true);
      await slider(page, 'openShift').fill('0.3');
      const shifted = await restingBox(page, before);
      expect(shifted.left).toBeGreaterThan(before.left + 10);
      // Off the centre it is seen a little from the side, so its width on screen is not quite the same.
      expect(Math.abs(shifted.right - shifted.left - (before.right - before.left))).toBeLessThan(40);

      // A press on the panel is the panel's own.
      await press(page, panelOf(page).getByRole('button', { name: 'reset' }));
      expect(await restingBox(page, shifted)).toEqual(before);
      await expectCase(page, 'open');
    });

    test('its size follows its sliders at once, and it stays open', async ({ page }) => {
      const before = await restingBox(page);
      await showSliders(page, true);
      await slider(page, 'openSize').fill('0.4');
      const smaller = await restingBox(page, before);
      expect(smaller.right - smaller.left).toBeLessThan((before.right - before.left) * 0.9);

      // No wider than its share of the pane, however large it is asked to be.
      await slider(page, 'openFill').fill('0.4');
      await slider(page, 'openSize').fill('2');
      const filling = await restingBox(page, smaller);
      expect(filling.right - filling.left).toBeLessThan(page.viewportSize()!.width * 0.5);
      await expectCase(page, 'open');
    });
  });
});

/**
 * Starts noting every label the "copy values" button takes. The label that answers a press
 * lasts a second and a half, and a page busy drawing can let all of it go by between two looks.
 */
async function noteCopyLabels(page: Page) {
  await panelOf(page)
    .getByRole('button', { name: 'copy values' })
    .evaluate((button) => {
      const labels: string[] = [];
      (window as unknown as { copyLabels: string[] }).copyLabels = labels;
      new MutationObserver(() => labels.push(button.textContent ?? '')).observe(button, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    });
}

/** Waits until the button has answered `times` presses with `label`. */
const answered = (page: Page, label: string, times = 1) =>
  expect
    .poll(() =>
      page.evaluate(
        (label) => (window as unknown as { copyLabels: string[] }).copyLabels.filter((l) => l === label).length,
        label,
      ),
    )
    .toBe(times);

test('"copy values" puts the current set on the clipboard in the scene settings\x27 shape', async ({
  page,
  context,
  isMobile,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPanel(page);
  const copy = panelOf(page).getByRole('button', { name: /copy values|copied/ });
  await noteCopyLabels(page);

  await copy.click();
  await answered(page, 'copied');
  expect(await clipboard(page)).toBe(await shownAsCode(page, viewportOf(isMobile)));

  // A moved slider is in the next copy.
  await slider(page, 'fov').fill('70');
  await copy.click();
  await answered(page, 'copied', 2);
  const text = await clipboard(page);
  expect(text).toBe(await shownAsCode(page, viewportOf(isMobile)));
  expect(text).toContain('fov: 70 },');
});

test('without a clipboard, "copy values" selects the values to copy by hand', async ({ page, isMobile }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
  });
  await openPanel(page);
  await noteCopyLabels(page);
  await panelOf(page).getByRole('button', { name: 'copy values' }).click();
  await answered(page, 'selected: copy by hand');
  expect(await page.evaluate(() => getSelection()!.toString())).toBe(await shownAsCode(page, viewportOf(isMobile)));
});
