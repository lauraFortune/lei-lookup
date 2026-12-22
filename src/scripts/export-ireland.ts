// Task 3: every LEI record registered in Ireland, with all its fields, saved to CSV
// Run with: npm run export:ireland   (about 196 requests, roughly 5 minutes)
import { exportToCsv } from '../services/csvExport.ts';
import type { CsvRow, GleifRecord } from '../types.ts';

// Adds every field of a nested object to the row, with dotted column names
// such as entity.legalAddress.city. Lists are kept as JSON text.
const addFields = (row: CsvRow, prefix: string, value: unknown): void => {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      addFields(row, prefix ? `${prefix}.${key}` : key, child);
    }
  } else if (value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
    row[prefix] = null;
  } else {
    row[prefix] = typeof value === 'string' ? value : JSON.stringify(value);
  }
};

// One record -> one row with every field GLEIF sends ("the complete dataset")
const toRow = (record: GleifRecord): CsvRow => {
  const row: CsvRow = {};
  addFields(row, '', record.attributes);
  return row;
};

const saved = await exportToCsv(
  { 'filter[entity.legalAddress.country]': 'IE' },
  'output/ireland-all-lei-records.csv',
  toRow,
);
console.log(`Done: ${saved} records saved to output/ireland-all-lei-records.csv`);
