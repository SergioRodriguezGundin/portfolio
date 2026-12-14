import { expect, test, type Page } from './opened';
import { CASCADE_PIXEL_SHARE } from './scene-pixels';

// Most recent first. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];
const LAST = names.length - 1;
// Each project's Role line, in the same order. The literals are the spec's too.
const roleLines = [
  'Lead Software Engineer at Dixper, on its e-sports fan platform.',
  'Software Engineer on the process mining platform.',
  'Software Engineer and Squad Lead on live streaming interactions.',
  'Frontend Developer at Secture, on the fantasy football app.',
  "Frontend Developer at Sopra Steria, on the bank's web products.",
  'Frontend Developer at Webtools, on a survey and insights tool.',
];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
/** The entry the section marks as the Active Case's. */
const activeEntry = (page: Page) => journeyOf(page).locator('article[aria-current="true"]');
/** The 3D scene's canvas; the flat Covers are canvases too, but they are images to assistive technology. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');

/** Waits for Journey to upgrade to the Cascade. The scene's code is fetched late, so allow it time. */
const upgraded = (page: Page) => expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });

/** Scrolls the page to a point of Journey, in screens from its top: 0 puts its top at the top of the screen. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

async function expectActive(page: Page, index: number) {
  await expect(activeEntry(page).getByRole('heading')).toHaveText(names[index]);
  await expect(journeyOf(page).getByText(`0${index + 1} / 06`)).toBeVisible();
}

/** Makes a Case the Active Case with the right arrow key, from the first one. */
async function arrowTo(page: Page, index: number) {
  for (let i = 1; i <= index; i++) {
    await page.keyboard.press('ArrowRight');
    await expectActive(page, i);
  }
}

/** How far the page has scrolled into Journey, in pixels: 0 with the section's top at the top of the screen. */
const scrolledInto = (page: Page) =>
  page.evaluate(() => -document.querySelector('#journey')!.getBoundingClientRect().top);

/** The page is where `scrollToJourney` left it: nothing has scrolled it. */
async function expectNotScrolled(page: Page) {
  expect(Math.abs(await scrolledInto(page))).toBeLessThanOrEqual(1);
}

/** Has the page note, for each key press, whether its own listeners left it to the browser. */
async function watchKeys(page: Page) {
  await page.evaluate(() => {
    const seen = ((window as unknown as { leftAlone: boolean[] }).leftAlone = [] as boolean[]);
    // Added after the page's own listeners, so it sees what they decided.
    window.addEventListener('keydown', (event) => seen.push(!event.defaultPrevented));
  });
  return async (key: string) => {
    await page.keyboard.press(key);
    return page.evaluate(() => (window as unknown as { leftAlone: boolean[] }).leftAlone.pop());
  };
}

test.describe('with 3D available and no reduced-motion preference', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await upgraded(page);
    await scrollToJourney(page);
    await expectActive(page, 0);
  });

  test('on arrival the most recent project is the Active Case, in the Cascade', async ({ page }) => {
    await expectActive(page, 0);
    await expect(sceneCanvas(page)).toHaveAttribute('data-case', 'cascade');
  });

  test('the Details card does not show the Role line', async ({ page }) => {
    await expect(activeEntry(page).getByText(roleLines[0], { exact: true })).toBeHidden();
  });

  test('the scene is drawn with every pixel of its stage, though it was built while the stage was still small in the Passage', async ({ page }) => {
    await expect(async () => {
      const { drawn, shown } = await sceneCanvas(page).evaluate((canvas: HTMLCanvasElement) => ({
        drawn: canvas.width,
        shown: canvas.clientWidth * Math.min(window.devicePixelRatio, 2),
      }));
      // Every pixel the tests ask the scene for: they have it drawn with a share of its own.
      expect(drawn).toBeGreaterThanOrEqual(Math.floor(shown * CASCADE_PIXEL_SHARE));
    }).toPass({ timeout: 5_000 });
  });

  test('scrolling through Journey, past it and back leaves the Active Case as it was', async ({ page }) => {
    await arrowTo(page, 2);
    // Part of the way through, past its end, back above its start and back to it.
    for (const screens of [0.4, 1.5, -1, 0]) {
      await scrollToJourney(page, screens);
      await page.waitForTimeout(200);
      await expectActive(page, 2);
    }
  });

  test('Journey is one screen tall, and scrolling a screen on reaches the next section', async ({ page }) => {
    const { height } = page.viewportSize()!;
    expect(Math.abs((await journeyOf(page).boundingBox())!.height - height)).toBeLessThanOrEqual(1);
    await expect(sceneCanvas(page)).toBeInViewport({ ratio: 0.99 });

    await scrollToJourney(page, 1);
    await expect(async () => {
      const about = (await page.getByRole('region', { name: 'About' }).boundingBox())!;
      expect(Math.abs(about.y)).toBeLessThanOrEqual(1);
    }).toPass();
  });

  test('the details card shows only the Active Case\x27s entry', async ({ page }) => {
    await arrowTo(page, 1);
    const entries = journeyOf(page).getByRole('article');
    for (const i of names.keys()) {
      await expect(entries.nth(i)).toHaveCSS('opacity', i === 1 ? '1' : '0');
    }
    // The flat Covers have given way to the canvas.
    await expect(journeyOf(page).getByRole('img', { name: /^Cover of/ })).toHaveCount(0);
  });

  test('the Details card lists the Active Case\x27s key ideas, and they change with it', async ({ page, isMobile }) => {
    const ideas = () => activeEntry(page).getByRole('list', { name: 'Key ideas' }).getByRole('listitem');
    // On a narrow screen the Details card arrives folded.
    if (isMobile) await journeyOf(page).getByRole('button', { name: 'Project details' }).click();
    // The literals are the spec's, not read from the content.
    await expect(ideas()).toHaveText(['Real-time game events', 'Custom game UI', 'Lead Engineer']);
    await expect(ideas().first()).toBeVisible();
    await arrowTo(page, 2);
    await expect(ideas()).toHaveText(['Squad Lead', 'Tech startup', 'Payments & subscriptions']);
    await expect(ideas().first()).toBeVisible();
  });

  test('every entry stays in the accessibility tree and the canvas is hidden from it', async ({ page }) => {
    const journey = journeyOf(page);
    await expect(journey.getByRole('heading')).toHaveText(names);
    await arrowTo(page, 3);
    await expect(journey.getByRole('heading')).toHaveText(names);
    await expect(journey.getByRole('article')).toHaveCount(names.length);
    await expect(sceneCanvas(page)).toHaveCount(1);
    await expect(journey.locator('canvas:not([aria-hidden="true"]):not([role="img"])')).toHaveCount(0);
  });

  test('the left and right arrow keys move one Case back or forward, without scrolling the page', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await expectActive(page, 1);
    await page.keyboard.press('ArrowRight');
    await expectActive(page, 2);
    await page.keyboard.press('ArrowLeft');
    await expectActive(page, 1);
    await page.keyboard.press('ArrowLeft');
    await expectActive(page, 0);
    await expectNotScrolled(page);
  });

  test('the up and down arrow keys are left to the browser, and do not move the Cascade', async ({ page }) => {
    const press = await watchKeys(page);
    await arrowTo(page, 1);
    for (const key of ['ArrowDown', 'ArrowUp']) expect(await press(key)).toBe(true);
    // The scroll that follows is the browser's own and is not asserted. The emulated phone does not
    // scroll on key presses, and headless Chrome, drawing the Cascade's float in software, drops key
    // scrolls when several tests run at once.
    await page.waitForTimeout(300);
    await expectActive(page, 1);
  });

  test('at the first and last Case the arrow key that leads no further does nothing', async ({ page }) => {
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(300);
    await expectActive(page, 0);

    await arrowTo(page, LAST);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await expectActive(page, LAST);
    await expectNotScrolled(page);
  });

  test('with most of Journey scrolled off the screen, the arrow keys do not move the Cascade', async ({ page }) => {
    await scrollToJourney(page, 0.8);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await expectActive(page, 0);
  });

  test('with focus in a form field or editable text, the arrow keys are left alone', async ({ page }) => {
    // The page has no field of its own yet, so the test brings two.
    await page.evaluate(() => {
      const stage = document.querySelector('#journey [data-stage]')!;
      stage.insertAdjacentHTML(
        'beforeend',
        `<input aria-label="A field" style="position: absolute; top: 0; left: 0" />
         <p contenteditable="true" aria-label="Editable text" style="position: absolute; top: 2em; left: 0">text</p>`,
      );
    });
    await arrowTo(page, 1);
    const press = await watchKeys(page);

    for (const name of ['A field', 'Editable text']) {
      await page.getByLabel(name).focus();
      for (const key of ['ArrowRight', 'ArrowLeft']) expect(await press(key)).toBe(true);
      await page.waitForTimeout(300);
      await expectActive(page, 1);
    }
  });

  test('a click on a Case further back makes it the Active Case, without scrolling the page', async ({ page, isMobile }) => {
    // A point where a Case behind the first one shows with the first Case active, as fractions
    // of the viewport, and which Case it is. Read off the scene's framing on each screen size.
    const behind = isMobile ? { x: 0.02, y: 0.35, index: 2 } : { x: 0.173, y: 0.5, index: 1 };
    const { width, height } = page.viewportSize()!;
    // The scene draws only what it has been seen to show.
    await page.waitForTimeout(500);

    await page.mouse.click(width * behind.x, height * behind.y);
    await expectActive(page, behind.index);
    await expectNotScrolled(page);
  });

  test('a Cover seen through the glass keeps its brand colour, untinted', async ({ page, isMobile }) => {
    // Fanship's brand colour, and a point of its Cover's flat fill that no reflection falls on with
    // the first Case active, as fractions of the viewport. Read off the scene's framing on each screen size.
    const brand = [0x38, 0x5b, 0x8f];
    const clear = isMobile ? { x: 0.48, y: 0.333 } : { x: 0.477, y: 0.475 };
    const { width, height } = page.viewportSize()!;
    // The scene draws only what it has been seen to show.
    await page.waitForTimeout(500);
    await expect(sceneCanvas(page)).toHaveAttribute('data-glass', 'physical');

    const pixel = await page.screenshot({
      clip: { x: Math.round(width * clear.x), y: Math.round(height * clear.y), width: 1, height: 1 },
    });
    const seen = await page.evaluate(async (png) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const context = new OffscreenCanvas(1, 1).getContext('2d')!;
      context.drawImage(image, 0, 0);
      return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
    }, pixel.toString('base64'));
    // Clear plastic reflects a twentieth of the light that reaches it, so the colour arrives a
    // shade darker. A tint, or a reflection of the studio's lights, would be tens of levels away.
    brand.forEach((level, channel) => expect(Math.abs(seen[channel] - level)).toBeLessThanOrEqual(4));
  });

  test('a sideways drag on the Cascade moves one Case in its direction, and a short one moves none', async ({ page }) => {
    const { width, height } = page.viewportSize()!;
    // Clear paper above the Cascade, away from the details card.
    const from = { x: width * 0.5, y: height * 0.05 };
    const drag = async (dx: number) => {
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x + dx, from.y + 10, { steps: 5 });
      await page.mouse.up();
    };

    await drag(-120);
    await expectActive(page, 1);
    await drag(120);
    await expectActive(page, 0);

    await drag(-30);
    await page.waitForTimeout(300);
    await expectActive(page, 0);
    await expectNotScrolled(page);
  });
});

test('a link to #journey lands on the section with the most recent project the Active Case', async ({ page }) => {
  await page.goto('/#journey');
  await upgraded(page);
  await expectActive(page, 0);
  await expect(async () => {
    expect(Math.abs((await journeyOf(page).boundingBox())!.y)).toBeLessThanOrEqual(1);
  }).toPass();
});

/** Journey as the list: no canvas, nothing pinned, every project, Cover and Role line on show. */
async function expectTheList(page: Page) {
  const journey = journeyOf(page);
  const covers = journey.getByRole('img', { name: /^Cover of/ });
  await expect(covers).toHaveCount(names.length);
  for (const i of names.keys()) await expect(covers.nth(i)).toHaveAttribute('data-cover', 'ready');

  await expect(sceneCanvas(page)).toHaveCount(0);
  await expect(activeEntry(page)).toHaveCount(0);
  await expect(journey.getByText('01 / 06')).toBeHidden();
  await expect(journey.getByRole('button')).toHaveCount(0);
  await expect(journey.getByRole('heading')).toHaveText(names);
  for (const i of names.keys()) {
    const entry = journey.getByRole('article').nth(i);
    await expect(entry).toHaveCSS('opacity', '1');
    await expect(covers.nth(i)).toBeVisible();
    await expect(entry.getByText(roleLines[i], { exact: true })).toBeVisible();
  }

  // Not pinned: the first entry scrolls away with the page.
  await scrollToJourney(page);
  const first = journey.getByRole('heading', { name: 'Fanship', exact: true });
  const before = (await first.boundingBox())!.y;
  await page.evaluate(() => window.scrollBy(0, 200));
  const after = (await first.boundingBox())!.y;
  expect(before - after).toBeCloseTo(200, 0);
}

test('with reduced motion, Journey is the list', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expectTheList(page);
});

test('where 3D cannot be drawn, Journey is the list', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.includes('webgl') ? null : getContext.call(this, type as '2d', ...(rest as []));
    } as typeof getContext;
  });
  await page.goto('/');
  await expectTheList(page);
});

test('where the Case model fails to load, Journey is the list', async ({ page }) => {
  const asked = page.waitForRequest('**/models/case.glb');
  await page.route('**/models/case.glb', (route) => route.abort());
  await page.goto('/');
  await asked;
  await expectTheList(page);
});

test('while the Case model loads, Journey is the list', async ({ page }) => {
  let deliver = () => {};
  const held = new Promise<void>((resolve) => (deliver = resolve));
  const asked = page.waitForRequest('**/models/case.glb');
  await page.route('**/models/case.glb', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');
  await asked;
  await expectTheList(page);
  deliver();
  await upgraded(page);
});
