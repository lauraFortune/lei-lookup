// Task 2: Irish entities created in 2025, saved to CSV
// Run with: npm run export:2025   (about 11 requests, 20 seconds)
import { exportToCsv } from '../services/csvExport.ts';
import { toLeiSummary } from '../services/gleif.ts';
import type { CsvRow, GleifRecord } from '../types.ts';

// The search table's five fields, plus the date the entity was created
const toRow = (record: GleifRecord): CsvRow => {
  const summary = toLeiSummary(record);
  return {
    'LEI': summary.lei,
    'Legal Name': summary.legalName,
    'Country': summary.country,
    'Entity Creation Date': record.attributes.entity.creationDate?.slice(0, 10) || null,
    'Registration Status': summary.registrationStatus,
    'Next Renewal Date': summary.nextRenewalDate,
  };
};

// The range end means 00:00 on 31 December, so anything created later that day is missed (a known small gap)
const saved = await exportToCsv(
  {
    'filter[entity.legalAddress.country]': 'IE',
    'filter[entity.creationDate]': '20250101..20251231',
  },
  'output/ie-entities-created-2025.csv',
  toRow,
);
console.log(`Done: ${saved} records saved to output/ie-entities-created-2025.csv`);
