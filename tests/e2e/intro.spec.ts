import { expect, test, type Page } from './opened';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('the Name heading is the page heading', async ({ page }) => {
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toHaveCount(1);
  await expect(heading).toHaveText(/^\s*Hi! I'm\s*Sergio\s*Rodríguez\s*Gundín\s*$/);
  // The Pixel smile at its end is decoration.
  await expect(heading.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  await expect(heading.locator('svg')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Intro' }).getByRole('heading', { level: 1 })).toBeVisible();
});

test('Intro reads "Software Engineer": the Role word and the Role sticker', async ({ page }) => {
  const intro = page.getByRole('region', { name: 'Intro' });
  await expect(intro.locator('[data-role-word]')).toHaveText('Software');
  await expect(intro.locator('[data-role-word]')).toBeVisible();
  await expect(intro.locator('[data-role-sticker]')).toHaveText('Engineer');
  await expect(intro.locator('[data-role-sticker]')).toBeVisible();

  // Assistive tech gets the role once, as plain text; the big words are decoration.
  await expect(intro.getByText('Software Engineer', { exact: true })).toBeAttached();
  await expect(intro.locator('[data-role-word]')).toHaveAttribute('aria-hidden', 'true');
  await expect(intro.locator('[data-role-sticker]')).toHaveAttribute('aria-hidden', 'true');
});

const connectLink = (page: Page) => page.getByRole('link', { name: 'Contact me on LinkedIn' });
/** Where the Connect ring's turning text is, as the page draws it. */
const turnOf = (page: Page) =>
  page.locator('[data-connect-ring-turn]').evaluate((el) => getComputedStyle(el).transform);

test('the Connect ring is one link to LinkedIn, in a new tab', async ({ page }) => {
  await expect(connectLink(page)).toBeVisible();
  await expect(connectLink(page)).toHaveAttribute('href', /linkedin\.com\/in\//);
  await expect(connectLink(page)).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', { name: 'Email' })).toHaveCount(0);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
});

test('the Connect ring says "feel free to contact me" twice, to the eye only', async ({ page }) => {
  const ring = page.locator('[data-connect-ring]');
  await expect(ring.locator('text')).toHaveText(['feel free to contact me', 'feel free to contact me']);
  await expect(ring.locator('svg')).toHaveAttribute('aria-hidden', 'true');
});

/** Scrolls until a section's top is at the top of the screen. */
const scrollToSection = (page: Page, id: string) =>
  page.evaluate(
    (id) => window.scrollTo({ top: document.getElementById(id)!.offsetTop, behavior: 'instant' }),
    id,
  );

test('on a wide screen the Connect ring stays on screen in every section', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the mobile project is a narrow screen');
  for (const id of ['intro', 'journey']) {
    await scrollToSection(page, id);
    await expect(connectLink(page)).toBeVisible();
    await expect(connectLink(page)).toBeInViewport();
  }
});

test('on a narrow screen the Connect ring steps aside in Journey and is back in Intro', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the desktop project is a wide screen');
  const ring = page.locator('[data-connect-ring]');
  await expect(connectLink(page)).toBeVisible();
  /** Where the ring is on the screen when it is there. */
  const place = (await ring.boundingBox())!;

  await scrollToSection(page, 'journey');
  // Out of reach from the moment it leaves: no link for the keyboard or for assistive technology,
  // and a tap on its band is not a tap on it.
  await expect(connectLink(page)).toHaveCount(0);
  await expect(ring.locator('a')).toHaveAttribute('inert', '');
  const ringUnderATap = await page.evaluate(
    ({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-connect-ring]') ?? null,
    { x: place.x + place.width / 2, y: place.y + 8 },
  );
  expect(ringUnderATap).toBeNull();
  await expect(ring).toBeHidden();

  // On Journey's second screen too, where the Details card has the foot of the screen.
  await page.evaluate(() => window.scrollBy(0, innerHeight));
  await expect(connectLink(page)).toHaveCount(0);
  await expect(ring).toBeHidden();

  // Back at the top of the page, in Intro. Not by Intro's own place: through the Passage it is
  // held at the top of the screen, so its place is wherever the page has scrolled to.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(connectLink(page)).toBeVisible();
  await expect(connectLink(page)).toBeInViewport();
});

test("the Connect ring's text turns", async ({ page }) => {
  const before = await turnOf(page);
  await page.waitForTimeout(500);
  expect(await turnOf(page)).not.toBe(before);
});

test("with reduced motion the Connect ring's text does not turn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const before = await turnOf(page);
  await page.waitForTimeout(500);
  expect(await turnOf(page)).toBe(before);
});

test('the Connect ring shows its focus from the keyboard', async ({ page }) => {
  await page.keyboard.press('Tab');
  for (let i = 0; i < 40 && !(await connectLink(page).evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(connectLink(page)).toBeFocused();
  expect(await connectLink(page).evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
});

const connectBubble = (page: Page) => page.locator('[data-connect-bubble]');
/** How far the centre of the Connect bubble is from the centre of the Connect ring, in px. */
async function bubbleOffCentre(page: Page) {
  const ring = (await page.locator('[data-connect-ring]').boundingBox())!;
  const bubble = (await connectBubble(page).boundingBox())!;
  return Math.hypot(
    bubble.x + bubble.width / 2 - (ring.x + ring.width / 2),
    bubble.y + bubble.height / 2 - (ring.y + ring.height / 2),
  );
}
/** Moves the pointer to a point of the Connect ring's box, as fractions of it. */
async function pointerInRing(page: Page, x = 0.5, y = 0.5) {
  const ring = (await page.locator('[data-connect-ring]').boundingBox())!;
  await page.mouse.move(ring.x + ring.width * x, ring.y + ring.height * y, { steps: 4 });
}
/** The Connect bubble is seen, whole, in the middle of the Connect ring. */
async function expectAligned(page: Page) {
  await expect(connectBubble(page)).toBeVisible();
  await expect(async () => {
    expect(await bubbleOffCentre(page)).toBeLessThan(1);
    expect(await connectBubble(page).evaluate((el) => Number(getComputedStyle(el).opacity))).toBeGreaterThan(0.99);
  }).toPass();
}

test.describe('with a pointer', () => {
  test.skip(({ isMobile }) => isMobile, 'the mobile project is a screen without a pointer');

  test('the Connect bubble is seen only with the pointer near, and sits in the ring with the pointer inside', async ({
    page,
  }) => {
    await page.mouse.move(100, 100);
    await expect(connectBubble(page)).toBeHidden();

    await pointerInRing(page);
    await expectAligned(page);
    // It fills the ring's hole, 88px across.
    expect((await connectBubble(page).boundingBox())!.width).toBeCloseTo(88, 0);
    // It stays there, still, as the pointer moves inside the ring.
    await pointerInRing(page, 0.5, 0.1);
    await page.waitForTimeout(300);
    expect(await bubbleOffCentre(page)).toBeLessThan(1);

    await page.mouse.move(100, 100, { steps: 4 });
    await expect(connectBubble(page)).toBeHidden();
  });

  test('near the ring the Connect bubble is under the pointer, smaller and fainter, and takes no click', async ({ page }) => {
    const ring = (await page.locator('[data-connect-ring]').boundingBox())!;
    const centre = { x: ring.x + ring.width / 2, y: ring.y + ring.height / 2 };
    // More than 180px from the ring's outer edge: not seen.
    await page.mouse.move(centre.x - 68 - 200, centre.y, { steps: 4 });
    await page.waitForTimeout(300);
    await expect(connectBubble(page)).toBeHidden();

    // 90px from the outer edge, half-way in: under the pointer, at 0.7 of its 88px and half clear.
    const pointer = { x: centre.x - 68 - 90, y: centre.y };
    await page.mouse.move(pointer.x, pointer.y, { steps: 4 });
    await expect(connectBubble(page)).toBeVisible();
    await expect(async () => {
      const bubble = (await connectBubble(page).boundingBox())!;
      expect(Math.abs(bubble.x + bubble.width / 2 - pointer.x)).toBeLessThan(1);
      expect(Math.abs(bubble.y + bubble.height / 2 - pointer.y)).toBeLessThan(1);
      expect(bubble.width).toBeCloseTo(88 * 0.7, 0);
      expect(await connectBubble(page).evaluate((el) => Number(getComputedStyle(el).opacity))).toBeCloseTo(0.5, 1);
    }).toPass();
    // A click under it reaches what is under it.
    const hit = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest('[data-connect-ring]') ?? null,
      pointer,
    );
    expect(hit).toBeNull();

    // Nearer the ring it is larger.
    await page.mouse.move(centre.x - 68 - 20, centre.y, { steps: 4 });
    await expect(async () => {
      expect((await connectBubble(page).boundingBox())!.width).toBeGreaterThan(88 * 0.9);
    }).toPass();
  });

  test('a click with the Connect bubble aligned is a click on the link', async ({ page }) => {
    await pointerInRing(page);
    await expectAligned(page);
    const onLink = await connectLink(page).evaluate((link) => {
      const box = link.getBoundingClientRect();
      return link.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
    });
    expect(onLink).toBe(true);
  });

  test('with keyboard focus on the link the Connect bubble is aligned', async ({ page }) => {
    await expect(connectBubble(page)).toBeHidden();
    // Out and back in with Tab, so the focus is the keyboard's.
    await connectLink(page).focus();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Tab');
    await expect(connectLink(page)).toBeFocused();
    await expectAligned(page);
  });

  test('with reduced motion the Connect bubble does not trail: it is aligned in the ring and not drawn out of it', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const ring = (await page.locator('[data-connect-ring]').boundingBox())!;
    // Well within reach, and still not drawn.
    await page.mouse.move(ring.x - 20, ring.y + ring.height / 2, { steps: 4 });
    await page.waitForTimeout(300);
    await expect(connectBubble(page)).toBeHidden();

    await pointerInRing(page);
    await expectAligned(page);

    await page.mouse.move(ring.x - 20, ring.y + ring.height / 2);
    await expect(connectBubble(page)).toBeHidden();
  });
});

test('on a screen without a pointer the Connect bubble is always aligned', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the desktop project has a pointer');
  await expectAligned(page);
});

test('"Let\'s go!" is on the Connect bubble, to the eye only', async ({ page }) => {
  await expect(connectBubble(page)).toHaveText("Let's go!");
  await expect(connectBubble(page)).toHaveAttribute('aria-hidden', 'true');
});

test('without JavaScript there is no Connect bubble, and the ring is still the link', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(connectBubble(page)).toBeHidden();
  await expect(connectLink(page)).toHaveAttribute('href', /linkedin\.com\/in\//);
  await context.close();
});
