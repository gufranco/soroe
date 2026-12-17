import { describe, expect, it } from 'vitest';

import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { cmproItem } from './cmproItem';
import type { CmproBlock } from './types';

const block = (key: string): CmproBlock => ({
  key,
  line: 1,
  values: [{ key: 'name', value: 'x' }],
  blocks: []
});

describe('cmproItem', () => {
  it.each([
    { key: 'clrmamepro', kind: LogiqxItemKind.Header },
    { key: 'game', kind: LogiqxItemKind.Game },
    { key: 'machine', kind: LogiqxItemKind.Game },
    { key: 'resource', kind: LogiqxItemKind.Game }
  ])('reads a $key block as a $kind', ({ key, kind }) => {
    // Arrange
    const input = block(key);

    // Act
    const item = cmproItem(input);

    // Assert
    expect(item?.kind).toBe(kind);
  });

  it('skips a top-level block no DAT reader needs', () => {
    // Arrange
    const input = block('emulator');

    // Act
    const item = cmproItem(input);

    // Assert
    expect(item).toBeNull();
  });
});
