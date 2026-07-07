import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';

const groupMemberSchema = new Schema(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member',
    },
    joined_at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const groupSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: { type: [groupMemberSchema], default: [] },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'groups',
  },
);

groupSchema.index({ 'members.user_id': 1 });

export type IGroup = HydratedDocument<InferSchemaType<typeof groupSchema>>;
export type GroupMember = InferSchemaType<typeof groupMemberSchema>;
export type GroupRole = GroupMember['role'];

export const Group: Model<IGroup> =
  (mongoose.models.Group as Model<IGroup> | undefined) ??
  mongoose.model<IGroup>('Group', groupSchema);
