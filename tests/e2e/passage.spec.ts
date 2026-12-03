import { expect, test, type Locator, type Page } from '@playwright/test';

// The Passage from Intro to Journey: the screen of scroll that ends with Journey's top at the top
// of the screen. No test here fixes a scale or an opacity: those are tuned by eye.

const introOf = (page: Page) => page.getByRole('region', { name: 'Intro' });
const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const nameHeading = (page: Page) => page.getByRole('heading', { level: 1 });
/** The 3D scene's canvas: the Cascade has upgraded once it is there. */
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');

/** Scrolls to a point of the Passage, 0 its start and 1 its end, and lets a frame pass. */
async function scrollToPassage(page: Page, at: number) {
  await page.evaluate((at) => {
    const end = document.querySelector<HTMLElement>('#journey')!.offsetTop;
    window.scrollTo({ top: end - (1 - at) * innerHeight, behavior: 'instant' });
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, at);
}

/**
 * How present an element is on screen: its opacity, as the page composes it through its ancestors,
 * or 0 when it is hidden or lies outside the screen.
 */
function presence(locator: Locator) {
  return locator.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const onScreen = box.right > 0 && box.bottom > 0 && box.left < innerWidth && box.top < innerHeight;
    if (!onScreen || box.width === 0 || box.height === 0) return 0;
    if (getComputedStyle(el).visibility !== 'visible') return 0;
    let opacity = 1;
    for (let e: Element | null = el; e; e = e.parentElement) opacity *= Number(getComputedStyle(e).opacity);
    return opacity;
  });
}

/** Whatever the pointer would hit at the centre of an element. */
const hitAtCentreOf = (locator: Locator) =>
  locator.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return hit !== null && el.contains(hit);
  });

test.describe('with no reduced-motion preference', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  });

  test('at the start only Intro is on screen', async ({ page }) => {
    await scrollToPassage(page, 0);
    expect(await presence(nameHeading(page))).toBe(1);
    expect(await presence(sceneCanvas(page))).toBe(0);
  });

  test('half-way through, both sections are on screen, Journey at the back and faint', async ({ page }) => {
    await scrollToPassage(page, 0.5);
    // The Intro layer furthest back is still there half-way; the nearer ones may have left already.
    expect(await presence(introOf(page).locator('[data-role-word]'))).toBeGreaterThan(0);
    const journey = await presence(sceneCanvas(page));
    expect(journey).toBeGreaterThan(0);
    expect(journey).toBeLessThan(1);
    // At the back: smaller than the screen it will fill.
    const box = (await sceneCanvas(page).boundingBox())!;
    expect(box.width).toBeLessThan(page.viewportSize()!.width);
  });

  test('Intro goes nearest layer first: the Name heading has less presence than the Role word', async ({ page }) => {
    await scrollToPassage(page, 0.4);
    const near = await presence(nameHeading(page));
    const mid = await presence(introOf(page).locator('[data-portrait]'));
    const far = await presence(introOf(page).locator('[data-role-word]'));
    expect(near).toBeLessThan(mid);
    expect(mid).toBeLessThan(far);
  });

  test('at the end Intro is gone and cannot be clicked, and Journey fills the screen', async ({ page }) => {
    await scrollToPassage(page, 1);
    for (const layer of [nameHeading(page), introOf(page).locator('[data-portrait]'), introOf(page).locator('[data-role-word]')]) {
      expect(await presence(layer)).toBe(0);
    }
    expect(await hitAtCentreOf(introOf(page).locator('[data-portrait]'))).toBe(false);
    expect(await hitAtCentreOf(nameHeading(page))).toBe(false);
    expect(await presence(sceneCanvas(page))).toBe(1);
    await expect(sceneCanvas(page)).toBeInViewport({ ratio: 0.99 });
  });

  test('during the Passage, Journey answers neither the pointer nor the keyboard', async ({ page }) => {
    await scrollToPassage(page, 0.9);
    const scene = sceneCanvas(page);
    const before = await page.evaluate(() => scrollY);

    // A click where the Active Case is drawn, at the centre of the screen, does not pick it up.
    const { width, height } = page.viewportSize()!;
    await page.mouse.click(width * 0.48, height * 0.4);
    // The Details card's button does nothing either.
    await journeyOf(page).locator('[data-action]').evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    // And the arrow keys do not move the Cascade.
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(700);

    await expect(scene).toHaveAttribute('data-case', 'cascade');
    expect(await page.evaluate(() => scrollY)).toBe(before);
    await expect(journeyOf(page).locator('article[aria-current="true"]').getByRole('heading')).toHaveText('Fanship');
  });

  test('the first time Journey arrives, the Details card wipes in in order; on a return it is already in place', async ({ page, isMobile }) => {
    // Which of the Details card's parts start a wipe, in the order they start. Heard from the page
    // itself, so a slow frame cannot make a short wipe slip by unseen.
    await page.evaluate(() => {
      const log: string[] = [];
      (window as unknown as { wipes: string[] }).wipes = log;
      const parts = {
        counter: '.journey__counter',
        title: 'article[aria-current] h2',
        meta: 'article[aria-current] dl',
        description: 'article[aria-current] p',
        tags: 'article[aria-current] [aria-label="Stack"]',
        button: '[data-action]',
      };
      document.addEventListener('animationstart', (event) => {
        if (event.animationName !== 'sp-wipe-in' || !(event.target instanceof Element)) return;
        for (const [name, selector] of Object.entries(parts)) {
          if (document.querySelector(`#journey [data-card] ${selector}`) === event.target) log.push(name);
        }
      });
    });
    const wipes = () => page.evaluate(() => (window as unknown as { wipes: string[] }).wipes.splice(0));
    // On a narrow screen the stack is kept for assistive technology only, and does not wipe.
    const order = ['counter', 'title', 'meta', 'description', ...(isMobile ? [] : ['tags']), 'button'];

    await scrollToPassage(page, 0.5);
    await page.waitForTimeout(1_000);
    expect(await wipes()).toEqual([]);

    // Staggered, on its own clock: each part starts after the one before it, with the page still.
    await scrollToPassage(page, 1);
    const seen: string[] = [];
    await expect
      .poll(
        async () => {
          seen.push(...(await wipes()));
          return seen;
        },
        { timeout: 20_000 },
      )
      .toEqual(order);

    await scrollToPassage(page, 0.5);
    await scrollToPassage(page, 1);
    await page.waitForTimeout(1_500);
    expect(await wipes()).toEqual([]);
  });

  test('the Connect bubble works half-way through the Passage', async ({ page }) => {
    await scrollToPassage(page, 0.5);
    const toggle = page.getByRole('button', { name: "Let's connect" });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('link', { name: 'LinkedIn' })).toBeVisible();
  });

  test('scrolling back up plays the Passage in reverse', async ({ page }) => {
    await scrollToPassage(page, 1);
    await scrollToPassage(page, 0.5);
    expect(await presence(introOf(page).locator('[data-role-word]'))).toBeGreaterThan(0);
    expect(await presence(sceneCanvas(page))).toBeGreaterThan(0);
    await scrollToPassage(page, 0);
    expect(await presence(nameHeading(page))).toBe(1);
    expect(await presence(sceneCanvas(page))).toBe(0);
    expect(await hitAtCentreOf(nameHeading(page))).toBe(true);
  });
});

test('a link to #journey lands on Journey fully arrived, with the first Case active', async ({ page }) => {
  await page.goto('/#journey');
  await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
  await expect(journeyOf(page).locator('article[aria-current="true"]').getByRole('heading')).toHaveText('Fanship');
  await expect(async () => {
    expect(Math.abs((await journeyOf(page).boundingBox())!.y)).toBeLessThanOrEqual(1);
    expect(await presence(sceneCanvas(page))).toBe(1);
    expect(await presence(nameHeading(page))).toBe(0);
  }).toPass();
});

test('with reduced motion there is no Passage: Intro scrolls away and Journey comes up under it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const viewport = page.viewportSize()!;

  await scrollToPassage(page, 0.5);
  const intro = (await introOf(page).boundingBox())!;
  expect(Math.abs(intro.y + viewport.height / 2)).toBeLessThanOrEqual(1);
  expect(await presence(introOf(page).locator('[data-portrait]'))).toBe(1);
  const journey = (await journeyOf(page).boundingBox())!;
  expect(Math.abs(journey.y - viewport.height / 2)).toBeLessThanOrEqual(1);

  await scrollToPassage(page, 1);
  await expect(introOf(page)).not.toBeInViewport();
});
