import { expect, test, type Locator, type Page } from './opened';

// The Index: the six projects by title, one entry per Case, most recent first. The literals are
// the spec's, not read from the content.
const projects = [
  { name: 'Fanship', period: '2025 - Present', roleLine: 'Lead Software Engineer at Dixper, on its e-sports fan platform.' },
  { name: 'Celonis', period: 'Jun 2024 - Apr 2025', roleLine: 'Software Engineer on the process mining platform.' },
  { name: 'Dixper', period: '2020 - 2024', roleLine: 'Software Engineer and Squad Lead on live streaming interactions.' },
  { name: 'La Liga Fantasy', period: '2018 - 2020', roleLine: 'Frontend Developer at Secture, on the fantasy football app.' },
  { name: 'Bankinter', period: '2016 - 2018', roleLine: "Frontend Developer at Sopra Steria, on the bank's web products." },
  { name: 'Dreamfit', period: '2015 - 2016', roleLine: 'Frontend Developer at Webtools, on a survey and insights tool.' },
];

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const indexOf = (page: Page) => journeyOf(page).getByRole('navigation', { name: 'Index' });
const entries = (page: Page) => indexOf(page).getByRole('button');
const entry = (page: Page, i: number) => entries(page).nth(i);
/** The entry the Index marks as the Active Case's. */
const currentEntry = (page: Page) => indexOf(page).locator('button[aria-current="true"]');
const detailsCard = (page: Page) => journeyOf(page).locator('[data-card]');
const sceneCanvas = (page: Page) => journeyOf(page).locator('canvas[aria-hidden="true"]');
const backdropName = (page: Page) => journeyOf(page).locator('[data-backdrop-name]');
/** The period and Role line shown under the Backdrop name on a narrow screen: the Active Case's, and no other. */
const caption = (page: Page) => journeyOf(page).locator('[data-caption] > [data-active]');

/** Waits for Journey to upgrade to the Cascade. The scene's code is fetched late, so allow it time. */
const upgraded = (page: Page) => expect(sceneCanvas(page)).toBeAttached({ timeout: 20_000 });

/** Scrolls the page to a point of Journey, in screens from its top: 0 puts its top at the top of the screen. */
async function scrollToJourney(page: Page, screens = 0) {
  await page.evaluate((screens) => {
    const top = document.querySelector('#journey')!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + screens * window.innerHeight);
  }, screens);
}

/** The Index marks one entry, this one, and the Details card and the counter are that project's. */
async function expectActive(page: Page, i: number) {
  await expect(currentEntry(page)).toHaveCount(1);
  await expect(entry(page, i)).toHaveAttribute('aria-current', 'true');
  // Only the Index says which is current: the Details card and the caption are not lists to choose from.
  await expect(journeyOf(page).locator('[aria-current]')).toHaveCount(1);
  await expect(detailsCard(page).locator('article[data-active]').getByRole('heading')).toHaveText(projects[i].name);
  await expect(indexOf(page).getByText(`journey · 0${i + 1} / 06`)).toBeVisible();
}

const periodOf = (page: Page, i: number) => entry(page, i).getByText(projects[i].period, { exact: true });
const roleLineOf = (page: Page, i: number) => entry(page, i).getByText(projects[i].roleLine, { exact: true });
async function expectUnfolded(page: Page, i: number) {
  await expect(periodOf(page, i)).toBeVisible();
  await expect(roleLineOf(page, i)).toBeVisible();
}
async function expectFolded(page: Page, i: number) {
  await expect(periodOf(page, i)).toBeHidden();
  await expect(roleLineOf(page, i)).toBeHidden();
}

/** Whether an entry's title is filled: an entry in outline has no fill, only its stroke. */
const filled = (item: Locator) =>
  item.evaluate((el) => getComputedStyle(el.querySelector('[data-title]')!).webkitTextFillColor !== 'rgba(0, 0, 0, 0)');

test.describe('on a wide screen', () => {
  test.skip(({ isMobile }) => isMobile, 'on a narrow screen the Index is a row');

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await upgraded(page);
    await scrollToJourney(page);
    await expectActive(page, 0);
  });

  test('the Index lists the six project titles, most recent first, at the left of Journey', async ({ page }) => {
    await expect(indexOf(page).locator('[data-title]')).toHaveText(projects.map(({ name }) => name));
    for (const i of projects.keys()) await expect(entry(page, i)).toBeInViewport({ ratio: 1 });
    const { width } = page.viewportSize()!;
    const box = (await indexOf(page).boundingBox())!;
    expect(box.x + box.width).toBeLessThan(width / 2);
  });

  test('the Active Case\x27s entry is the only one filled, and the only one that shows its period and Role line', async ({ page }) => {
    for (const i of projects.keys()) {
      expect(await filled(entry(page, i))).toBe(i === 0);
      if (i === 0) await expectUnfolded(page, i);
      else await expectFolded(page, i);
    }
  });

  test('a click on an entry makes its Case the Active Case and moves the mark, without scrolling the page', async ({ page }) => {
    await entry(page, 3).click();
    await expectActive(page, 3);
    await expectUnfolded(page, 3);
    // The pointer is still over the new entry; the one that was active is folded and in outline again.
    await expectFolded(page, 0);
    expect(await filled(entry(page, 0))).toBe(false);
    expect(await filled(entry(page, 3))).toBe(true);
    const top = await page.evaluate(() => document.querySelector('#journey')!.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
  });

  test('the arrow keys and a drag on the Cascade move the mark too', async ({ page }) => {
    await page.keyboard.press('ArrowRight');
    await expectActive(page, 1);
    await page.keyboard.press('ArrowRight');
    await expectActive(page, 2);

    // Clear paper above the Cascade, away from the Index and the Details card.
    const { width, height } = page.viewportSize()!;
    await page.mouse.move(width * 0.5, height * 0.05);
    await page.mouse.down();
    await page.mouse.move(width * 0.5 + 120, height * 0.05 + 10, { steps: 5 });
    await page.mouse.up();
    await expectActive(page, 1);
    await expectUnfolded(page, 1);
    await expectFolded(page, 2);
  });

  test('hovering another entry shows its period and Role line and leaves the Active Case as it was', async ({ page }) => {
    await entry(page, 4).hover();
    await expectUnfolded(page, 4);
    await expectUnfolded(page, 0);
    await expectActive(page, 0);
    expect(await filled(entry(page, 4))).toBe(false);

    await page.mouse.move(page.viewportSize()!.width * 0.5, 10);
    await expectFolded(page, 4);
    await expectActive(page, 0);
  });

  test('focusing another entry with the keyboard shows its period and Role line, until the focus moves on', async ({ page }) => {
    await entry(page, 0).focus();
    await page.keyboard.press('Tab');
    await expect(entry(page, 1)).toBeFocused();
    await expectUnfolded(page, 1);
    await expectActive(page, 0);

    await page.keyboard.press('Tab');
    await expectUnfolded(page, 2);
    await expectFolded(page, 1);
  });

  test('each entry can be focused and pressed with the keyboard', async ({ page }) => {
    await entry(page, 0).focus();
    await page.keyboard.press('Tab');
    await expect(entry(page, 1)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(entry(page, 2)).toBeFocused();
    await page.keyboard.press('Enter');
    await expectActive(page, 2);
  });

  test('the counter is at the head of the Index and no longer in the Details card', async ({ page }) => {
    const counter = indexOf(page).getByText('journey · 01 / 06');
    await expect(counter).toBeVisible();
    const first = (await entry(page, 0).boundingBox())!;
    const box = (await counter.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(first.y);
    await expect(detailsCard(page).getByText('/ 06')).toHaveCount(0);
  });

  test('the Index does not answer before the Passage into Journey has ended', async ({ page }) => {
    // Nine tenths of the way through the Passage.
    await scrollToJourney(page, -0.1);
    await page.waitForTimeout(200);
    // The pointer does not reach it.
    const box = (await entry(page, 2).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    // Nor does the keyboard.
    await entry(page, 3).evaluate((el: HTMLElement) => el.focus({ preventScroll: true }));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await expect(entry(page, 0)).toHaveAttribute('aria-current', 'true');
    await expect(currentEntry(page)).toHaveCount(1);
  });
});

test.describe('on a narrow screen', () => {
  test.skip(({ isMobile }) => !isMobile, 'a wide screen has the Index as a column');

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await upgraded(page);
    await scrollToJourney(page);
    await expectActive(page, 0);
  });

  test('the Index is a single row at the top with the six titles', async ({ page }) => {
    await expect(indexOf(page).locator('[data-title]')).toHaveText(projects.map(({ name }) => name));
    const { height } = page.viewportSize()!;
    const first = (await entry(page, 0).boundingBox())!;
    expect(first.y + first.height).toBeLessThan(height * 0.2);
    let right = -Infinity;
    for (const i of projects.keys()) {
      const box = await entry(page, i).evaluate((el) => {
        const { left, right, top } = el.getBoundingClientRect();
        return { left, right, top };
      });
      // Side by side: on the first one's line, each after the one before.
      expect(Math.abs(box.top - first.y)).toBeLessThanOrEqual(1);
      expect(box.left).toBeGreaterThanOrEqual(right);
      right = box.right;
    }
  });

  test('the Active Case\x27s entry is the only one filled, and no entry unfolds', async ({ page }) => {
    for (const i of projects.keys()) {
      expect(await filled(entry(page, i))).toBe(i === 0);
      await expectFolded(page, i);
    }
  });

  test('the row moves by itself to keep the Active Case\x27s entry inside the screen, also the last project\x27s', async ({ page }) => {
    await expect(entry(page, 0)).toBeInViewport({ ratio: 1 });
    await expect(entry(page, projects.length - 1)).not.toBeInViewport({ ratio: 1 });
    for (let i = 1; i < projects.length; i++) {
      await page.keyboard.press('ArrowRight');
      await expectActive(page, i);
      await expect(entry(page, i)).toBeInViewport({ ratio: 1 });
    }
    // And back to the first.
    for (let i = projects.length - 2; i >= 0; i--) await page.keyboard.press('ArrowLeft');
    await expectActive(page, 0);
    await expect(entry(page, 0)).toBeInViewport({ ratio: 1 });
  });

  test('a tap on an entry makes its Case the Active Case, without scrolling the page', async ({ page }) => {
    await entry(page, 1).tap();
    await expectActive(page, 1);
    expect(await filled(entry(page, 1))).toBe(true);
    expect(await filled(entry(page, 0))).toBe(false);
    // One further along the row, which the row has brought nearer.
    await entry(page, 3).tap();
    await expectActive(page, 3);
    const top = await page.evaluate(() => document.querySelector('#journey')!.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
  });

  test('the Active Case\x27s period and Role line are shown centred under the Backdrop name, and change with the Active Case', async ({ page }) => {
    const { width } = page.viewportSize()!;
    for (const i of [0, 3]) {
      if (i) await entry(page, i).tap();
      await expectActive(page, i);
      await expect(caption(page)).toHaveCount(1);
      await expect(caption(page).getByText(projects[i].period, { exact: true })).toBeVisible();
      await expect(caption(page).getByText(projects[i].roleLine, { exact: true })).toBeVisible();
      await expect(backdropName(page)).toHaveText(projects[i].name);
      const name = (await backdropName(page).boundingBox())!;
      const box = (await caption(page).boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(name.y + name.height - 1);
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(1);
      await expect(caption(page)).toBeInViewport({ ratio: 1 });
    }
  });
});

test('crossing the mobile width with the page open switches between the row and the column', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the wide window is the one made narrow and wide again');
  await page.goto('/');
  await upgraded(page);
  await scrollToJourney(page);
  await expectActive(page, 0);
  await page.keyboard.press('ArrowRight');
  await expectActive(page, 1);
  const place = async (i: number) => {
    const { x, y } = (await entry(page, i).boundingBox())!;
    return { x: Math.round(x), y: Math.round(y) };
  };
  const expectColumn = async () => {
    await expect.poll(async () => (await place(0)).x === (await place(2)).x && (await place(0)).y < (await place(2)).y).toBe(true);
    await expectUnfolded(page, 1);
  };
  const expectRow = async () => {
    await expect.poll(async () => (await place(0)).y === (await place(2)).y && (await place(0)).x < (await place(2)).x).toBe(true);
    await expectFolded(page, 1);
    await expect(caption(page).getByText(projects[1].roleLine)).toBeVisible();
  };
  await expectColumn();
  await page.setViewportSize({ width: 600, height: 800 });
  await expectRow();
  await expectActive(page, 1);
  await page.setViewportSize({ width: 1280, height: 800 });
  await expectColumn();
  await expectActive(page, 1);
});

test('the flat list has no Index', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(journeyOf(page).getByRole('heading')).toHaveText(projects.map(({ name }) => name));
  await expect(indexOf(page)).toHaveCount(0);
});
