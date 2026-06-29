import bcrypt from 'bcrypt';
import type { Response, NextFunction } from 'express';
import type { Env } from '../config/env.js';
import { getPool } from '../db/pool.js';
import type { AuthRequest } from '../middleware/auth.js';
import { signToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import type { User } from '../types/index.js';
import { formatZodErrors, loginSchema, registerSchema } from '../validators/schemas.js';

const SALT_ROUNDS = 12;

function toPublicUser(user: User) {
  return { id: user.id, username: user.username, created_at: user.created_at };
}

export function createAuthController(env: Env) {
  const pool = getPool(env);

  return {
    register: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'Validation failed', formatZodErrors(parsed.error));
        }

        const { username, password } = parsed.data;
        const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

        const result = await pool.query<User>(
          `INSERT INTO users (username, password_hash)
           VALUES ($1, $2)
           RETURNING id, username, password_hash, created_at`,
          [username, passwordHash],
        );

        const user = result.rows[0];
        const token = signToken(env, { userId: user.id, username: user.username });

        res.status(201).json({
          user: toPublicUser(user),
          token,
        });
      } catch (err) {
        if (err instanceof Error && 'code' in err && (err as { code: string }).code === '23505') {
          next(new AppError(400, 'Username already taken'));
          return;
        }
        next(err);
      }
    },

    login: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'Validation failed', formatZodErrors(parsed.error));
        }

        const { username, password } = parsed.data;
        const result = await pool.query<User>(
          'SELECT id, username, password_hash, created_at FROM users WHERE username = $1',
          [username],
        );

        const user = result.rows[0];
        if (!user) {
          throw new AppError(401, 'Invalid username or password');
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
          throw new AppError(401, 'Invalid username or password');
        }

        const token = signToken(env, { userId: user.id, username: user.username });

        res.status(200).json({
          user: toPublicUser(user),
          token,
        });
      } catch (err) {
        next(err);
      }
    },
  };
}
