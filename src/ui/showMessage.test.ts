import { describe, expect, it } from 'vitest';

import { showMessage } from './showMessage';

describe('showMessage', () => {
  it('names the message and its arguments, replacing the arguments of the last one', () => {
    // Arrange
    const element = document.createElement('p');
    showMessage(element, 'errorInvalidValue', { line: '3', detail: 'x' });

    // Act
    showMessage(element, 'statusReading', { name: 'a.dat' });

    // Assert
    expect(Object.fromEntries(Object.entries(element.dataset))).toEqual({
      i18n: 'statusReading',
      argName: 'a.dat'
    });
  });
});
