/**
 * Convert a list of objects into a CSV string. Minimal implementation —
 * escapes double quotes, wraps any cell containing commas/quotes/newlines
 * in quotes, and coerces non-strings via String().
 */
export function toCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: { key: keyof T; header: string }[]
): string {
  const escape = (value: unknown): string => {
    if (value === null || value === undefined) return '';
    const s = value instanceof Date ? value.toISOString() : String(value);
    if (/[",\n\r]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const header = columns.map((c) => escape(c.header)).join(',');
  const body = rows
    .map((row) => columns.map((c) => escape(row[c.key])).join(','))
    .join('\n');

  return body ? `${header}\n${body}\n` : `${header}\n`;
}
