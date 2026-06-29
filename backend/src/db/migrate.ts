import 'dotenv/config';
import { loadEnv } from '../config/env.js';
import { closePool, runMigrations, seedContacts } from './pool.js';

async function main(): Promise<void> {
  const env = loadEnv();
  await runMigrations(env);
  await seedContacts(env);
  await closePool();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
