import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import packageJson from '../../package.json' with { type: 'json' };
import { openPage } from './support';

test.use({ locale: 'en-US' });

test('shows the shell in English with the version and no errors', async ({ page }) => {
  // Arrange
  const path = './';

  // Act
  const watched = await openPage(page, path);

  // Assert
  await expect(page.getByRole('heading', { level: 1 })).toContainText('soroe');
  await expect(page.getByRole('status')).toHaveText('No DAT loaded yet.');
  await expect(page.getByText(`Version ${packageJson.version}`)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect(watched.problems).toEqual([]);
  expect(watched.foreignRequests).toEqual([]);
});

test('switches to Japanese and keeps the choice across a reload', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);

  // Act
  await page.getByLabel('Language').selectOption('ja');
  await page.reload();

  // Assert
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.getByLabel('言語')).toHaveValue('ja');
  expect(new URL(page.url()).hash).toBe('#l=ja');
  expect(watched.problems).toEqual([]);
});

test('follows a language link opened in the same tab', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  // Act
  await page.goto('./#l=pt-BR');

  // Assert
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByLabel('Idioma')).toHaveValue('pt-BR');
  expect(watched.problems).toEqual([]);
});

test('has no accessibility violations', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await expect(page.getByRole('status')).toHaveText('No DAT loaded yet.');

  // Act
  const results = await new AxeBuilder({ page }).analyze();

  // Assert
  expect(results.violations).toEqual([]);
  expect(watched.problems).toEqual([]);
});

test('fits the viewport width without horizontal scrolling', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await expect(page.getByRole('status')).toHaveText('No DAT loaded yet.');

  // Act
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );

  // Assert
  expect(overflow).toBe(0);
  expect(watched.problems).toEqual([]);
});

test('jumps to the main region from the skip link', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await expect(page.getByRole('status')).toHaveText('No DAT loaded yet.');

  // Act
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  // Assert
  await expect(page.locator('main')).toBeFocused();
  expect(watched.problems).toEqual([]);
});
