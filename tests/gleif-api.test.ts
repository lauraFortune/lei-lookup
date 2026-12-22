import { describe, expect, it } from 'vitest';

const API_URL = 'https://api.gleif.org/api/v1/lei-records';

// Ryanair DAC's LEI, used by the checks below
const RYANAIR_LEI = '635400WKFIPCHCKVW376';

// Only parts of the response these checks use
interface GleifRecord {
  attributes: {
    lei: string;
    entity: {
      legalName: { name: string };
      legalAddress: { country: string };
      creationDate: string | null;
    };
    registration: {
      status: string;
      nextRenewalDate: string;
    };
  };
}

interface GleifPage {
  data: GleifRecord[];
  meta: { pagination: { total: number } };
  links: { next?: string };
}

// Task 1: search by name or LEI; the table shows name, LEI, country, status and renewal date
describe('Search by company name or LEI', () => {

  // An LEI is unique -> expect exactly one record
  it('finds a record by LEI', async () => {
    const response = await fetch(`${API_URL}?filter[lei]=${RYANAIR_LEI}`);
    expect(response.status).toBe(200);

    const page = (await response.json()) as GleifPage;
    expect(page.data).toHaveLength(1);

    const record = page.data[0].attributes;
    expect(record.lei).toBe(RYANAIR_LEI);
    expect(record.entity.legalName.name).toBe('Ryanair DAC');
    expect(record.entity.legalAddress.country).toBe('IE');
    expect(record.registration.status).toBeTypeOf('string');
    expect(record.registration.nextRenewalDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  // A name can match several companies
  it('finds a record by legal name', async () => {
    const response = await fetch(`${API_URL}?filter[entity.legalName]=ryanair&page[size]=200`);
    expect(response.status).toBe(200);

    const page = (await response.json()) as GleifPage;
    const leis = page.data.map((record) => record.attributes.lei);
    expect(leis).toContain(RYANAIR_LEI);
  });
});

// Task 2: entities created in 2025 for one country (Ireland), saved to CSV
describe('Entities created in 2025', () => {
  it('filters by country and entity creation date range', async () => {
    const response = await fetch(
      `${API_URL}?filter[entity.legalAddress.country]=IE&filter[entity.creationDate]=20250101..20251231`,
    );
    expect(response.status).toBe(200);

    const page = (await response.json()) as GleifPage;
    expect(page.meta.pagination.total).toBeGreaterThan(0);
    for (const { attributes } of page.data) {
      expect(attributes.entity.legalAddress.country).toBe('IE');
      expect(attributes.entity.creationDate).toMatch(/^2025-/);
    }
  });
});

// Task 3: every Irish LEI record (about 39,000), saved to CSV
describe('All Irish records', () => {
  // Page numbers stop at 10,000 results, so the export can't use them
  it('refuses page numbers past 10,000 results and mentions a cursor', async () => {
    // Page 51 × 200 per page = result 10,001 onwards, just past the limit
    const response = await fetch(`${API_URL}?filter[entity.legalAddress.country]=IE&page[size]=200&page[number]=51`);
    expect(response.status).toBe(400);
    expect(await response.text()).toMatch(/cursor/i);
  });

  // A cursor has no limit: * starts at the beginning, links.next continues
  it('pages with a cursor and returns a next link', async () => {
    const response = await fetch(`${API_URL}?filter[entity.legalAddress.country]=IE&page[size]=10&page[cursor]=*`);
    expect(response.status).toBe(200);

    const page = (await response.json()) as GleifPage;
    expect(page.data).toHaveLength(10);
    expect(page.links.next).toContain('cursor');
  });
});
