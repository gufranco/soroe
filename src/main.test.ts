import { describe, expect, it } from 'vitest';

describe('main', () => {
  it('starts the app in the page container', async () => {
    // Arrange
    const root = document.createElement('div');
    root.id = 'app';
    document.body.append(root);

    // Act
    await import('./main');

    // Assert
    expect(root.querySelector('h1')?.textContent).toContain('soroe');
    expect(root.querySelector('#language')).toBeInstanceOf(HTMLSelectElement);
    root.remove();
  });
});
