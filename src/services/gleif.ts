import { BASE_URL } from '../utils/config.ts';
import type { GleifPage, GleifRecord, LeiSummary, SearchResult } from '../types.ts';

const API_URL = `${BASE_URL}/lei-records`;
const SEARCH_PAGE_SIZE = 20;

/** Searches GLEIF by LEI (Task 1). Used by the /api/search route. */
export const searchByLei = (lei: string): Promise<SearchResult> => search('lei', lei);

/** Searches GLEIF by company name (Task 1). Used by the /api/search route. */
export const searchByName = (name: string): Promise<SearchResult> => search('entity.legalName', name);

// Searches GLEIF with one filter, e.g. filter[lei]=635400WKFIPCHCKVW376
const search = async (field: string, value: string): Promise<SearchResult> => {
  const params = new URLSearchParams({ [`filter[${field}]`]: value, 'page[size]': String(SEARCH_PAGE_SIZE) });
  const page = await fetchPage(`${API_URL}?${params}`);
  return {
    total: page.meta?.pagination?.total ?? page.data.length,
    results: page.data.map(toLeiSummary),
  };
};

/**
 * Gets one page of results from GLEIF. Gives up after 10 seconds.
 * Anything that goes wrong is thrown as a GleifError.
 */
export const fetchPage = async (url: string): Promise<GleifPage> => {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) }).catch(() => {
    throw new GleifError('Could not reach GLEIF (timeout or network problem)');
  });

  // 429 means we've hit GLEIF's limit of 60 requests a minute
  if (response.status === 429) {
    throw new GleifError('GLEIF says too many requests (429): wait a minute and try again');
  }
  if (!response.ok) {
    throw new GleifError(`GLEIF returned an error (${response.status})`);
  }
  return (await response.json()) as GleifPage;
};

/**
 * Turns a GLEIF record into a table row.
 * GLEIF often leaves fields out, so missing values become null.
 */
export const toLeiSummary = ({ attributes }: GleifRecord): LeiSummary => ({
  legalName: attributes.entity.legalName?.name || null,
  lei: attributes.lei,
  country: attributes.entity.legalAddress?.country || null,
  registrationStatus: attributes.registration.status || null,
  nextRenewalDate: dateOnly(attributes.registration.nextRenewalDate),
});

// GLEIF dates look like '2027-04-18T03:05:30Z'; the first 10 characters are the date
const dateOnly = (value?: string | null): string | null => (value ? value.slice(0, 10) : null);

/** Used for anything that goes wrong talking to GLEIF, so the app can show a "try again later" message. */
export class GleifError extends Error {}
