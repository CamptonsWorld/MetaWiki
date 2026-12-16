import { expect, test, type Page } from '@playwright/test';

// The Dimension Viewer runs in its own frame and loads fonts from public CDNs, which the test sandbox may block.
const fromViewer = (url: string) => /dimension-viewer|fonts\.g|jsdelivr|gstatic/.test(url);

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => {
    if (!/Failed to fetch/.test(e.message)) errors.push(e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error' && !fromViewer(m.location().url) && !fromViewer(m.text())) errors.push(m.text());
  });
  return errors;
}

test('home page shows identity, leading titles and widgets, with search only in the header', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'MetaWiki' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Start with the big questions' })).toBeVisible();
  // The featured entry shows a real Wikipedia picture.
  await expect(page.locator('section[aria-labelledby="featured"] img[src*="images%2Fwiki"]').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recommended for you' })).toBeVisible();
  await expect(page.getByText('Teaching of the day')).toBeVisible();
  await expect(page.getByRole('region', { name: "Today's practice" })).toBeVisible();
  await expect(page.locator('iframe[title^="Dimension Viewer"]')).toHaveCount(1);
  await expect(page.getByRole('combobox', { name: 'Search MetaWiki' })).toHaveCount(1);
  await page.getByRole('link', { name: 'All articles →' }).click();
  await expect(page).toHaveURL(/\/wiki$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Articles' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('reading an article personalises the recommendations', async ({ page }) => {
  await page.goto('/wiki/hard-problem-of-consciousness');
  await expect(page.getByText('Spectrum lens')).toBeVisible();
  // History is written once the page has hydrated.
  await expect.poll(() => page.evaluate(() => localStorage.getItem('mw-history'))).toContain('hard-problem-of-consciousness');
  await page.goto('/');
  await expect(page.getByText('Based on what you have read here.')).toBeVisible();
  await expect(page.locator('section[aria-labelledby="recommended"] a[href="/wiki/hard-problem-of-consciousness"]')).toHaveCount(0);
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
  await expect(page.getByText(/3 entries · People/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Plotinus/ })).toBeVisible();
});

test('glossary and editorial pages render', async ({ page }) => {
  await page.goto('/glossary#wu-wei');
  await expect(page.locator('#wu-wei')).toContainText('Wu wei');
  await page.goto('/standards');
  await expect(page.getByRole('heading', { name: 'Claim labels' })).toBeVisible();
  await page.goto('/lenses/map-of-consciousness');
  await expect(page).toHaveURL(/\/map$/);
  await expect(page.getByRole('heading', { name: 'The seventeen levels' })).toBeVisible();
  await page.getByRole('radio', { name: /^Love, 500/ }).click();
  await expect(page.getByText('Reverence', { exact: true }).first()).toBeVisible();
});

test('learning path ticks off steps and scores the quiz', async ({ page }) => {
  await page.goto('/learn/what-is-consciousness');
  await page.getByRole('button', { name: 'Mark step 1 as done' }).click();
  await expect(page.getByRole('button', { name: 'Mark step 1 as not done' })).toBeVisible();
  await page.getByRole('button', { name: 'David Chalmers' }).click();
  await expect(page.getByText('Correct.')).toBeVisible();
  await page.goto('/learn');
  await expect(page.getByText('1 of 5 read').first()).toBeVisible();
});

test('daily practice can be marked done', async ({ page }) => {
  await page.goto('/practice');
  const region = page.getByRole('region', { name: "Today's practice" });
  await region.getByRole('button', { name: 'Mark as done' }).click();
  await expect(region.getByRole('button', { name: '✓ Done today' })).toBeVisible();
  await expect(region.getByText('1-day streak')).toBeVisible();
});

test('forum: start a thread and reply, saved in the browser', async ({ page }) => {
  await page.goto('/forum');
  await expect(page.getByText('Preview.').first()).toBeVisible();
  await page.getByLabel('Your display name').fill('Tester');
  await page.getByRole('button', { name: 'Start a thread' }).click();
  await page.getByLabel('Title').fill('Testing the forum');
  await page.getByLabel('What would you like to discuss?').fill('Hello from the tests.');
  await page.getByRole('button', { name: 'Post thread' }).click();
  await expect(page).toHaveURL(/\/forum\/thread\?id=local-/);
  await expect(page.getByRole('heading', { level: 1, name: 'Testing the forum' })).toBeVisible();
  await page.getByLabel('Reply as Tester').fill('A first reply.');
  await page.getByRole('button', { name: 'Post reply' }).click();
  await expect(page.getByText('A first reply.')).toBeVisible();
  await page.goto('/forum');
  await expect(page.getByRole('link', { name: /Testing the forum/ })).toBeVisible();
});

test('suggestion box prepares a GitHub issue', async ({ page }) => {
  await page.goto('/suggest');
  await page.getByLabel('Your idea in a few words').fill('An article on the Abhidharma');
  await page.getByLabel('Tell us more').fill('Pairs well with the science section.');
  await page.getByRole('button', { name: 'Prepare suggestion' }).click();
  const link = page.getByRole('link', { name: 'Open on GitHub ↗' });
  await expect(link).toHaveAttribute('href', /issues\/new\?title=Suggestion%3A\+An\+article\+on\+the\+Abhidharma/);
  await page.goto('/report-bug');
  await expect(page.getByRole('heading', { level: 1, name: 'Report a bug' })).toBeVisible();
});

test('widgets, logo sheet and browser icon', async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto('/widgets');
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByText('Breathe in').first()).toBeVisible();
  await expect(page.getByRole('img', { name: /how MetaWiki's articles connect/ })).toBeVisible();
  await page.goto('/brand/logos');
  await expect(page.getByTestId('logo-sheet').locator('> li')).toHaveCount(50);
  const icon = await page.request.get('/icon.svg');
  expect(icon.ok()).toBe(true);
  expect(errors).toEqual([]);
});

test('unknown pages return the custom 404', async ({ page }) => {
  const res = await page.goto('/wiki/not-a-real-entry');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'This page is not in the library yet' })).toBeVisible();
});

test('articles credit the Wikipedia picture they show', async ({ page }) => {
  await page.goto('/wiki/plotinus');
  const figure = page.locator('figure').filter({ hasText: 'The image Wikipedia shows for this topic' });
  await expect(figure.locator('img')).toBeVisible();
  await expect(figure).toContainText('Public domain');
  await page.goto('/credits');
  await expect(page.getByRole('heading', { level: 1, name: 'Image credits' })).toBeVisible();
  await expect(page.locator('a[href="/wiki/plotinus"]', { hasText: 'Plotinus' })).toBeVisible();
  await expect(page.locator('a[href="https://en.wikipedia.org/wiki/Plotinus"]')).toBeVisible();
});
