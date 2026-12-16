import { describe, expect, it } from 'vitest';

import { AttributeRule } from './attributeRule';
import { rootEntry } from './rootEntry';

describe('rootEntry', () => {
  it('reads the build and the debug flag of the datafile element', () => {
    // Arrange
    const cases = [{ build: '0.270 (mame0270)', debug: 'yes' }, {}];

    // Act
    const roots = cases.map(rootEntry.read);

    // Assert
    expect(roots).toEqual([
      { build: '0.270 (mame0270)', debug: true },
      { build: '', debug: false }
    ]);
    expect(rootEntry.rules).toEqual({ debug: AttributeRule.YesNo });
  });
});
