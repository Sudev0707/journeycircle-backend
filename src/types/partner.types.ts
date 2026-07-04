import type { PartnerStatus } from '../config/constants.js';
import type { GeoJsonPoint } from './trip.types.js';

export interface PartnerSummary {
  id: string;
  partnerId: string;
  displayName: string;
  status: PartnerStatus;
  shareLocation: boolean;
  shareTrips: boolean;
  lastSharedAt?: Date;
  lastSharedLocation?: GeoJsonPoint;
}

export interface ReferralInvite {
  inviteCode: string;
  referralLink: string;
  expiresAt: Date;
}
