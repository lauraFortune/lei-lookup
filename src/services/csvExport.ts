import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { BASE_URL } from '../utils/config.ts';
import { BYTE_ORDER_MARK, toCsvLine } from '../utils/csv.ts';
import { fetchPage } from './gleif.ts';
import type { CsvRow, GleifRecord } from '../types.ts';

const PAGE_SIZE = 200; // the most GLEIF allows per page
const PAUSE_MS = 1500; // GLEIF allows 60 requests a minute; one every 1.5 s keeps us at 40

/**
 * Downloads every record matching the filters and writes them to a CSV file, one row per record.
 * Pages through with a cursor, because page numbers stop working after 10,000 results.
 * Returns how many records were saved.
 */
export const exportToCsv = async (
  filters: Record<string, string>,
  outputPath: string,
  toRow: (record: GleifRecord) => CsvRow,
): Promise<number> => {
  const params = new URLSearchParams({ ...filters, 'page[size]': String(PAGE_SIZE), 'page[cursor]': '*' });
  let url: string | null = `${BASE_URL}/lei-records?${params}`;
  let columns: string[] = [];
  let saved = 0;
  let total = 0;

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, BYTE_ORDER_MARK);

  while (url) {
    await sleep(PAUSE_MS);
    const page = await fetchPage(url);
    total = page.meta?.pagination?.total ?? total;

    // The last page still has a "next" link, which returns an empty page
    if (page.data.length === 0) {
      break;
    }

    const rows = page.data.map(toRow);
    if (columns.length === 0) {
      columns = Object.keys(rows[0]);
      await appendFile(outputPath, toCsvLine(columns));
    }
    await appendFile(outputPath, rows.map((row) => toCsvLine(columns.map((column) => row[column] ?? null))).join(''));

    saved += rows.length;
    console.log(`${saved} of ${total} records saved`);
    url = page.links?.next ?? null;
  }

  if (saved !== total) {
    throw new Error(`Export incomplete: GLEIF reported ${total} records but ${saved} were saved`);
  }
  return saved;
};
