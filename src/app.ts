import express from 'express';
import searchRouter from './routes/search.ts';
import { errorHandler, unknownEndpoint } from './utils/middleware.ts';

/** The Express app. index.ts starts it; keeping them apart lets tests use the app directly. */
const app = express();

// Serves the search page
app.use(express.static('public'));

app.use('/api/search', searchRouter);

// These two must come last, after every route
app.use(unknownEndpoint);
app.use(errorHandler);

export default app;
