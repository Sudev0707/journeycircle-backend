import {
  Group,
  Invitation,
  Notification,
  Partner,
  Trip,
  User,
  Waypoint,
} from '../src/models/index.js';
import { connectDatabase, disconnectDatabase } from '../src/infrastructure/database/connection.js';
import { logger } from '../src/lib/logger/index.js';

const models = [User, Trip, Waypoint, Partner, Invitation, Group, Notification];

async function main(): Promise<void> {
  await connectDatabase();
  for (const model of models) {
    await model.createIndexes();
    logger.info('Indexes ensured', { model: model.modelName });
  }
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
