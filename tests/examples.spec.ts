import { expect, test } from '@playwright/test';

test('switches between the morning sources and the resulting brief', async ({ page }) => {
  await page.goto('/#how-it-works');
  const read = page.getByRole('button', { name: 'Read today’s brief' });
  await expect(read).toHaveAttribute('aria-controls', 'morning-example');
  await read.focus();
  await page.keyboard.press('Enter');
  const summary = page.getByText('Send Maya the proof before you go.');
  await expect(summary).toBeVisible();
  const back = page.getByRole('button', { name: 'Back to the sources' });
  await expect(back).toBeFocused();
  await back.press('Space');
  await expect(summary).toBeHidden();
  await expect(
    page.locator('#morning-example').getByText('Could you send one PDF by noon today?'),
  ).toBeVisible();
});

test('separates your own tasks from promises made by other people', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.follow-up');
  await expect(card.getByText('Send Maya the cover proof')).toBeVisible();
  await page.getByRole('radio', { name: 'Waiting' }).check();
  await expect(card.getByText('Paper samples from Maya')).toBeVisible();
  await expect(card.getByText('Send Maya the cover proof')).toBeHidden();
  await page.getByRole('radio', { name: 'Waiting' }).press('ArrowLeft');
  await expect(card.getByText('Send Maya the cover proof')).toBeVisible();
});

test('checks an answer against the meeting note and compares two introductions', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Read the original note' }).click();
  await expect(page.locator('.source').getByText(/On this paper stock/)).toBeVisible();
  await page.getByRole('button', { name: 'Back to the answer' }).click();
  await expect(page.locator('.source').getByText(/On this paper stock/)).toBeHidden();
  await page.getByRole('button', { name: 'See the path through Jon' }).click();
  await expect(page.getByText('Jon and Nina are colleagues')).toBeVisible();
  await page.getByRole('button', { name: 'See the path through Maya' }).click();
  await expect(page.getByText('Maya reports directly to Nina')).toBeVisible();
});

test('uses local artwork with a readable default state when scripts are disabled', async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto('/');
  await expect(
    page.locator('#morning-example').getByText('Could you send one PDF by noon today?'),
  ).toBeVisible();
  await expect(page.locator('[data-switch]:visible')).toHaveCount(0);
  const references = await page
    .locator('svg use')
    .evaluateAll((uses) =>
      uses
        .map((use) => use.getAttribute('href'))
        .filter((href) => !href?.startsWith('#') || !document.getElementById(href.slice(1))),
    );
  expect(references).toEqual([]);
  await expect(page.getByText('Download for Mac').first()).toBeVisible();
  await page.close();
});

test('shows queries and the local MCP setup for each agent', async ({ page }) => {
  await page.goto('/#agents');
  const terminal = page.locator('#agents');
  await expect(terminal.locator('code').filter({ hasText: 'brain --json retrieve' })).toBeVisible();
  await terminal.getByRole('radio', { name: 'SQL' }).check();
  await expect(
    terminal.locator('code').filter({ hasText: 'SELECT title FROM tasks' }),
  ).toBeVisible();
  await expect(terminal.locator('.sql-code samp')).toContainText('Paper samples from Maya');
  await expect(terminal.locator('.sql-code samp')).toContainText('New floor plan from Jules');
  await terminal.getByRole('radio', { name: 'MCP' }).check();
  await expect(
    terminal.locator('code').filter({ hasText: 'claude mcp add local-brain -- brain mcp' }),
  ).toBeVisible();
  await expect(
    terminal.locator('code').filter({ hasText: 'codex mcp add local-brain -- brain mcp' }),
  ).toBeVisible();
});
