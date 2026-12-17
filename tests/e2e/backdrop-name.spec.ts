import { expect, test, type Page } from './opened';

// The Backdrop name: the Active Case's project title, behind the Active Case and in front of the
// Grid, on the first screen of Journey. The literals are the spec's, not read from the content.
const names = ['Fanship', 'Celonis', 'Dixper', 'La Liga Fantasy', 'Bankinter', 'Dreamfit'];
/** The design system's ultramarine. */
const ULTRAMARINE = 'rgb(9, 16, 236)';

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const backdropName = (page: Page) => journeyOf(page).locator('[data-backdrop-name]');
/** The Backdrop name's letters, each a box of its own, in reading order. */
const letters = (page: Page) => backdropName(page).locator('span > span');
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');

/** Scrolls the page to a point of Journey, in screens from its top: 0 is the first screen, 1 the second. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

test.describe('in the Cascade', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // The scene's code is fetched late, so allow it time.
    await expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });
    await scrollToJourney(page);
  });

  test('on the first screen the Backdrop name reads the Active Case\x27s project title', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    await expect(backdropName(page)).toBeInViewport({ ratio: 0.9 });
  });

  test('the longest title fits the screen', async ({ page }) => {
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[3]);
    await expect(backdropName(page)).toBeInViewport({ ratio: 0.99 });
  });

  test('changing the Active Case changes the Backdrop name', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[1]);
    await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[2]);
    await page.keyboard.press('ArrowLeft');
    await expect(backdropName(page)).toHaveText(names[1]);
  });

  test('it is in ultramarine and display type, with no shadow or blur', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    const style = await backdropName(page).evaluate((el) => {
      const { color, fontFamily, textShadow, filter } = getComputedStyle(el);
      return { color, fontFamily, textShadow, filter };
    });
    expect(style.color).toBe(ULTRAMARINE);
    expect(style.fontFamily).toContain('Audiowide');
    expect(style.textShadow).toBe('none');
    expect(style.filter).toBe('none');
  });

  test('every letter fades from part strength at its top to nothing at its foot', async ({ page }) => {
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[3]);
    await expect(letters(page)).toHaveText([...names[3].replaceAll(' ', '')]);
    const fades = await letters(page).evaluateAll((all) =>
      all.map((el) => {
        const { backgroundImage, backgroundClip, webkitTextFillColor } = getComputedStyle(el);
        return { backgroundImage, backgroundClip, webkitTextFillColor };
      }),
    );
    for (const fade of fades) {
      // Painted by its own gradient alone: ultramarine at less than full strength, down to nothing.
      expect(fade.backgroundClip).toBe('text');
      expect(fade.webkitTextFillColor).toBe('rgba(0, 0, 0, 0)');
      expect(fade.backgroundImage).toMatch(/^linear-gradient\(/);
      // Its first colour is ultramarine with some transparency, and its last is fully transparent.
      const strength = Number(fade.backgroundImage.match(/(?:\/ |, )(0?\.\d+)\)/)?.[1]);
      expect(strength, fade.backgroundImage).toBeGreaterThan(0);
      expect(strength).toBeLessThan(1);
      expect(fade.backgroundImage).toMatch(/rgba\(0, 0, 0, 0\)[^,]*\)$/);
    }
  });

  test('the first name is there whole, and a new Active Case\x27s wipes in letter by letter', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    const entrance = () =>
      letters(page).evaluateAll((all) =>
        all.map((el) => {
          const { animationName, animationDelay } = getComputedStyle(el);
          return { animationName, delay: parseFloat(animationDelay) };
        }),
      );
    for (const letter of await entrance()) expect(letter.animationName).toBe('none');
    await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[1]);
    const entering = await entrance();
    expect(entering).toHaveLength(names[1].length);
    entering.forEach((letter, i) => {
      expect(letter.animationName).toBe('sp-wipe-in');
      // Each starts after the one before it.
      if (i) expect(letter.delay).toBeGreaterThan(entering[i - 1].delay);
    });
  });

  test('on a wide screen it stands in the lower half of the screen, centred, clear of the Index', async ({ page, isMobile }) => {
    test.skip(isMobile, 'on a narrow screen the Index is a row across the top');
    const { width, height } = page.viewportSize()!;
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[3]);
    const name = (await backdropName(page).boundingBox())!;
    const index = (await journeyOf(page).getByRole('navigation', { name: 'Index' }).boundingBox())!;
    expect(name.y).toBeGreaterThan(height / 2);
    expect(name.y).toBeGreaterThanOrEqual(index.y + index.height);
    expect(Math.abs(name.x + name.width / 2 - width / 2)).toBeLessThanOrEqual(2);
  });

  test('a name of several words breaks only between its words', async ({ page }) => {
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight');
    await expect(backdropName(page)).toHaveText(names[3]);
    // Each word's letters stand on one line.
    const lines = await backdropName(page).locator('> span').evaluateAll((words) =>
      words.map((word) => new Set([...word.children].map((letter) => Math.round(letter.getBoundingClientRect().top))).size),
    );
    expect(lines).toEqual([1, 1, 1]);
  });

  test('it is hidden from assistive technology', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    await expect(backdropName(page)).toHaveAttribute('aria-hidden', 'true');
    // The project's name is told once by the Details card, as it was.
    await expect(journeyOf(page).getByRole('heading')).toHaveText(names);
  });

  test('on the second screen it is out of view, and scrolling back brings it back', async ({ page }) => {
    await expect(backdropName(page)).toBeInViewport({ ratio: 0.9 });
    await scrollToJourney(page, 1);
    await expect(sceneCanvas(page)).toHaveAttribute('data-case', 'held');
    await expect(backdropName(page)).not.toBeInViewport();
    await scrollToJourney(page, 0);
    await expect(backdropName(page)).toBeInViewport({ ratio: 0.9 });
  });

  test('during the Approach it goes up with the page', async ({ page }) => {
    const { height } = page.viewportSize()!;
    const before = (await backdropName(page).boundingBox())!;
    await scrollToJourney(page, 0.25);
    await expect
      .poll(async () => Math.abs(before.y - (await backdropName(page).boundingBox())!.y - height * 0.25))
      .toBeLessThanOrEqual(2);
  });

  test('the scene, and so the Active Case, is drawn over it', async ({ page }) => {
    await expect(backdropName(page)).toHaveText(names[0]);
    // Asks the browser which of the two is on top where the name is. Neither takes the pointer
    // as it stands, so for the question both are made to.
    const top = await backdropName(page).evaluate((name) => {
      const canvas = document.querySelector<HTMLElement>('#journey canvas[aria-hidden="true"]')!;
      name.style.pointerEvents = canvas.style.pointerEvents = 'auto';
      const { left, top, width, height } = name.getBoundingClientRect();
      const stack = document.elementsFromPoint(left + width / 2, top + height / 2);
      name.style.pointerEvents = canvas.style.pointerEvents = '';
      return stack.filter((el) => el === name || el === canvas).map((el) => el.tagName);
    });
    expect(top).toEqual(['CANVAS', 'P']);
  });
});

test('the flat list has no Backdrop name', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(journeyOf(page).getByRole('heading')).toHaveText(names);
  // Not shown, and with nothing to show.
  await expect(backdropName(page)).toHaveCSS('display', 'none');
  await expect(backdropName(page)).toHaveText('');
});
