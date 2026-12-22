
/** Falls back to localhost port 3001 */
export const PORT = Number(process.env.PORT) || 3001;

/** GLEIF's API is public and needs no key. */
export const BASE_URL = 'https://api.gleif.org/api/v1';
