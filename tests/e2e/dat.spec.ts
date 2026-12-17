import { writeFile } from 'node:fs/promises';

import AxeBuilder from '@axe-core/playwright';
import { faker } from '@faker-js/faker';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

import { cmproText } from '../fixtures/cmproText';
import { fakeGames } from '../fixtures/fakeGames';
import type { FixtureGame } from '../fixtures/logiqxXml';
import { logiqxXml } from '../fixtures/logiqxXml';
import { seedFromName } from '../fixtures/seedFromName';
import { openPage } from './support';

const LARGE_DAT_GAMES = 100_000;
const LARGE_DAT_TIMEOUT_MS = 60_000;
const MAX_DRAWN_ROWS = 80;

test.use({ locale: 'en-US' });

test.beforeEach(() => {
  faker.seed(seedFromName(test.info().title));
});

const datFile = (
  name: string,
  games: readonly FixtureGame[]
): { name: string; mimeType: string; buffer: Buffer } => ({
  name,
  mimeType: 'text/xml',
  buffer: Buffer.from(
    logiqxXml({
      name: 'Nintendo - Game Boy',
      version: '20261216-000000',
      clrmamepro: 'header="No-Intro_GB.xml" forcemerging="full"',
      games
    })
  )
});

const choose = async (page: Page, file: ReturnType<typeof datFile> | string): Promise<void> => {
  await page.getByLabel('Choose a DAT file').setInputFiles(file);
};

const writeDat = async (name: string, games: readonly FixtureGame[]): Promise<string> => {
  const path = test.info().outputPath(name);
  await writeFile(path, datFile(name, games).buffer);
  return path;
};

const bodyRows = (page: Page): Locator => page.locator('#table-body [role="row"]');

test('shows the summary and rows of a chosen DAT', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const games = fakeGames(40, 2);

  // Act
  await choose(page, datFile('gb.dat', games));

  // Assert
  await expect(page.getByRole('status')).toHaveText('gb.dat loaded. Games: 40, ROMs: 80.');
  const summary = page.getByRole('region', { name: 'DAT summary' });
  await expect(summary.getByRole('definition')).toHaveText([
    'Nintendo - Game Boy',
    'Nintendo - Game Boy',
    '20261216-000000',
    'soroe fixture',
    '40',
    '80',
    '0',
    'Merged',
    'No-Intro_GB.xml',
    'UTF-8'
  ]);
  await expect(page.getByText('Rows: 80 of 80')).toBeVisible();
  await expect(bodyRows(page).first()).toContainText(games[0]?.name ?? 'missing game');
  await expect(page.getByRole('table', { name: 'Games and ROMs' })).toHaveAttribute(
    'aria-rowcount',
    '81'
  );
  expect(watched.problems).toEqual([]);
  expect(watched.foreignRequests).toEqual([]);
});

test('narrows the rows to a search by checksum', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const games = fakeGames(30, 1);
  await choose(page, datFile('gb.dat', games));
  await expect(page.getByText('Rows: 30 of 30')).toBeVisible();
  const target = games[17];

  // Act
  await page.getByLabel('Search games, ROMs and checksums').fill(target?.roms[0]?.crc ?? 'none');

  // Assert
  await expect(page.getByText('Rows: 1 of 30')).toBeVisible();
  await expect(bodyRows(page)).toHaveCount(1);
  await expect(bodyRows(page).first()).toContainText(target?.name ?? 'missing game');
  expect(watched.problems).toEqual([]);
});

test('names the line of a broken DAT', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const broken = {
    name: 'broken.dat',
    mimeType: 'text/xml',
    buffer: Buffer.from(
      '<datafile>\n<game name="a">\n<rom name="a.gb" size="big"/>\n</game>\n</datafile>'
    )
  };

  // Act
  await choose(page, broken);

  // Assert
  await expect(page.getByRole('status')).toHaveText(
    'broken.dat, line 3: invalid value: rom size="big"'
  );
  await expect(page.getByRole('region', { name: 'DAT summary' })).toBeHidden();
  expect(watched.problems).toEqual([]);
});

test('shows the summary and rows of a ClrMamePro text DAT', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const games = fakeGames(12, 3);
  const text = cmproText({
    name: 'Nintendo - Game Boy',
    version: '20261217-000000',
    clrmamepro: 'header="No-Intro_GB.xml" forcemerging="full"',
    games
  });

  // Act
  await choose(page, { name: 'gb.txt.dat', mimeType: 'text/plain', buffer: Buffer.from(text) });

  // Assert
  await expect(page.getByRole('status')).toHaveText('gb.txt.dat loaded. Games: 12, ROMs: 36.');
  const summary = page.getByRole('region', { name: 'DAT summary' });
  await expect(summary.getByRole('definition')).toHaveText([
    'Nintendo - Game Boy',
    'Nintendo - Game Boy',
    '20261217-000000',
    'soroe fixture',
    '12',
    '36',
    '0',
    'Merged',
    'No-Intro_GB.xml',
    'UTF-8'
  ]);
  await expect(page.getByText('Rows: 36 of 36')).toBeVisible();
  await expect(bodyRows(page).first()).toContainText(games[0]?.name ?? 'missing game');
  expect(watched.problems).toEqual([]);
  expect(watched.foreignRequests).toEqual([]);
});

const accentedDat = (encoding: 'utf16le' | 'latin1'): { name: string; text: string } => {
  const games = fakeGames(1, 1).map((game) => ({ ...game, name: `${game.name} café` }));
  const text = logiqxXml({
    name: 'Nintendo - Game Boy',
    version: '20261217-000000',
    clrmamepro: '',
    games
  });
  return {
    name: games[0]?.name ?? 'missing game',
    text: encoding === 'utf16le' ? `\uFEFF${text}` : text
  };
};

for (const [encoding, label] of [
  ['utf16le', 'UTF-16 LE'],
  ['latin1', 'Windows-1252']
] as const) {
  test(`reads a DAT saved as ${label}`, async ({ page }) => {
    // Arrange
    const watched = await openPage(page);
    const dat = accentedDat(encoding);
    const file = { name: 'gb.dat', mimeType: 'text/xml', buffer: Buffer.from(dat.text, encoding) };

    // Act
    await choose(page, file);

    // Assert
    await expect(page.getByRole('status')).toHaveText('gb.dat loaded. Games: 1, ROMs: 1.');
    const summary = page.getByRole('region', { name: 'DAT summary' });
    await expect(summary.getByRole('definition').last()).toHaveText(label);
    await expect(bodyRows(page).first()).toContainText(dat.name);
    expect(watched.problems).toEqual([]);
  });
}

test('names the line of a broken ClrMamePro text DAT', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const broken = {
    name: 'broken.dat',
    mimeType: 'text/plain',
    buffer: Buffer.from('clrmamepro (\n\tname "x"\n)\n\ngame (\n\tname a\n')
  };

  // Act
  await choose(page, broken);

  // Assert
  await expect(page.getByRole('status')).toHaveText(
    'broken.dat, line 5: the file ends before this game block is closed.'
  );
  await expect(page.getByRole('region', { name: 'DAT summary' })).toBeHidden();
  expect(watched.problems).toEqual([]);
});

test('reads a DAT dropped on the page', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  const xml = datFile('dropped.dat', fakeGames(3, 1)).buffer.toString('utf8');
  const transfer = await page.evaluateHandle((text) => {
    const data = new DataTransfer();
    data.items.add(new File([text], 'dropped.dat', { type: 'text/xml' }));
    return data;
  }, xml);

  // Act
  await page.locator('main').dispatchEvent('drop', { dataTransfer: transfer });

  // Assert
  await expect(page.getByRole('status')).toHaveText('dropped.dat loaded. Games: 3, ROMs: 3.');
  expect(watched.problems).toEqual([]);
});

test('keeps a 100,000-game DAT to a bounded number of drawn rows while scrolling', async ({
  page
}) => {
  // Arrange
  test.setTimeout(LARGE_DAT_TIMEOUT_MS * 2);
  const watched = await openPage(page);
  const games = fakeGames(LARGE_DAT_GAMES, 1);
  await choose(page, await writeDat('large.dat', games));
  await expect(page.getByRole('status')).toHaveText(
    'large.dat loaded. Games: 100,000, ROMs: 100,000.',
    {
      timeout: LARGE_DAT_TIMEOUT_MS
    }
  );

  // Act
  await page.locator('#table-region').evaluate((region) => {
    region.scrollTo({ top: region.scrollHeight });
  });

  // Assert
  await expect(bodyRows(page).last()).toContainText(games.at(-1)?.name ?? 'missing game');
  expect(await bodyRows(page).count()).toBeLessThan(MAX_DRAWN_ROWS);
  expect(watched.problems).toEqual([]);
});

test('reformats the loaded DAT when the language changes', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await choose(page, datFile('gb.dat', fakeGames(1200, 1)));
  await expect(page.getByRole('status')).toHaveText('gb.dat loaded. Games: 1,200, ROMs: 1,200.');

  // Act
  await page.getByLabel('Language').selectOption('pt-BR');

  // Assert
  await expect(page.getByRole('status')).toHaveText('gb.dat carregado. Jogos: 1.200, ROMs: 1.200.');
  await expect(page.getByText('Linhas: 1.200 de 1.200')).toBeVisible();
  expect(watched.problems).toEqual([]);
});

test('has no accessibility violations with a DAT loaded', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await choose(page, datFile('gb.dat', fakeGames(20, 2)));
  await expect(page.getByText('Rows: 40 of 40')).toBeVisible();

  // Act
  const results = await new AxeBuilder({ page }).analyze();

  // Assert
  expect(results.violations).toEqual([]);
  expect(watched.problems).toEqual([]);
});

test('keeps the page within the viewport width with a DAT loaded', async ({ page }) => {
  // Arrange
  const watched = await openPage(page);
  await choose(page, datFile('gb.dat', fakeGames(20, 1)));
  await expect(page.getByText('Rows: 20 of 20')).toBeVisible();

  // Act
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );

  // Assert
  expect(overflow).toBe(0);
  expect(watched.problems).toEqual([]);
});
