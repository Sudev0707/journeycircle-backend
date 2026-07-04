import { TripModel, WaypointModel, PartnerModel, InvitationModel, NotificationModel, GroupModel } from '../src/models/index.js';
import { connectDatabase, disconnectDatabase } from '../src/infrastructure/database/connection.js';
import { logger } from '../src/lib/logger/index.js';

const models = [TripModel, WaypointModel, PartnerModel, InvitationModel, NotificationModel, GroupModel];

async function main(): Promise<void> {
  await connectDatabase();
  for (const model of models) {
    logger.info('Ensure indexes', { model: model.modelName, indexes: model.indexes });
    // await Model.createIndexes() when Mongoose schemas are implemented
  }
  await disconnectDatabase();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
