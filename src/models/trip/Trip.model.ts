import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';
import { constants } from '../../config/constants.js';
import { geoLineStringSchema, geoPointSchema } from '../shared/geo.schema.js';

const tripTimelineEntrySchema = new Schema(
  {
    label: { type: String, required: true, trim: true },
    timestamp: { type: Date, required: true },
    location: { type: geoPointSchema },
  },
  { _id: false },
);

const tripSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    transport_type: {
      type: String,
      enum: constants.TRANSPORT_TYPES,
      required: true,
      index: true,
    },
    route: { type: geoLineStringSchema },
    start_location: { type: geoPointSchema },
    end_location: { type: geoPointSchema },
    distance_km: { type: Number, default: 0, min: 0 },
    duration_seconds: { type: Number, default: 0, min: 0 },
    avg_speed_kmh: { type: Number, min: 0 },
    max_speed_kmh: { type: Number, min: 0 },
    calories_burned: { type: Number, min: 0 },
    weather: { type: Schema.Types.Mixed },
    tags: { type: [String], default: [], index: true },
    notes: { type: String, trim: true },
    is_favorite: { type: Boolean, default: false },
    is_shared: { type: Boolean, default: false },
    shared_with: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    timeline: { type: [tripTimelineEntrySchema], default: [] },
    started_at: { type: Date, required: true, index: true },
    ended_at: { type: Date },
  },
  {
    timestamps: true,
    collection: 'trips',
  },
);

tripSchema.index({ user_id: 1, started_at: -1 });
tripSchema.index({ user_id: 1, transport_type: 1 });
tripSchema.index({ title: 'text', description: 'text' });
tripSchema.index({ route: '2dsphere' });
tripSchema.index({ start_location: '2dsphere' });
tripSchema.index({ end_location: '2dsphere' });

export type ITrip = HydratedDocument<InferSchemaType<typeof tripSchema>>;
export type TripTimelineEntry = InferSchemaType<typeof tripTimelineEntrySchema>;

export const Trip: Model<ITrip> =
  (mongoose.models.Trip as Model<ITrip> | undefined) ??
  mongoose.model<ITrip>('Trip', tripSchema);
