const { test, expect } = require('@playwright/test');

test.use({ viewport: { width: 390, height: 844 } });

test('mobile sidebar drawer opens, navigates, and closes', async ({ page }) => {
  await page.goto('/');

  const openBtn = page.getByRole('button', { name: 'Open navigation menu' });
  await expect(openBtn).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);

  await openBtn.click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: /^Skills\s*\d/ })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Packs/ })).toBeVisible();
  await expect(dialog.getByRole('link', { name: /Resources/ })).toBeVisible();

  await dialog.getByRole('link', { name: /Packs/ }).click();
  await expect(page).toHaveURL(/\/packs$/);
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);
});

test('Escape closes mobile sidebar drawer', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Navigation menu' })).toHaveCount(0);
});

test('mobile catalog filters align in a 2+1 grid and clear cleanly', async ({ page }) => {
  await page.goto('/');

  const topicSelect = page.getByLabel('Filter by topic');
  const packSelect = page.getByLabel('Filter by pack');
  const repoSelect = page.getByLabel('Filter by source repo');

  const [topicBox, packBox, repoBox] = await Promise.all([
    topicSelect.boundingBox(),
    packSelect.boundingBox(),
    repoSelect.boundingBox(),
  ]);

  expect(Math.abs(topicBox.y - packBox.y)).toBeLessThanOrEqual(2);
  expect(Math.abs(topicBox.width - packBox.width)).toBeLessThanOrEqual(2);
  expect(repoBox.y).toBeGreaterThan(topicBox.y + topicBox.height - 2);
  expect(Math.abs(repoBox.width - (packBox.x + packBox.width - topicBox.x))).toBeLessThanOrEqual(2);

  await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
  await topicSelect.selectOption('mobile-expo');
  await expect(page.getByRole('button', { name: 'Clear filters' })).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(topicSelect).toHaveValue('');
  await expect(page.getByRole('button', { name: 'Clear filters' })).toHaveCount(0);
});

test('mobile skill detail keeps install command readable above action buttons', async ({ page }) => {
  await page.goto('/skills/skills/animate-expo');

  const cmd = page.locator('code', { hasText: 'npx skills add emilkowalski/skills --skill animate-expo' });
  const copyBtn = page.getByRole('button', { name: 'Copy install command' });
  const copyMdBtn = page.getByRole('button', { name: 'Copy SKILL.md' });

  const [cmdBox, copyBox, copyMdBox] = await Promise.all([
    cmd.boundingBox(),
    copyBtn.boundingBox(),
    copyMdBtn.boundingBox(),
  ]);

  expect(cmdBox.width).toBeGreaterThan(200);
  expect(Math.abs(cmdBox.y + cmdBox.height / 2 - (copyBox.y + copyBox.height / 2))).toBeLessThanOrEqual(4);
  expect(copyMdBox.y).toBeGreaterThan(cmdBox.y + cmdBox.height);
});

for (const path of ['/', '/packs', '/p/shipkit', '/resources', '/topic', '/topic/mobile-expo', '/emilkowalski/skills', '/skills/skills/kit-run']) {
  test(`no sideways scrolling on mobile: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

test('drawer can reopen after its closing animation, with reduced motion too', async ({ page }) => {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
    for (let i = 0; i < 2; i += 1) {
      await page.getByRole('button', { name: 'Open navigation menu' }).click();
      await expect(dialog).toBeVisible();
      await dialog.getByRole('button', { name: 'Close navigation menu' }).click();
      await expect(dialog).toHaveCount(0);
    }
  }
});

test('drawer takes keyboard focus, keeps it, and gives it back', async ({ page }) => {
  await page.goto('/');
  const openBtn = page.getByRole('button', { name: 'Open navigation menu' });
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await openBtn.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Close navigation menu' })).toBeFocused();

  const first = dialog.getByRole('link', { name: 'shanshan toolkit home' });
  const last = dialog.getByRole('link', { name: 'shanshan.dev' });
  await last.focus();
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(last).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(openBtn).toBeFocused();
});

test('long install commands can be scrolled from the keyboard', async ({ page }) => {
  for (const path of ['/p/mobile-expo', '/skills/skills/animate-expo']) {
    await page.goto(path);
    await expect(page.locator('main code', { hasText: 'npx skills add' }).first()).toHaveAttribute('tabindex', '0');
  }
});
