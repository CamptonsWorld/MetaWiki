import { expect, test, type Page } from '@playwright/test';

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

test('home page loads and links into the library', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'MetaWiki' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start here' })).toBeVisible();
  await page.getByRole('link', { name: 'Browse the library →' }).click();
  await expect(page).toHaveURL(/\/wiki$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Library' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('article reader switches reading levels and shows claim labels', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/wiki/hermeticism');
  await expect(page.getByRole('heading', { level: 1, name: 'Hermeticism' })).toBeVisible();
  const intro = page.locator('#level-intro');
  await expect(intro).toBeVisible();
  await expect(intro.locator('.claim-tag').first()).toHaveText(/Historical record/i);

  await page.getByRole('tab', { name: 'Scholarly' }).click();
  await expect(page.locator('#level-scholarly')).toBeVisible();
  await expect(intro).toBeHidden();

  // The choice is remembered on the next article.
  await page.goto('/wiki/sufism');
  await expect(page.locator('#level-scholarly')).toBeVisible();

  await page.getByRole('checkbox', { name: 'Claim labels' }).uncheck();
  await expect(page.locator('#level-scholarly .claim-tag').first()).toBeHidden();
  expect(errors).toEqual([]);
});

test('hovering a wiki link shows a preview card', async ({ page }) => {
  await page.goto('/wiki/hermeticism');
  await page.getByRole('tab', { name: 'Introduction' }).click();
  await page.locator('#level-intro a[data-preview="g:gnosis"]').first().hover();
  await expect(page.getByRole('tooltip')).toContainText('Gnosis');
});

test('search finds articles from the header', async ({ page }) => {
  await page.goto('/');
  const box = page.getByRole('combobox', { name: 'Search MetaWiki' }).first();
  await box.fill('ramana');
  await expect(page.getByRole('option').first()).toContainText('Self-inquiry');
  await box.press('Enter');
  await expect(page).toHaveURL(/\/wiki\/self-inquiry$/);
});

test('library filters by type', async ({ page }) => {
  await page.goto('/wiki?type=person');
  await expect(page.getByText(/2 entries · People/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Plotinus/ })).toBeVisible();
});

test('glossary and editorial pages render', async ({ page }) => {
  await page.goto('/glossary#wu-wei');
  await expect(page.locator('#wu-wei')).toContainText('Wu wei');
  await page.goto('/standards');
  await expect(page.getByRole('heading', { name: 'Claim labels' })).toBeVisible();
  await page.goto('/lenses/map-of-consciousness');
  await expect(page.getByText('This is an optional lens, not a measurement.')).toBeVisible();
});

test('unknown pages return the custom 404', async ({ page }) => {
  const res = await page.goto('/wiki/not-a-real-entry');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This page is not in the library yet' })).toBeVisible();
});
