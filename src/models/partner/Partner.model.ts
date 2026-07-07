import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';
import { constants } from '../../config/constants.js';
import { geoPointSchema } from '../shared/geo.schema.js';

const partnerSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    partner_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: constants.PARTNER_STATUS,
      required: true,
    },
    share_location: { type: Boolean, default: false },
    share_trips: { type: Boolean, default: false },
    share_activity: { type: Boolean, default: false },
    sharing_started_at: { type: Date },
    sharing_expires_at: { type: Date },
    last_shared_location: { type: geoPointSchema },
    last_shared_at: { type: Date },
  },
  {
    timestamps: true,
    collection: 'partners',
  },
);

partnerSchema.index({ user_id: 1, partner_id: 1 }, { unique: true });

export type IPartner = HydratedDocument<InferSchemaType<typeof partnerSchema>>;

export const Partner: Model<IPartner> =
  (mongoose.models.Partner as Model<IPartner> | undefined) ??
  mongoose.model<IPartner>('Partner', partnerSchema);
