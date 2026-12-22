import express from 'express';
import { searchByLei, searchByName } from '../services/gleif.ts';

/** Handles GET /api/search?q=<company name or LEI> */
const router = express.Router();

// An LEI is 20 letters or digits, e.g. 635400WKFIPCHCKVW376
const looksLikeLei = (text: string): boolean => /^[A-Z0-9]{20}$/.test(text);

router.get('/', async (request, response) => {
  const query = typeof request.query.q === 'string' ? request.query.q.trim() : '';

  // At least 2 characters, so a stray letter doesn't trigger a GLEIF request
  if (query.length < 2) {
    response.status(400).json({ error: 'Enter a company name or LEI (at least 2 characters).' });
    return;
  }

  // LEIs are in capitals -> normalise so lowercase matches
  const lei = query.toUpperCase();
  const result = looksLikeLei(lei) ? await searchByLei(lei) : await searchByName(query);
  response.json(result);
});

export default router;