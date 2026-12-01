import { expect, test, type Page } from '@playwright/test';

// The tests run against the dev server, where the settings panel exists but only appears
// when the address asks for it. A production build does not carry it at all.
const ASKED_FOR = '/?settings';

// The groups and their settings, as the spec's scene settings list them.
const groups = {
  camera: ['posX', 'posY', 'dolly', 'fov'],
  case: ['yaw', 'roll', 'size'],
  cascade: ['right', 'rise', 'depth'],
  parallax: ['pushX', 'pushY', 'float'],
};

const journeyOf = (page: Page) => page.getByRole('region', { name: 'Journey' });
const panelOf = (page: Page) => page.getByRole('complementary', { name: 'Cascade settings' });
const toggleOf = (page: Page) => panelOf(page).getByRole('button', { name: 'settings' });
const upgraded = (page: Page) =>
  expect(journeyOf(page).locator('canvas[aria-hidden="true"]')).toBeAttached({ timeout: 20_000 });

/** Opens the page with the panel asked for, and the panel itself where it starts collapsed. */
async function openPanel(page: Page) {
  await page.goto(ASKED_FOR);
  await upgraded(page);
  await expect(toggleOf(page)).toBeVisible({ timeout: 20_000 });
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
  await expect(panelOf(page).getByRole('slider')).toHaveCount(13);
});

test('the panel starts open on a wide screen and collapsed on a narrow one, and can be collapsed', async ({
  page,
  isMobile,
}) => {
  await page.goto(ASKED_FOR);
  await upgraded(page);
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
  const lines = [`  ${viewport}: {`];
  for (const [group, settings] of Object.entries(groups)) {
    const pairs = [];
    for (const setting of settings) pairs.push(`${setting}: ${await shown(page, setting).textContent()}`);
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
  const behind = isMobile ? { x: 0.02, y: 0.35, index: 2 } : { x: 0.173, y: 0.5, index: 1 };
  const { width, height } = page.viewportSize()!;
  const heading = journeyOf(page).locator('article[aria-current="true"]').getByRole('heading');
  await openPanel(page);
  // The stage pinned at the top of the screen, so the point is where the Cascade's test read it.
  await page.evaluate(() => document.querySelector('#journey')!.scrollIntoView());
  await expect(heading).toHaveText('Fanship');

  // With the Cascade running off to the right, no Case is left under that point: a click there moves nothing.
  await slider(page, 'right').fill('2');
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
