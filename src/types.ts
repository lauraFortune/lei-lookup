// ---- In: what GLEIF sends us ----

/**
 * The parts of a GLEIF record the app uses.
 * GLEIF often leaves fields out or sets them to null, so those are optional.
 */
export interface GleifRecord {
  attributes: {
    lei: string;
    entity: {
      legalName?: { name?: string | null } | null;
      legalAddress?: { country?: string | null } | null;
      creationDate?: string | null;
    };
    registration: {
      status?: string | null;
      nextRenewalDate?: string | null;
    };
  };
}

/** One page of results from GLEIF's /lei-records. */
export interface GleifPage {
  data: GleifRecord[];
  meta?: { pagination?: { total?: number } };
  links?: { next?: string | null };
}

// ---- Out: what the app sends/outputs ----

/** One row of the search table: the five fields Task 1 asks for. */
export interface LeiSummary {
  legalName: string | null;
  lei: string;
  country: string | null;
  registrationStatus: string | null;
  nextRenewalDate: string | null;
}

/** What /api/search sends to the browser. */
export interface SearchResult {
  total: number;
  results: LeiSummary[];
}

/** One row of a CSV file: column name -> cell text (null means an empty cell). */
export type CsvRow = Record<string, string | null>;
