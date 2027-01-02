import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { github, license, setup } from '../src/lib/product';

test('offers the official download, source code, license and setup instructions', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Your whole life in a SQLite file',
  );
  await expect(page.locator('.intro p')).toHaveText(
    'A Mac app backed by brain.sqlite on your disk. Your own agents keep it updated and read it whenever a session needs context.',
  );
  const downloads = page.getByRole('link', { name: /download/i });
  await expect(downloads).toHaveCount(3);
  for (const link of await downloads.all()) await expect(link).toHaveAttribute('href', '/download');
  await expect(page.getByText('Local Brain on GitHub')).toHaveAttribute('href', github);
  await expect(page.getByText('Free & open source').first()).toHaveAttribute('href', license);
  await expect(page.getByText('Setup guide', { exact: true })).toHaveAttribute('href', setup);
  await page.getByText('How do I get my data in?').click();
  await expect(page.getByText('Read the setup guide')).toBeVisible();
});

test('keeps the app preview and download in view across breakpoints', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 375, 660, 768, 841, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(width);
    await expect(page.getByText('Download for Mac').first()).toBeInViewport();
    await expect(page.locator('.window')).toBeInViewport();
  }
});

test('provides a readable page with working disclosure controls', async ({ page }) => {
  await page.goto('/');
  await page.getByText('What leaves my Mac?').click();
  await expect(page.getByText(/You can browse and search locally/)).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});

test('serves the original landscape, link preview and every on-page destination', async ({
  page,
}) => {
  await page.goto('/');
  const missing = await page
    .locator('a[href^="#"]')
    .evaluateAll((links) =>
      links
        .map((link) => link.getAttribute('href')!)
        .filter((hash) => !document.getElementById(hash.slice(1))),
    );
  expect(missing).toEqual([]);
  const site = 'https://mylocalbrain.app/';
  await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', site);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', site);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    site + 'share.jpg',
  );
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    site + 'share.jpg',
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    'content',
    'summary_large_image',
  );
  const sizes = await page.evaluate(async () => {
    const card = new Image();
    card.src = '/share.jpg';
    const landscape = document.querySelector<HTMLImageElement>('img.ridges')!;
    await Promise.all([card.decode(), landscape.decode()]);
    return [card.naturalWidth, card.naturalHeight, landscape.naturalWidth, landscape.naturalHeight];
  });
  expect(sizes).toEqual([1200, 630, 1440, 820]);
});
