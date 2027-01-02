import { expect, test } from '@playwright/test';

const legacyTimestamp = 1653955200000;
const legacySession = {
  timestamp: legacyTimestamp,
  exp: '38kkk',
  adena: '1кк',
  time: '1h',
  character: 'Legacy char',
  comment: 'Existing save',
};

test('calculates session income, adds time and forecasts the local arrival date', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  await page.goto('/');
  await page.getByTestId('exp').fill('38kkk');
  await page.getByTestId('adena').fill('16кк');
  const add20 = page.getByRole('button', { name: 'Прибавить 20 минут' });
  await add20.click();
  await add20.click();
  await add20.click();
  await expect(page.getByTestId('time')).toHaveValue('1h');
  await expect(page.getByTestId('section-exp-hourly')).toHaveText('38kkk');
  await expect(page.getByTestId('section-adena-daily')).toHaveText('384kk');
  await page.getByTestId('level-from-input').fill('0');
  await page.getByTestId('level-to-input').fill('80');
  await expect(page.getByTestId('exp-speed-result')).toHaveText('1h');
  await expect(page.getByTestId('exp-target-date')).toHaveAttribute('datetime', '2027-01-02T13:00:00.000Z');
  await expect(page.getByTestId('exp-target-date')).toContainText('14:00');
  await page.getByRole('button', { name: 'Прибавить 10 минут' }).click();
  await expect(page.getByTestId('time')).toHaveValue('1h 10m');
  await page.getByRole('button', { name: 'Прибавить 60 минут' }).click();
  await expect(page.getByTestId('time')).toHaveValue('2h 10m');
});

test('accepts fast fractional level entry and steps to adjacent whole levels', async ({ page }) => {
  await page.goto('/');
  const from = page.getByTestId('level-from-input');
  await from.pressSequentially('91.2493');
  await expect(from).toHaveValue('91.2493');
  await page.getByTestId('level-from-input-increment').click();
  await expect(from).toHaveValue('92');
  await from.fill('91.2493');
  await page.getByTestId('level-from-input-decrement').click();
  await expect(from).toHaveValue('91');
  await page.getByTestId('level-from-input-decrement').click();
  await expect(from).toHaveValue('90');
  await page.getByTestId('exp').pressSequentially('38kkk');
  await expect(page.getByTestId('exp')).toHaveValue('38kkk');
  await page.getByTestId('time').fill('60');
  await expect(page.getByTestId('section-exp-hourly')).toHaveText('38kkk');
});

test('reopens and edits a session saved by the old site', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((record) => localStorage.setItem('pinnedResults', JSON.stringify([record])), legacySession);
  await page.reload();
  await expect(page.locator('input')).toHaveCount(5);
  await expect(page.locator('input:not([autocomplete="off"])')).toHaveCount(0);
  await expect(page.getByTestId(`character-${legacyTimestamp}`)).toHaveText(legacySession.character);
  await expect(page.getByTestId(`comment-${legacyTimestamp}`)).toHaveText(legacySession.comment);
  await page.getByTestId('level-from-input').fill('0');
  await page.getByTestId('level-to-input').fill('80');
  await page.getByTestId('farm-toggle').click();
  await expect(page.getByTestId('exp')).toBeHidden();
  await page.getByTestId(`results-link-${legacyTimestamp}`).click();
  await expect(page.getByTestId('exp')).toBeVisible();
  await expect(page.getByTestId('exp')).toHaveValue(legacySession.exp);
  await expect(page.getByTestId('adena')).toHaveValue(legacySession.adena);
  await expect(page.getByTestId('exp-speed-result')).toHaveText('1h');
  await page.getByTestId(`edit-comment-button-${legacyTimestamp}`).click();
  await expect(page.getByTestId(`edit-comment-input-${legacyTimestamp}`)).toHaveAttribute('autocomplete', 'off');
  await page.getByTestId(`edit-comment-input-${legacyTimestamp}`).press('Escape');
  await page.getByTestId(`edit-character-button-${legacyTimestamp}`).click();
  await expect(page.getByTestId(`edit-character-input-${legacyTimestamp}`)).toHaveAttribute('autocomplete', 'off');
  await page.getByTestId(`edit-character-input-${legacyTimestamp}`).fill('Discard this draft');
  await page.getByTestId(`edit-character-input-${legacyTimestamp}`).press('Escape');
  await expect(page.getByTestId(`character-${legacyTimestamp}`)).toHaveText(legacySession.character);
  await page.getByTestId(`edit-character-button-${legacyTimestamp}`).click();
  await expect(page.getByTestId(`edit-character-input-${legacyTimestamp}`)).toHaveValue(legacySession.character);
  await page.getByTestId(`edit-character-input-${legacyTimestamp}`).fill('Updated char');
  await page.getByTestId(`edit-character-input-${legacyTimestamp}`).press('Enter');
  await page.reload();
  await expect(page.getByTestId(`character-${legacyTimestamp}`)).toHaveText('Updated char');
  const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('pinnedResults') ?? '[]'));
  expect(persisted).toEqual([{ ...legacySession, character: 'Updated char' }]);
  await page.getByTestId('pin-button').click();
  await expect(page.getByTestId('pin-button')).toHaveText('Сохранено');
  await expect(page.getByTestId('pinned-results-table').locator('tbody tr')).toHaveCount(2);
});

test('old routes open the compact page and mobile has no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/exp');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: 'Фарм и прокачка' })).toBeVisible();
  await expect(page.getByTestId('exping')).toBeVisible();
  expect(await page.locator('#leveling').evaluate((element) => element.offsetTop)).toBeLessThan(
    await page.locator('#farm').evaluate((element) => element.offsetTop),
  );
  await page.goto('/monthly');
  await expect(page).toHaveURL(/\/$/);
  await page.getByTestId('exp').fill('680kkk');
  await page.getByTestId('adena').fill('16kk');
  await page.getByTestId('time').fill('1h20m');
  await page.getByTestId('level-from-input').fill('92.11');
  await page.getByTestId('level-to-input').fill('93');
  await expect(page.getByTestId('exp-target-date')).toBeVisible();
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    viewport: document.documentElement.clientWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.viewport);
});

test('remembers collapsed sections and allows leveling without farm data', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('level-from-input').fill('0');
  await page.getByTestId('level-to-input').fill('80');
  await page.getByTestId('farm-toggle').click();
  await expect(page.getByTestId('exp')).toBeHidden();
  const columns = await page.locator('#farm, #leveling').evaluateAll((sections) =>
    sections
      .map((section) => ({
        top: section.getBoundingClientRect().top,
        width: section.getBoundingClientRect().width,
        x: section.getBoundingClientRect().x,
      }))
      .sort((a, b) => a.x - b.x),
  );
  expect(columns[0].top).toBeCloseTo(columns[1].top, 1);
  expect(columns[0].width).toBeLessThan(columns[1].width);
  await expect(page.getByTestId('exp-level-result')).toBeVisible();
  await expect(page.getByTestId('exp-speed-result')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('farm-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByTestId('exp-level-result')).toBeVisible();

  await page.getByTestId('show-farm-pace').click();
  await expect(page.getByTestId('exp')).toBeVisible();
  await page.getByTestId('exp').fill('38kkk');
  await page.getByTestId('time').fill('1h');
  await expect(page.getByTestId('exp-speed-result')).toHaveText('1h');
  await page.getByTestId('farm-toggle').click();
  await expect(page.getByTestId('exp-speed-result')).toHaveText('1h');
  await page.getByTestId('leveling-toggle').click();
  await page.reload();
  await expect(page.getByTestId('farm-toggle')).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByTestId('leveling-toggle')).toHaveAttribute('aria-expanded', 'false');
  await page.getByTestId('leveling-toggle').click();
  await expect(page.getByTestId('exp-speed-result')).toHaveText('1h');
  await page.getByTestId('show-farm-pace').click();
  await expect(page.getByTestId('exp')).toHaveValue('38kkk');
  await page.getByTestId('leveling-toggle').click();
  const rightCollapsed = await page.locator('#farm, #leveling').evaluateAll((sections) =>
    sections
      .map((section) => ({
        top: section.getBoundingClientRect().top,
        width: section.getBoundingClientRect().width,
        x: section.getBoundingClientRect().x,
      }))
      .sort((a, b) => a.x - b.x),
  );
  expect(rightCollapsed[0].top).toBeCloseTo(rightCollapsed[1].top, 1);
  expect(rightCollapsed[0].width).toBeGreaterThan(rightCollapsed[1].width);
  await page.getByTestId('leveling-toggle').click();
  await page.getByTestId('clear-button').click();
  await expect(page.getByTestId('exp')).toHaveValue('');
  await expect(page.getByTestId('level-to-input')).toHaveValue('80');
  await expect(page.getByTestId('exp-level-result')).toBeVisible();
  await expect(page.getByTestId('exp-speed-result')).toHaveCount(0);
});

test('restores calculator inputs from legacy links, browser history and copied session links', async ({ page, context }) => {
  await page.addInitScript((record) => localStorage.setItem('pinnedResults', JSON.stringify([record])), legacySession);
  await page.goto('/exp?exp=10kk&time=80&from=91.2493&to=92&source=legacy#leveling');
  await expect(page).toHaveURL(/\/\?exp=10kk&time=80&from=91\.2493&to=92&source=legacy#leveling$/);
  await expect(page.getByTestId('exp')).toHaveValue('10kk');
  await expect(page.getByTestId('level-from-input')).toHaveValue('91.2493');
  const initialUrl = page.url();

  const link = page.getByTestId(`results-link-${legacyTimestamp}`);
  const href = await link.getAttribute('href');
  if (!href) throw new Error('Missing saved session link');
  const copied = await context.newPage();
  await copied.goto(new URL(href, initialUrl).href);
  await expect(copied.getByTestId('exp')).toBeVisible();
  await expect(copied.getByTestId('exp')).toHaveValue(legacySession.exp);
  await expect(copied.getByTestId('level-to-input')).toHaveValue('92');
  await copied.close();

  await link.click();
  await expect(page.getByTestId('exp')).toHaveValue(legacySession.exp);
  await page.getByTestId('exp').fill('');
  await page.getByTestId('exp').pressSequentially('123kk');
  await expect(page.getByTestId('exp')).toHaveValue('123kk');
  await expect(page).toHaveURL(/exp=123kk/);
  await page.goBack();
  await expect(page).toHaveURL(initialUrl);
  await expect(page.getByTestId('exp')).toHaveValue('10kk');
  await expect(page.getByTestId('time')).toHaveValue('80');
  await page.goForward();
  await expect(page.getByTestId('exp')).toHaveValue('123kk');
  await expect(page.getByTestId('time')).toHaveValue(legacySession.time);
  await page.reload();
  await expect(page.getByTestId('exp')).toHaveValue('123kk');
  await expect(page.getByTestId('level-from-input')).toHaveValue('91.2493');
  expect(new URL(page.url()).searchParams.get('source')).toBe('legacy');
});

test('opens collapsed sections from saved links and remembers manual collapse', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate((record) => {
    localStorage.setItem('pinnedResults', JSON.stringify([record]));
    localStorage.setItem('l2c-farm-collapsed-sections', JSON.stringify({ farm: true, leveling: true }));
  }, legacySession);
  await page.reload();
  await expect(page.getByTestId('exp')).toBeHidden();
  await expect(page.getByTestId('level-from-input')).toBeHidden();
  const link = page.getByTestId(`results-link-${legacyTimestamp}`);
  const href = await link.getAttribute('href');
  if (!href) throw new Error('Missing saved session link');
  const target = new URL(href, page.url());
  expect(target.hash).toBe('#farm');
  expect([...target.searchParams.keys()].sort()).toEqual(['adena', 'exp', 'time']);

  const copied = await context.newPage();
  await copied.goto(target.href);
  await expect(copied.getByTestId('exp')).toBeVisible();
  await expect(copied.getByTestId('exp')).toHaveValue(legacySession.exp);
  await expect(copied.getByTestId('level-from-input')).toBeHidden();
  await copied.getByTestId('farm-toggle').click();
  await expect(copied).toHaveURL(/time=1h$/);
  await copied.reload();
  await expect(copied.getByTestId('exp')).toBeHidden();
  await copied.close();

  await link.click();
  await expect(page.getByTestId('exp')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('exp')).toHaveValue('');
  await page.getByTestId('farm-toggle').click();
  await expect(page.getByTestId('exp')).toBeHidden();
  await page.goForward();
  await expect(page.getByTestId('exp')).toBeVisible();
  await expect(page.getByTestId('exp')).toHaveValue(legacySession.exp);

  await page.getByTestId('leveling-toggle').click();
  await page.getByTestId('level-from-input').fill('0');
  await page.getByTestId('level-to-input').fill('80');
  await page.getByTestId('farm-toggle').click();
  const goalLink = await link.getAttribute('href');
  if (!goalLink) throw new Error('Missing saved session link for leveling');
  expect(new URL(goalLink, page.url()).hash).toBe('#leveling');
  await page.getByTestId('leveling-toggle').click();
  const goalPage = await context.newPage();
  await goalPage.goto(new URL(goalLink, page.url()).href);
  await expect(goalPage.getByTestId('exp')).toBeVisible();
  await expect(goalPage.getByTestId('exp-speed-result')).toHaveText('1h');
  await goalPage.close();
});
