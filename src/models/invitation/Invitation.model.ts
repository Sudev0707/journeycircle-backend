import mongoose, { Schema, type HydratedDocument, type InferSchemaType, type Model } from 'mongoose';
import { constants } from '../../config/constants.js';

const invitationSchema = new Schema(
  {
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    recipient_email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    invite_code: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    referral_link: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: constants.INVITATION_STATUS,
      required: true,
    },
    message: { type: String, trim: true },
    expires_at: { type: Date, required: true },
    sent_at: { type: Date, required: true },
    accepted_at: { type: Date },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: 'invitations',
  },
);

invitationSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });
invitationSchema.index({ sender_id: 1, status: 1 });

export type IInvitation = HydratedDocument<InferSchemaType<typeof invitationSchema>>;

export const Invitation: Model<IInvitation> =
  (mongoose.models.Invitation as Model<IInvitation> | undefined) ??
  mongoose.model<IInvitation>('Invitation', invitationSchema);
