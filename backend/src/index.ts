import 'dotenv/config';
import { loadEnv } from './config/env.js';
import { createApp } from './app.js';
import { closePool, runMigrations, seedContacts } from './db/pool.js';

async function main(): Promise<void> {
  const env = loadEnv();
  await runMigrations(env);
  await seedContacts(env);

  const app = createApp(env);

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${env.PORT}`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down...`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch(async (err) => {
  console.error('Failed to start server:', err);
  await closePool();
  process.exit(1);
});
