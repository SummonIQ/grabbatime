import { describe, it, expect } from 'vitest';
import { toCsv } from '@/lib/csv';

describe('toCsv', () => {
  it('returns just the header when rows are empty', () => {
    const csv = toCsv([], [
      { key: 'a', header: 'Alpha' },
      { key: 'b', header: 'Beta' },
    ]);
    expect(csv).toBe('Alpha,Beta\n');
  });

  it('writes a simple header + row', () => {
    const csv = toCsv(
      [{ a: 1, b: 'hi' }],
      [
        { key: 'a', header: 'Alpha' },
        { key: 'b', header: 'Beta' },
      ]
    );
    expect(csv).toBe('Alpha,Beta\n1,hi\n');
  });

  it('escapes cells containing commas', () => {
    const csv = toCsv(
      [{ name: 'Doe, Jane' }],
      [{ key: 'name', header: 'Name' }]
    );
    expect(csv).toBe('Name\n"Doe, Jane"\n');
  });

  it('escapes cells containing double quotes', () => {
    const csv = toCsv(
      [{ note: 'She said "hi"' }],
      [{ key: 'note', header: 'Note' }]
    );
    expect(csv).toBe('Note\n"She said ""hi"""\n');
  });

  it('escapes cells containing newlines', () => {
    const csv = toCsv(
      [{ note: 'line1\nline2' }],
      [{ key: 'note', header: 'Note' }]
    );
    expect(csv).toBe('Note\n"line1\nline2"\n');
  });

  it('writes Date values as ISO strings', () => {
    const csv = toCsv(
      [{ when: new Date('2026-04-09T12:00:00Z') }],
      [{ key: 'when', header: 'When' }]
    );
    expect(csv).toBe('When\n2026-04-09T12:00:00.000Z\n');
  });

  it('renders null and undefined as empty strings', () => {
    const csv = toCsv(
      [
        { a: null, b: undefined, c: 'ok' },
      ] as unknown as Array<Record<string, unknown>>,
      [
        { key: 'a', header: 'A' },
        { key: 'b', header: 'B' },
        { key: 'c', header: 'C' },
      ]
    );
    expect(csv).toBe('A,B,C\n,,ok\n');
  });

  it('coerces non-string values via String()', () => {
    const csv = toCsv(
      [{ n: 42, b: true, f: 3.14 }],
      [
        { key: 'n', header: 'N' },
        { key: 'b', header: 'B' },
        { key: 'f', header: 'F' },
      ]
    );
    expect(csv).toBe('N,B,F\n42,true,3.14\n');
  });

  it('handles multiple rows and mixed escaping', () => {
    const csv = toCsv(
      [
        { name: 'Alpha', note: 'plain' },
        { name: 'Bravo, Inc.', note: 'has "quotes"' },
        { name: 'Gamma', note: 'line\nbreak' },
      ],
      [
        { key: 'name', header: 'Name' },
        { key: 'note', header: 'Note' },
      ]
    );
    expect(csv).toBe(
      'Name,Note\n' +
        'Alpha,plain\n' +
        '"Bravo, Inc.","has ""quotes"""\n' +
        'Gamma,"line\nbreak"\n'
    );
  });
});
