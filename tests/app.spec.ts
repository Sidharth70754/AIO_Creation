import { test, expect } from '@playwright/test';

test('app loads and shows map + sidebar', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByTestId('sidebar')).toBeVisible();
  await expect(page.getByTestId('leaflet-map')).toBeVisible();
  await expect(page.getByTestId('map-toolbar')).toBeVisible();
});

test('WMS tiles are requested', async ({ page }) => {
  await page.goto('/');

  // Wait until our WMSTileLayer sets this flag via event handler
  await expect
    .poll(async () => page.evaluate(() => (window as any).__wmsLoading === true))
    .toBe(true);
});

test('drawn point persists via localStorage after reload', async ({ page }) => {
  await page.goto('/');

  const toolbar = page.getByTestId('map-toolbar');
  await toolbar.getByRole('button', { name: 'Point' }).click();

  const map = page.getByTestId('leaflet-map');
  const box = await map.boundingBox();
  if (!box) throw new Error('Map bounding box not found');

  const clickX = box.x + box.width / 2;
  const clickY = box.y + box.height / 2;

  await page.mouse.click(clickX, clickY);

  // Verify at least one AOI in localStorage
  const countBefore = await page.evaluate(() => {
    const raw = window.localStorage.getItem('aoi-map-assignment:aois');
    if (!raw) return 0;
    try {
      const parsed = JSON.parse(raw) as unknown[];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });
  expect(countBefore).toBeGreaterThan(0);

  await page.reload();

  const countAfter = await page.evaluate(() => {
    const raw = window.localStorage.getItem('aoi-map-assignment:aois');
    if (!raw) return 0;
    try {
      const parsed = JSON.parse(raw) as unknown[];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });

  expect(countAfter).toBeGreaterThan(0);
});


