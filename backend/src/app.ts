import express from 'express';
import cors from 'cors';
import type { Env } from './config/env.js';
import { createAuthRouter, createContactsRouter } from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp(env: Env): express.Application {
  const app = express();

  const corsOrigin = env.CORS_ORIGIN
    ? env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];

  app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/auth', createAuthRouter(env));
  app.use('/contacts', createContactsRouter(env));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
