import type { PartnerStatus } from '../config/constants.js';
import type { GeoJsonPoint } from '../types/trip.types.js';

export interface IPartner {
  userId: string;
  partnerId: string;
  status: PartnerStatus;
  shareLocation: boolean;
  shareTrips: boolean;
  shareActivity: boolean;
  sharingStartedAt?: Date;
  sharingExpiresAt?: Date;
  lastSharedLocation?: GeoJsonPoint;
  lastSharedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const PartnerModel = {
  modelName: 'Partner',
  indexes: [{ userId: 1, partnerId: 1, unique: true }],
} as const;
