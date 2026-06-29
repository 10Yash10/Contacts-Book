import { Router } from 'express';
import type { Env } from '../config/env.js';
import { createAuthController } from '../controllers/auth.controller.js';
import { createContactsController } from '../controllers/contacts.controller.js';
import { createAuthMiddleware } from '../middleware/auth.js';

export function createAuthRouter(env: Env): Router {
  const router = Router();
  const controller = createAuthController(env);

  router.post('/register', controller.register);
  router.post('/login', controller.login);

  return router;
}

export function createContactsRouter(env: Env): Router {
  const router = Router();
  const controller = createContactsController(env);
  const authenticate = createAuthMiddleware(env);

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', authenticate, controller.create);
  router.put('/:id', authenticate, controller.update);
  router.delete('/:id', authenticate, controller.remove);

  return router;
}
