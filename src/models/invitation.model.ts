import type { InvitationStatus } from '../config/constants.js';

export interface IInvitation {
  senderId: string;
  recipientEmail: string;
  inviteCode: string;
  referralLink: string;
  status: InvitationStatus;
  message?: string;
  expiresAt: Date;
  sentAt: Date;
  acceptedAt?: Date;
  createdAt: Date;
}

export const InvitationModel = {
  modelName: 'Invitation',
  indexes: [
    { inviteCode: 1 },
    { expiresAt: 1, expireAfterSeconds: 0 },
    { senderId: 1, status: 1 },
  ],
} as const;
