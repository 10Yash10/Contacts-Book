import pg from 'pg';
import type { Env } from '../config/env.js';

const { Pool } = pg;

let pool: pg.Pool | null = null;

export function getPool(env: Env): pg.Pool {
  if (!pool) {
    pool = new Pool({
      connectionString: env.DATABASE_URL,
      ssl: env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
    });
  }
  return pool;
}

export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

export async function runMigrations(env: Env): Promise<void> {
  const db = getPool(env);

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contacts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL DEFAULT '',
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(30) NOT NULL DEFAULT '',
      company VARCHAR(200) NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      tags TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_contacts_user_id ON contacts(user_id);
    CREATE INDEX IF NOT EXISTS idx_contacts_email ON contacts(email);
    CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts(created_at);

    CREATE UNIQUE INDEX IF NOT EXISTS idx_contacts_email_unique ON contacts (LOWER(email));
  `);
}

const SEED_CONTACTS = [
  ['Sarah', 'Chen', 'sarah.chen@acme.com', '+1 (555) 234-5678', 'Acme Corp', 'Primary account manager for enterprise deals.', ['Client'], '2025-11-02T10:00:00.000Z'],
  ['Marcus', 'Rivera', 'marcus@supplyco.io', '+1 (555) 876-5432', 'SupplyCo', 'Handles vendor onboarding and logistics.', ['Vendor'], '2025-11-05T14:30:00.000Z'],
  ['Emily', 'Johnson', 'emily.j@gmail.com', '+1 (555) 111-2222', '', 'College friend — catch up quarterly.', ['Personal', 'Family'], '2025-11-08T09:15:00.000Z'],
  ['David', 'Okonkwo', 'david.okonkwo@techflow.dev', '+1 (555) 333-4444', 'TechFlow', 'Engineering lead on the API integration project.', ['Colleague', 'Client'], '2025-11-12T16:45:00.000Z'],
  ['Priya', 'Sharma', 'priya.sharma@designlab.co', '+1 (555) 555-6666', 'DesignLab', 'Freelance UX consultant.', ['Vendor', 'Colleague'], '2025-11-15T11:20:00.000Z'],
  ['James', 'Wilson', 'j.wilson@globalpartners.com', '+1 (555) 777-8888', 'Global Partners', 'Signed Q4 partnership agreement.', ['Client'], '2025-11-20T08:00:00.000Z'],
  ['Anna', 'Petrov', 'anna.petrov@startup.io', '+1 (555) 999-0000', 'Startup.io', 'Met at SaaS conference 2025.', ['Personal', 'Colleague'], '2025-11-25T13:10:00.000Z'],
  ['Michael', 'Brooks', 'mbrooks@family.net', '+1 (555) 123-4567', '', 'Brother — birthday in March.', ['Family', 'Personal'], '2025-12-01T07:30:00.000Z'],
];

export async function seedContacts(env: Env): Promise<void> {
  if (env.NODE_ENV === 'test') return;

  const db = getPool(env);
  const { rows } = await db.query<{ count: string }>('SELECT COUNT(*)::text AS count FROM contacts');
  if (Number(rows[0].count) > 0) return;

  for (const [firstName, lastName, email, phone, company, notes, tags, createdAt] of SEED_CONTACTS) {
    await db.query(
      `INSERT INTO contacts (first_name, last_name, email, phone, company, notes, tags, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)`,
      [firstName, lastName, email, phone, company, notes, tags, createdAt],
    );
  }

  console.log(`Seeded ${SEED_CONTACTS.length} sample contacts`);
}
