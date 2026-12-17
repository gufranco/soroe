import { describe, expect, it } from 'vitest';

import { panelElements } from './panelElements';
import { shellHtml } from './shellHtml';

describe('panelElements', () => {
  it('finds every element the DAT panel drives', () => {
    // Arrange
    const root = document.createElement('div');
    root.innerHTML = shellHtml();

    // Act
    const elements = panelElements(root);

    // Assert
    expect(
      [
        elements.fileInput,
        elements.encoding,
        elements.encodingHint,
        elements.status,
        elements.view,
        elements.summary,
        elements.search,
        elements.rowCount,
        elements.region,
        elements.table,
        elements.body
      ].map((element) => element.id)
    ).toEqual([
      'dat-file',
      'encoding',
      'encoding-hint',
      'status',
      'dat-view',
      'summary',
      'search',
      'row-count',
      'table-region',
      'dat-table',
      'table-body'
    ]);
  });
});
