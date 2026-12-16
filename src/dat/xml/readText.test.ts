import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { readText } from './readText';
import { XmlEventKind } from './xmlEventKind';

describe('readText', () => {
  it('reads decoded text up to the next tag', () => {
    // Arrange
    const buffer = '<a>Tom &amp; Jerry</a>';

    // Act
    const read = readText(buffer, 3, false);

    // Assert
    expect(read).toEqual({
      end: buffer.indexOf('</a>'),
      drafts: [{ kind: XmlEventKind.Text, text: 'Tom & Jerry' }]
    });
  });

  it('waits for more input when no tag follows yet', () => {
    // Arrange
    const buffer = '<a>Tom &am';

    // Act
    const read = readText(buffer, 3, false);

    // Assert
    expect(read).toBeNull();
  });

  it('reads the rest of the buffer as text at the end of the input', () => {
    // Arrange
    const buffer = '</a>\n';

    // Act
    const read = readText(buffer, 4, true);

    // Assert
    expect(read).toEqual({ end: 5, drafts: [{ kind: XmlEventKind.Text, text: '\n' }] });
  });

  it('reports an unknown entity', () => {
    // Arrange
    const buffer = 'Caf&eacute;<';

    // Act
    const read = readText(buffer, 0, false);

    // Assert
    expect(read?.drafts).toEqual([
      { kind: XmlEventKind.Failure, code: DatErrorCode.UnknownEntity, detail: '&eacute;' }
    ]);
  });
});
