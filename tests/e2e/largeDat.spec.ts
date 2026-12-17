import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { faker } from '@faker-js/faker';
import { expect, test } from '@playwright/test';

import { seedFromName } from '../fixtures/seedFromName';
import { writeMameDat } from '../fixtures/writeMameDat';
import { openPage } from './support';

const MACHINES = 140_000;
const MIN_BYTES = 300_000_000;
const READ_TIMEOUT_MS = 240_000;
const TEST_TIMEOUT_MS = 420_000;
const ANSWER_TIMEOUT_MS = 5000;

const portuguese = new Intl.NumberFormat('pt-BR');

const withFolder = test.extend<{ folder: string }>({
  // eslint-disable-next-line no-empty-pattern
  folder: async ({}, use) => {
    const folder = await mkdtemp(join(tmpdir(), 'soroe-mame-'));
    await use(folder);
    await rm(folder, { recursive: true, force: true });
  }
});

withFolder.use({ locale: 'en-US' });

withFolder.beforeEach(() => {
  faker.seed(seedFromName(withFolder.info().title));
});

withFolder(
  'reads a 300 MB MAME listxml while the page keeps answering input',
  async ({ page, folder }) => {
    // Arrange
    withFolder.setTimeout(TEST_TIMEOUT_MS);
    const file = join(folder, 'mame.dat');
    const dat = await writeMameDat(file, MACHINES);
    const watched = await openPage(page);
    await page.getByLabel('Choose a DAT file').setInputFiles(file);
    await expect(page.getByRole('status')).toHaveText('Reading mame.dat.');

    // Act
    await page.getByLabel('Language').selectOption('pt-BR');

    // Assert
    await expect(page.getByRole('status')).toHaveText('Lendo mame.dat.', {
      timeout: ANSWER_TIMEOUT_MS
    });
    await expect(page.getByRole('status')).toHaveText(
      `mame.dat carregado. Jogos: ${portuguese.format(dat.machines)}, ROMs: ${portuguese.format(dat.roms)}.`,
      { timeout: READ_TIMEOUT_MS }
    );
    await page.locator('#table-region').evaluate((region) => {
      region.scrollTo({ top: region.scrollHeight });
    });
    await expect(page.locator('#table-body [role="row"]').last()).toContainText(dat.lastMachine);
    expect(dat.bytes).toBeGreaterThan(MIN_BYTES);
    expect(watched.problems).toEqual([]);
  }
);
