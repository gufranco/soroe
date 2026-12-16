import { describe, expect, it } from 'vitest';

import { tableRow } from './tableRow';

describe('tableRow', () => {
  it('places a row by index and fills one cell per column', () => {
    // Arrange
    const row = {
      game: 'Alpha',
      item: 'alpha.nes',
      size: 40976,
      crc: 'aabbccdd',
      md5: 'm',
      sha1: 's',
      key: ''
    };

    // Act
    const element = tableRow({
      doc: document,
      row,
      index: 3,
      rowHeight: 36,
      format: new Intl.NumberFormat('en')
    });

    // Assert
    expect(element.getAttribute('role')).toBe('row');
    expect(element.getAttribute('aria-rowindex')).toBe('5');
    expect(element.style.getPropertyValue('transform')).toBe('translateY(108px)');
    expect(
      [...element.children].map((cell) => [cell.getAttribute('role'), cell.textContent])
    ).toEqual([
      ['cell', 'Alpha'],
      ['cell', 'alpha.nes'],
      ['cell', '40,976'],
      ['cell', 'aabbccdd'],
      ['cell', 'm'],
      ['cell', 's']
    ]);
  });

  it('leaves the size empty for a disk', () => {
    // Arrange
    const row = { game: 'Alpha', item: 'alpha', size: null, crc: '', md5: '', sha1: 's', key: '' };

    // Act
    const element = tableRow({
      doc: document,
      row,
      index: 0,
      rowHeight: 36,
      format: new Intl.NumberFormat('en')
    });

    // Assert
    expect(element.children[2]?.textContent).toBe('');
  });
});
