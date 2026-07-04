import { connectDatabase, disconnectDatabase } from '../src/infrastructure/database/connection.js';
import { logger } from '../src/lib/logger/index.js';

async function main(): Promise<void> {
  await connectDatabase();
  logger.info('Seed script placeholder — add demo users/trips for development');
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
