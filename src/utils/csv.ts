/** Excel only reads a CSV as UTF-8 if the file starts with this invisible marker. */
export const BYTE_ORDER_MARK = '\uFEFF';

// Quotes a value that contains a comma, quote or line break (doubling any quotes inside).
// null becomes an empty cell.
const toCsvField = (value: string | null): string => {
  if (value === null) {
    return '';
  }
  if (!/[",\r\n]/.test(value)) {
    return value;
  }
  return `"${value.replaceAll('"', '""')}"`;
};

/** Turns one row of values into one line of CSV text. */
export const toCsvLine = (values: (string | null)[]): string => values.map(toCsvField).join(',') + '\r\n';
