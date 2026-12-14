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
  await expect(detailsCard(page).locator('article[aria-current="true"]').getByRole('heading')).toHaveText(projects[i].name);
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
  test.skip(({ isMobile }) => isMobile, 'a narrow screen has no Index yet');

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

test('a narrow screen has no Index yet', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a wide screen has the Index');
  await page.goto('/');
  await upgraded(page);
  await scrollToJourney(page);
  await expect(indexOf(page)).toHaveCount(0);
});

test('the flat list has no Index', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(journeyOf(page).getByRole('heading')).toHaveText(projects.map(({ name }) => name));
  await expect(indexOf(page)).toHaveCount(0);
});
