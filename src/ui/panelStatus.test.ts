import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../dat/datErrorCode';
import { panelStatus } from './panelStatus';

const FORMAT = new Intl.NumberFormat('en');

describe('panelStatus', () => {
  it('describes each state of the DAT panel with formatted numbers', () => {
    // Arrange
    const statuses = [
      panelStatus.empty,
      panelStatus.tooMany,
      panelStatus.reading('a.dat'),
      panelStatus.loaded('a.dat', { games: 1200, roms: 3400, disks: 0 }),
      panelStatus.failed('bad.dat', {
        code: DatErrorCode.InvalidValue,
        line: 1500,
        detail: 'rom size="x"'
      }),
      panelStatus.crashed('worker gone')
    ];

    // Act
    const shown = statuses.map((status) => [status.key, status.args(FORMAT)]);

    // Assert
    expect(shown).toEqual([
      ['statusEmpty', {}],
      ['statusTooMany', {}],
      ['statusReading', { name: 'a.dat' }],
      ['statusLoaded', { name: 'a.dat', games: '1,200', roms: '3,400' }],
      ['errorInvalidValue', { name: 'bad.dat', line: '1,500', detail: 'rom size="x"' }],
      ['statusCrashed', { detail: 'worker gone' }]
    ]);
  });
});
