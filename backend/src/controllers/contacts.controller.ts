import type { Response, NextFunction } from 'express';
import type { Env } from '../config/env.js';
import { getPool } from '../db/pool.js';
import type { AuthRequest } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import type { Contact } from '../types/index.js';
import { contactSchema, contactUpdateSchema, formatZodErrors } from '../validators/schemas.js';

function mapContact(row: Contact) {
  return {
    id: row.id,
    first_name: row.first_name,
    last_name: row.last_name,
    email: row.email,
    phone: row.phone,
    company: row.company,
    notes: row.notes,
    tags: row.tags,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function assertUniqueEmail(
  pool: ReturnType<typeof getPool>,
  email: string,
  excludeId?: number,
): Promise<void> {
  const params: unknown[] = [email.toLowerCase()];
  let query = 'SELECT id FROM contacts WHERE LOWER(email) = $1';
  if (excludeId !== undefined) {
    query += ' AND id != $2';
    params.push(excludeId);
  }
  const existing = await pool.query(query, params);
  if (existing.rows.length > 0) {
    throw new AppError(400, 'A contact with this email already exists');
  }
}

export function createContactsController(env: Env) {
  const pool = getPool(env);

  return {
    list: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const { sort = 'created_at', order = 'desc', tag, search } = req.query;

        const allowedSort = ['created_at', 'first_name', 'email'];
        const sortField = allowedSort.includes(String(sort)) ? String(sort) : 'created_at';
        const sortOrder = String(order).toLowerCase() === 'asc' ? 'ASC' : 'DESC';

        const conditions: string[] = [];
        const params: unknown[] = [];
        let paramIndex = 1;

        if (search && String(search).trim()) {
          conditions.push(
            `(first_name ILIKE $${paramIndex} OR last_name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR company ILIKE $${paramIndex})`,
          );
          params.push(`%${String(search).trim()}%`);
          paramIndex++;
        }

        if (tag && String(tag).trim()) {
          conditions.push(`$${paramIndex} = ANY(tags)`);
          params.push(String(tag).trim());
          paramIndex++;
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

        const result = await pool.query<Contact>(
          `SELECT * FROM contacts ${whereClause} ORDER BY ${sortField} ${sortOrder}`,
          params,
        );

        res.status(200).json({ data: result.rows.map(mapContact), total: result.rows.length });
      } catch (err) {
        next(err);
      }
    },

    getById: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
          throw new AppError(400, 'Invalid contact ID');
        }

        const result = await pool.query<Contact>('SELECT * FROM contacts WHERE id = $1', [id]);
        const contact = result.rows[0];

        if (!contact) {
          throw new AppError(404, 'Contact not found');
        }

        res.status(200).json(mapContact(contact));
      } catch (err) {
        next(err);
      }
    },

    create: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const parsed = contactSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'Validation failed', formatZodErrors(parsed.error));
        }

        const data = parsed.data;
        const userId = req.user?.userId ?? null;

        await assertUniqueEmail(pool, data.email);

        const result = await pool.query<Contact>(
          `INSERT INTO contacts (user_id, first_name, last_name, email, phone, company, notes, tags)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           RETURNING *`,
          [
            userId,
            data.first_name,
            data.last_name ?? '',
            data.email,
            data.phone ?? '',
            data.company ?? '',
            data.notes ?? '',
            data.tags ?? [],
          ],
        );

        res.status(201).json(mapContact(result.rows[0]));
      } catch (err) {
        if (err instanceof Error && 'code' in err && (err as { code: string }).code === '23505') {
          next(new AppError(400, 'A contact with this email already exists'));
          return;
        }
        next(err);
      }
    },

    update: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
          throw new AppError(400, 'Invalid contact ID');
        }

        const parsed = contactUpdateSchema.safeParse(req.body);
        if (!parsed.success) {
          throw new AppError(400, 'Validation failed', formatZodErrors(parsed.error));
        }

        const existing = await pool.query<Contact>('SELECT * FROM contacts WHERE id = $1', [id]);
        if (!existing.rows[0]) {
          throw new AppError(404, 'Contact not found');
        }

        const data = parsed.data;

        if (data.email) {
          await assertUniqueEmail(pool, data.email, id);
        }

        const fields: string[] = [];
        const values: unknown[] = [];
        let paramIndex = 1;

        for (const [key, value] of Object.entries(data)) {
          fields.push(`${key} = $${paramIndex}`);
          values.push(value);
          paramIndex++;
        }

        fields.push(`updated_at = NOW()`);
        values.push(id);

        const result = await pool.query<Contact>(
          `UPDATE contacts SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
          values,
        );

        res.status(200).json(mapContact(result.rows[0]));
      } catch (err) {
        if (err instanceof Error && 'code' in err && (err as { code: string }).code === '23505') {
          next(new AppError(400, 'A contact with this email already exists'));
          return;
        }
        next(err);
      }
    },

    remove: async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
      try {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
          throw new AppError(400, 'Invalid contact ID');
        }

        const result = await pool.query('DELETE FROM contacts WHERE id = $1 RETURNING id', [id]);
        if (!result.rows[0]) {
          throw new AppError(404, 'Contact not found');
        }

        res.status(200).json({ message: 'Contact deleted successfully' });
      } catch (err) {
        next(err);
      }
    },
  };
}
