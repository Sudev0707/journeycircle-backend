import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';

const userSettingsSchema = new Schema(
  {
    daily_goal_km: { type: Number, default: 15, min: 0 },
    weekly_goal_km: { type: Number, default: 80, min: 0 },
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system',
    },
    units: {
      type: String,
      enum: ['metric', 'imperial'],
      default: 'metric',
    },
    background_tracking: { type: Boolean, default: true },
    push_notifications: { type: Boolean, default: true },
  },
  { _id: false },
);

const userStatsSchema = new Schema(
  {
    total_distance_km: { type: Number, default: 0, min: 0 },
    total_trips: { type: Number, default: 0, min: 0 },
    current_streak_days: { type: Number, default: 0, min: 0 },
    best_streak_days: { type: Number, default: 0, min: 0 },
  },
  { _id: false },
);

const oauthProviderSchema = new Schema(
  {
    provider: { type: String, enum: ['google', 'apple'], required: true },
    provider_id: { type: String, required: true },
  },
  { _id: false },
);

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      // index: true,
      lowercase: true,
      trim: true,
    },
    password_hash: {
      type: String,
      required: true,
      select: false,
    },
    display_name: {
      type: String,
      required: true,
      trim: true,
    },
    avatar_url: {
      type: String,
      trim: true,
    },
    is_verified: {
      type: Boolean,
      default: false,
    },
    settings: {
      type: userSettingsSchema,
      default: () => ({}),
    },
    stats: {
      type: userStatsSchema,
      default: () => ({}),
    },
    oauth_providers: {
      type: [oauthProviderSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    collection: 'users',
  },
);

export type IUser = HydratedDocument<InferSchemaType<typeof userSchema>>;

export type UserSettings = InferSchemaType<typeof userSettingsSchema>;
export type UserStats = InferSchemaType<typeof userStatsSchema>;
export type OAuthProvider = InferSchemaType<typeof oauthProviderSchema>;

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>('User', userSchema);
