import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { readMarkup } from './readMarkup';
import { XmlEventKind } from './xmlEventKind';

describe('readMarkup', () => {
  it('reads a start tag with its attributes', () => {
    // Arrange
    const buffer = 'x<game name="Tetris" cloneof="T">';

    // Act
    const read = readMarkup(buffer, 1);

    // Assert
    expect(read).toEqual({
      end: buffer.length,
      drafts: [
        { kind: XmlEventKind.Open, name: 'game', attributes: { name: 'Tetris', cloneof: 'T' } }
      ]
    });
  });

  it('reads a self-closing tag as an open and a close', () => {
    // Arrange
    const buffer = '<rom name="a.bin" size="1"/>';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read).toEqual({
      end: buffer.length,
      drafts: [
        { kind: XmlEventKind.Open, name: 'rom', attributes: { name: 'a.bin', size: '1' } },
        { kind: XmlEventKind.Close, name: 'rom' }
      ]
    });
  });

  it('finds the end of a tag past a greater-than sign inside a quoted value', () => {
    // Arrange
    const buffer = `<game name="a > b" note='c > d'>rest`;

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read?.end).toBe(buffer.indexOf('rest'));
  });

  it('reads an end tag and trims trailing spaces in it', () => {
    // Arrange
    const buffer = '</game >';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read).toEqual({ end: 8, drafts: [{ kind: XmlEventKind.Close, name: 'game' }] });
  });

  it('skips comments, processing instructions and a plain doctype', () => {
    // Arrange
    const buffers = [
      '<!-- a <b> -- c -->',
      '<?xml version="1.0"?>',
      '<!DOCTYPE datafile PUBLIC "-//Logiqx//DTD ROM Management Datafile//EN" "datafile.dtd">'
    ];

    // Act
    const reads = buffers.map((buffer) => readMarkup(buffer, 0));

    // Assert
    expect(reads).toEqual(buffers.map((buffer) => ({ end: buffer.length, drafts: [] })));
  });

  it('skips a doctype whose internal subset holds declarations ending in greater-than', () => {
    // Arrange
    const buffer =
      '<!DOCTYPE mame [\n<!ELEMENT mame (machine+)>\n<!ATTLIST mame build CDATA #IMPLIED>\n]>';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read).toEqual({ end: buffer.length, drafts: [] });
  });

  it('ends a doctype at its first greater-than when no subset opens before it', () => {
    // Arrange
    const buffer = '<!DOCTYPE datafile SYSTEM "datafile.dtd"><datafile note="[">';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read).toEqual({ end: buffer.indexOf('<datafile'), drafts: [] });
  });

  it('reads CDATA as raw text', () => {
    // Arrange
    const buffer = '<![CDATA[Tom & <Jerry>]]>';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read).toEqual({
      end: buffer.length,
      drafts: [{ kind: XmlEventKind.Text, text: 'Tom & <Jerry>' }]
    });
  });

  it('waits for more input while any kind of markup is unfinished', () => {
    // Arrange
    const buffers = [
      '<game name="a',
      '<game name="a > b',
      '<game name="a"',
      '</game',
      '<!-- note',
      '<?xml',
      '<![CDATA[text',
      '<!DOCTYPE mame [ <!ELEMENT mame (machine+)>',
      '<!DOCTYPE mame [ ]',
      '<!DOCTYPE mame'
    ];

    // Act
    const reads = buffers.map((buffer) => readMarkup(buffer, 0));

    // Assert
    expect(reads).toEqual(buffers.map(() => null));
  });

  it('reports a malformed start tag, end tag or attribute list', () => {
    // Arrange
    const buffers = ['<1game>', '< game>', '</ga me>', '<rom name=x>'];

    // Act
    const reads = buffers.map((buffer) => readMarkup(buffer, 0)?.drafts);

    // Assert
    expect(reads).toEqual([
      [{ kind: XmlEventKind.Failure, code: DatErrorCode.MalformedTag, detail: '1game' }],
      [{ kind: XmlEventKind.Failure, code: DatErrorCode.MalformedTag, detail: ' game' }],
      [{ kind: XmlEventKind.Failure, code: DatErrorCode.MalformedTag, detail: 'ga me' }],
      [{ kind: XmlEventKind.Failure, code: DatErrorCode.MalformedTag, detail: 'rom' }]
    ]);
  });

  it('reports an unknown entity inside an attribute', () => {
    // Arrange
    const buffer = '<game name="&bogus;">';

    // Act
    const read = readMarkup(buffer, 0);

    // Assert
    expect(read?.drafts).toEqual([
      { kind: XmlEventKind.Failure, code: DatErrorCode.UnknownEntity, detail: '&bogus;' }
    ]);
  });
});
