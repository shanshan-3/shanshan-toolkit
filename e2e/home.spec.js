const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('catalog home renders skills in light-only canvas', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Find a skill for the job' })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/dark/);
  await expect(page.getByRole('status')).toHaveText(/^\d+ skills from \d+ sources$/);
  await expect(page.getByRole('heading', { name: 'ShipKit', exact: true })).toBeVisible();
});

test('/ focuses search and filters skills', async ({ page }) => {
  const search = page.getByLabel('Search skills');
  await expect.poll(async () => {
    await page.keyboard.press('/');
    return search.evaluate((el) => document.activeElement === el);
  }, { timeout: 5000 }).toBe(true);
  await search.fill('animate-expo');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('antislop', { exact: true })).toHaveCount(0);
});

test('pack filter narrows catalog and combines with search', async ({ page }) => {
  await page.getByLabel('Filter by pack').selectOption('mobile-expo');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('antislop', { exact: true })).toHaveCount(0);

  await page.getByLabel('Search skills').fill('react');
  await expect(page.getByText('react-navigation', { exact: true })).toBeVisible();
  await expect(page.getByText('impeccable', { exact: true })).toHaveCount(0);
  await expect(page.getByText('ui-styling', { exact: true })).toHaveCount(0);

  await page.getByLabel('Search skills').fill('');
  await page.getByLabel('Filter by topic').selectOption('ui-design');
  await expect(page.getByText('animate-expo', { exact: true })).toBeVisible();
  await expect(page.getByText('react-native-best-practices', { exact: true })).toHaveCount(0);
  await expect(page.getByText('to-questionnaire', { exact: true })).toHaveCount(0);

  await page.getByLabel('Filter by pack').selectOption('');
  await page.getByLabel('Filter by topic').selectOption('');
  await expect(page.getByText('antislop', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^Show all \d+ skills from mattpocock\/skills$/ }).click();
  await expect(page.getByText('to-questionnaire', { exact: true })).toBeVisible();
});

test('searching puts results under the search box and clearing restores the page', async ({ page }) => {
  const shipkit = page.getByRole('heading', { name: 'ShipKit', exact: true });
  await page.getByRole('button', { name: 'code review', exact: true }).click();
  await expect(page.getByLabel('Search skills')).toHaveValue('code review');
  await expect(page.getByRole('heading', { name: 'Results' })).toBeInViewport();
  await expect(page.getByRole('link', { name: 'code-review', exact: true })).toBeVisible();
  await expect(shipkit).toHaveCount(0);

  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(shipkit).toBeVisible();
});

test('no matches shows an empty state', async ({ page }) => {
  await page.getByLabel('Search skills').fill('zzzz');
  await expect(page.getByText(/No skills match/)).toBeVisible();
});

test('Show all moves keyboard focus to the first revealed skill', async ({ page }) => {
  const button = page.getByRole('button', { name: /^Show all \d+ skills from mattpocock\/skills$/ });
  const items = page.locator('section', { has: page.getByRole('link', { name: 'mattpocock/skills', exact: true }) })
    .last().getByRole('listitem');
  await expect(items).toHaveCount(6);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(items.nth(6).getByRole('link')).toBeFocused();
});
