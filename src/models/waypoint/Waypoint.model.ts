import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';
import { geoPointSchema } from '../shared/geo.schema.js';

const waypointSchema = new Schema(
  {
    trip_id: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
      index: true,
    },
    location: { type: geoPointSchema, required: true },
    altitude: { type: Number },
    speed_kmh: { type: Number, min: 0 },
    accuracy_m: { type: Number, min: 0 },
    timestamp: { type: Date, required: true, index: true },
  },
  {
    collection: 'waypoints',
  },
);

waypointSchema.index({ trip_id: 1, timestamp: 1 });
waypointSchema.index({ location: '2dsphere' });

export type IWaypoint = HydratedDocument<InferSchemaType<typeof waypointSchema>>;

export const Waypoint: Model<IWaypoint> =
  (mongoose.models.Waypoint as Model<IWaypoint> | undefined) ??
  mongoose.model<IWaypoint>('Waypoint', waypointSchema);
