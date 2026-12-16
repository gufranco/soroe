import { expect, test } from '@playwright/test';

import { openPage } from './support';

test.use({ locale: 'pt-BR' });

test('speaks Portuguese to a Brazilian browser', async ({ page }) => {
  // Arrange
  const path = './';

  // Act
  const watched = await openPage(page, path);

  // Assert
  await expect(page.getByRole('status')).toHaveText('Nenhum DAT carregado ainda.');
  await expect(page.getByLabel('Idioma')).toHaveValue('pt-BR');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  expect(new URL(page.url()).hash).toBe('');
  expect(watched.problems).toEqual([]);
});
