import { expect, test, type Page } from './opened';

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const expectCase = (page: Page, state: 'cascade' | 'held' | 'open') =>
  expect(sceneCanvas(page)).toHaveAttribute('data-case', state, { timeout: 30_000 });

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the Cascade, 1 the Held Case. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

interface Float {
  /** How far above where it stands the Active Case is drawn, in scene units; negative below. */
  rise: number;
  /** How far it leans to one side as the visitor sees it, in degrees. */
  lean: number;
  /** How far it nods towards the visitor or away, in degrees. */
  nod: number;
  /** How many times its own size it is drawn. */
  swell: number;
}

/** Where the Float has the Active Case at this moment, away from where it stands. */
async function floatOf(page: Page): Promise<Float> {
  const [rise, lean, nod, swell] = ((await sceneCanvas(page).getAttribute('data-float')) ?? '').split(' ').map(Number);
  return { rise, lean, nod, swell };
}

const AT_REST: Float = { rise: 0, lean: 0, nod: 0, swell: 1 };

/** Watches the Float until `seen` says it has seen enough of it, and gives back all it saw. */
async function watchFloat(page: Page, seen: (samples: Float[]) => boolean) {
  const samples: Float[] = [];
  await expect
    .poll(
      async () => {
        samples.push(await floatOf(page));
        return seen(samples);
      },
      // Drawn in software, the scene's clock runs slow: a cycle can take several times its 3.5 seconds.
      { timeout: 60_000, intervals: [100] },
    )
    .toBe(true);
  return samples;
}

/** Each of the Float's four movements has been seen on both sides of where the Case stands. */
const bothWays = (samples: Float[]) =>
  (['rise', 'lean', 'nod', 'swell'] as const).every(
    (part) => samples.some((s) => s[part] > AT_REST[part]) && samples.some((s) => s[part] < AT_REST[part]),
  );

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  // The scene's code is fetched late, so allow it time.
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await scrollToJourney(page);
  await expectCase(page, 'cascade');
});

test('in the Cascade the Active Case rises and sinks, leans, nods and swells, each a little and both ways', async ({ page }) => {
  const samples = await watchFloat(page, bothWays);
  // A little: it never comes near turning round, nor changes size to the eye.
  for (const { rise, lean, nod, swell } of samples) {
    expect(Math.abs(rise)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(lean)).toBeLessThanOrEqual(5);
    expect(Math.abs(nod)).toBeLessThanOrEqual(5);
    expect(Math.abs(swell - 1)).toBeLessThanOrEqual(0.03);
  }
});

/** The Float has been seen above and below where the Case stands. */
const upAndDown = (samples: Float[]) => samples.some((s) => s.rise > 0) && samples.some((s) => s.rise < 0);

// On the Held Case, on the second screen, as fractions of the viewport.
const onHeld = (isMobile: boolean) => (isMobile ? { x: 0.48, y: 0.2 } : { x: 0.477, y: 0.475 });
async function clickHeld(page: Page, isMobile: boolean) {
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width * onHeld(isMobile).x, height * onHeld(isMobile).y);
}

interface Shadow {
  left: number;
  top: number;
  right: number;
  bottom: number;
  /** How dark it is at its centre: 0 is none, 1 night. */
  darkness: number;
}

/** The Float and the Active Case's Float shadow at one moment: where it is on the viewport, or null where there is none. */
async function floatAndShadowOf(page: Page): Promise<{ float: Float; shadow: Shadow | null }> {
  const { float, shadow } = await sceneCanvas(page).evaluate((canvas: HTMLElement) => ({
    float: canvas.dataset.float ?? '',
    shadow: canvas.dataset.floatShadow ?? null,
  }));
  const [rise, lean, nod, swell] = float.split(' ').map(Number);
  if (shadow === null) return { float: { rise, lean, nod, swell }, shadow: null };
  const [left, top, right, bottom, darkness] = shadow.split(' ').map(Number);
  return { float: { rise, lean, nod, swell }, shadow: { left, top, right, bottom, darkness } };
}
const shadowOf = async (page: Page) => (await floatAndShadowOf(page)).shadow;

/** Where the Case that is out of the Cascade stands on the viewport, the Float aside. */
async function caseBox(page: Page) {
  const [left, top, right, bottom] = ((await sceneCanvas(page).getAttribute('data-case-box')) ?? '').split(' ').map(Number);
  return { left, top, right, bottom };
}

test('the Float shadow is smaller and fainter with the Active Case up than with it down', async ({ page }) => {
  const seen: { float: Float; shadow: Shadow | null }[] = [];
  await expect
    .poll(
      async () => {
        seen.push(await floatAndShadowOf(page));
        // Near the top of its rise and near the bottom, both.
        const rises = seen.map(({ float }) => float.rise);
        return Math.max(...rises) > 0.015 && Math.min(...rises) < -0.015;
      },
      { timeout: 60_000, intervals: [100] },
    )
    .toBe(true);
  const byRise = [...seen].sort((a, b) => a.float.rise - b.float.rise);
  expect(byRise[0].shadow).not.toBeNull();
  expect(byRise[byRise.length - 1].shadow).not.toBeNull();
  const down = byRise[0].shadow!;
  const up = byRise[byRise.length - 1].shadow!;
  expect(up.right - up.left).toBeLessThan(down.right - down.left);
  expect(up.darkness).toBeLessThan(down.darkness);
  // Soft: never night itself, and always there.
  for (const { shadow } of seen) {
    expect(shadow!.darkness).toBeGreaterThan(0);
    expect(shadow!.darkness).toBeLessThanOrEqual(0.6);
  }
});

test.describe('with the Case held', () => {
  test.beforeEach(async ({ page }) => {
    await scrollToJourney(page, 1);
    await expectCase(page, 'held');
  });

  test('the Float goes on', async ({ page }) => {
    await watchFloat(page, bothWays);
  });

  test('the Float is still while the Case is open, and returns once it is closed', async ({ page, isMobile }) => {
    await clickHeld(page, isMobile);
    await expectCase(page, 'open');
    expect(await floatOf(page)).toEqual(AT_REST);
    // And stays so.
    await page.waitForTimeout(1500);
    expect(await floatOf(page)).toEqual(AT_REST);

    await page.keyboard.press('Escape');
    await expectCase(page, 'held');
    await watchFloat(page, upAndDown);
  });

  test('the Float shadow is under its foot, and never over the Details card', async ({ page, isMobile }) => {
    // The scene draws only what it has been seen to show.
    await page.waitForTimeout(500);
    const card = (await journeyOf(page).locator('[data-card]').boundingBox())!;
    const box = await caseBox(page);
    const shadow = await shadowOf(page);
    if (isMobile) {
      // The Details card has the lower half, right under the Case: no Float shadow unless it ends above the card.
      if (shadow) expect(shadow.bottom).toBeLessThanOrEqual(card.y);
      return;
    }
    expect(shadow).not.toBeNull();
    // Under the foot: it reaches below the Case, and its middle is under the Case.
    expect(shadow!.bottom).toBeGreaterThan(box.bottom);
    expect(shadow!.top).toBeGreaterThan((box.top + box.bottom) / 2);
    const middle = (shadow!.left + shadow!.right) / 2;
    expect(middle).toBeGreaterThan(box.left);
    expect(middle).toBeLessThan(box.right);
    expect(shadow!.right).toBeLessThanOrEqual(card.x);
  });

  test('the Float shadow goes while the Case is open, and returns once it is closed', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a narrow screen the Held Case has no room for a Float shadow');
    await expect.poll(() => shadowOf(page)).not.toBeNull();
    await clickHeld(page, isMobile);
    await expectCase(page, 'open');
    expect(await shadowOf(page)).toBeNull();
    await page.keyboard.press('Escape');
    await expectCase(page, 'held');
    await expect.poll(() => shadowOf(page), { timeout: 30_000 }).not.toBeNull();
  });

  test('the Float shadow narrows as the Case is turned edge-on', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a narrow screen the Held Case has no room for a Float shadow');
    await expect.poll(() => shadowOf(page)).not.toBeNull();
    const width = async () => {
      const shadow = (await shadowOf(page))!;
      return shadow.right - shadow.left;
    };
    const facing = await width();
    // A drag of a quarter turn: 0.008 radians a pixel.
    const { width: screen, height } = page.viewportSize()!;
    const from = { x: screen * onHeld(isMobile).x, y: height * onHeld(isMobile).y };
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 196, from.y, { steps: 14 });
    await page.mouse.up();
    await expect(sceneCanvas(page)).toHaveAttribute('data-turn', /^(8[5-9]|9[0-5]) /);
    await expect.poll(width, { timeout: 30_000 }).toBeLessThan(facing / 2);
  });
});
