import { Request, Response, NextFunction } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { Env } from '../config/env.js';
import type { JwtPayload } from '../types/index.js';
import { AppError } from './errorHandler.js';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export function createAuthMiddleware(env: Env) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      next(new AppError(401, 'Authentication required'));
      return;
    }

    const token = header.slice(7);
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
      req.user = payload;
      next();
    } catch {
      next(new AppError(401, 'Invalid or expired token'));
    }
  };
}

export function signToken(env: Env, payload: JwtPayload): string {
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign(payload, env.JWT_SECRET, options);
}
