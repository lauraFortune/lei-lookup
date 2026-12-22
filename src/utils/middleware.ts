import type { ErrorRequestHandler, Request, Response } from 'express';
import { GleifError } from '../services/gleif.ts';

/** Sends a 404 for any URL the app doesn't have. */
export const unknownEndpoint = (_request: Request, response: Response): void => {
  response.status(404).json({ error: 'unknown endpoint' });
};

/** Last stop for errors: users get a short message, the details go to the server log */
export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  console.error(error);

  if (error instanceof GleifError) {
    response.status(502).json({ error: 'Could not get data from GLEIF right now. Please try again in a minute.' });
    return;
  }
  response.status(500).json({ error: 'Something went wrong on our side.' });
};
