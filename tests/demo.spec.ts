import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async ({ page }) => {
  await page.goto('/#demo');
  await expect(page.locator('#demo .window-body')).not.toHaveAttribute('inert');
});

test('traces the brief and each sample answer to the original records', async ({ page }) => {
  const demo = page.locator('#demo');
  const record = demo.getByRole('dialog');
  const sources = demo.getByRole('button', { name: 'Read the three sources' });
  await sources.click();
  await expect(record).toHaveAccessibleName('Daily brief sources');
  await expect(record.getByRole('article')).toHaveCount(3);
  await expect(record).toContainText('11:45');
  await page.keyboard.press('Escape');
  await expect(record).toBeHidden();
  await demo.getByRole('button', { name: 'Ask about your day' }).click();
  await expect(demo.getByRole('tab', { name: 'Ask', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const ask = demo.getByRole('tabpanel', { name: 'Ask', exact: true });
  for (const [source, text, next] of [
    ['Email and review', '8 mm', 'What am I waiting for?'],
    ['Two messages', 'the new floor plan', 'Who can introduce me to Nina?'],
    ['Introduction notes', 'Nina would love', 'What did I promise Maya?'],
  ]) {
    await ask.getByRole('button', { name: 'Open source for ' + source }).click();
    await expect(record.getByRole('article')).toHaveCount(2);
    await expect(record).toContainText(text);
    await record.getByRole('button', { name: 'Close sources' }).click();
    await ask.getByRole('button', { name: next }).click();
  }
  await expect(ask.getByRole('img')).toHaveAccessibleName(/What did I promise Maya/);
});

test('keeps completed tasks in sync for this visit only', async ({ page }, testInfo) => {
  const demo = page.locator('#demo');
  const task = demo.getByRole('checkbox', { name: 'Send Maya the cover proof' });
  const tasks = demo.getByRole('tab', { name: 'Tasks', exact: true });
  await tasks.click();
  await task.click();
  await expect(task).toBeChecked();
  await expect(demo.locator('[data-count=all]')).toHaveText('4');
  await expect(demo.locator('[data-count="Field Notes"]')).toHaveText('1');
  if (testInfo.project.name === 'desktop') {
    await expect(demo.getByText('Completed')).toBeVisible();
    await demo.getByRole('tab', { name: 'Today' }).click();
    await expect(demo.locator('[data-count=todo]')).toHaveText('2');
    await expect(task).toBeChecked();
  }
  await task.press('Space');
  await expect(task).not.toBeChecked();
  await expect(demo.locator('[data-count=all]')).toHaveText('5');
  await task.click();
  await page.reload();
  await tasks.click();
  await expect(task).not.toBeChecked();
});

test('searches fictional records and opens the matching profile', async ({ page }) => {
  const demo = page.locator('#demo');
  await demo.getByRole('button', { name: 'Search sample records' }).click();
  const search = demo.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.press('ArrowDown');
  await expect(demo.getByRole('dialog').getByRole('button', { name: /Maya Chen/ })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(search).toBeFocused();
  await search.fill('Missing');
  await expect(demo.getByText(/Try a name like/)).toBeVisible();
  await search.fill('reed NINA');
  await search.press('Enter');
  const network = demo.getByRole('tabpanel', { name: 'Network' });
  await expect(network.getByRole('button', { name: 'Nina Reed', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await network.getByRole('button', { name: 'Jon Bell', exact: true }).click();
  await expect(network.getByRole('status')).toContainText('Jon Bell');
  await network.getByRole('button', { name: 'Read the note for Jon Bell' }).click();
  await expect(demo.getByRole('dialog')).toContainText('8 mm');
  await page.keyboard.press('Escape');
  await demo.getByRole('tab', { name: 'Network' }).press('Control+k');
  await search.fill('lift booking');
  await search.press('Enter');
  await expect(demo.getByRole('checkbox', { name: 'Confirm the lift booking' })).toBeFocused();
});

test('supports keyboard navigation and accessible search', async ({ page }, testInfo) => {
  const demo = page.locator('#demo');
  const selected = demo.getByRole('tab', { selected: true });
  await selected.press(testInfo.project.name === 'desktop' ? 'ArrowDown' : 'ArrowRight');
  await expect(selected).toHaveAccessibleName('Ask');
  await expect(selected).toBeFocused();
  await selected.press('End');
  await expect(selected).toHaveAccessibleName('Network');
  await selected.press('Home');
  await expect(selected).toHaveAccessibleName('Today');
  await selected.press('Control+k');
  await expect(demo.getByRole('searchbox')).toBeFocused();
  const audit = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(audit.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(selected).toBeFocused();
});
