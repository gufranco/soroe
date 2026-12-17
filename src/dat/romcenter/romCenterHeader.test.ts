import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import { SampleMode } from '../sampleMode';
import { SetMode } from '../setMode';
import { romCenterHeader } from './romCenterHeader';
import { RomCenterSection } from './romCenterSection';

describe('romCenterHeader', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('maps the credits and emulator sections onto the DAT header', () => {
    // Arrange
    const credits = {
      author: faker.person.fullName(),
      version: faker.date.past().toISOString().slice(0, 10),
      comment: faker.commerce.department(),
      email: faker.internet.email({ provider: 'test.local' }),
      homepage: faker.internet.domainName(),
      url: faker.internet.url(),
      date: faker.date.past().toISOString().slice(0, 10)
    };
    const emulator = { refname: faker.word.noun(), version: faker.commerce.productName() };

    // Act
    const header = romCenterHeader({
      [RomCenterSection.Credits]: credits,
      [RomCenterSection.Emulator]: emulator
    });

    // Assert
    expect(header).toEqual({
      ...EMPTY_HEADER,
      name: emulator.refname,
      description: emulator.version,
      category: credits.comment,
      version: credits.version,
      date: credits.date,
      author: credits.author,
      email: credits.email,
      homepage: credits.homepage,
      url: credits.url
    });
  });

  it('turns the split and merge flags into the set mode of the RomCenter settings', () => {
    // Arrange
    const plugin = `${faker.word.noun()}.dll`;
    const flags = [
      { split: '1', merge: '1' },
      { split: 'no', merge: 'yes' },
      { split: 'yes', merge: '0' },
      { split: '0', merge: 'no' }
    ];

    // Act
    const modes = flags.map(
      (dat) => romCenterHeader({ [RomCenterSection.Dat]: { plugin, ...dat } }).romcenter
    );

    // Assert
    const settings = {
      plugin,
      biosMode: SetMode.Split,
      sampleMode: SampleMode.Merged,
      lockRomMode: false,
      lockBiosMode: false,
      lockSampleMode: false
    };
    expect(modes).toEqual([
      { ...settings, romMode: SetMode.Split },
      { ...settings, romMode: SetMode.Merged },
      { ...settings, romMode: SetMode.Unmerged },
      { ...settings, romMode: SetMode.Unmerged }
    ]);
  });

  it('keeps the default split mode when only a plugin is named', () => {
    // Arrange
    const plugin = `${faker.word.noun()}.dll`;

    // Act
    const header = romCenterHeader({ [RomCenterSection.Dat]: { plugin, version: '2.50' } });

    // Assert
    expect(header.romcenter).toMatchObject({ plugin, romMode: SetMode.Split });
  });

  it('reads a merge flag given without a plugin as merged sets', () => {
    // Arrange
    const dat = { merge: faker.helpers.arrayElement(['1', 'yes']) };

    // Act
    const header = romCenterHeader({ [RomCenterSection.Dat]: dat });

    // Assert
    expect(header.romcenter).toMatchObject({ plugin: '', romMode: SetMode.Merged });
  });

  it('has no RomCenter settings when the DAT section names none', () => {
    // Arrange
    const dat = { version: '2.50' };

    // Act
    const header = romCenterHeader({ [RomCenterSection.Dat]: dat });

    // Assert
    expect(header.romcenter).toBeNull();
  });
});
