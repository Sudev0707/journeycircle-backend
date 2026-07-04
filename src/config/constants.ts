export const constants = {
  API_PREFIX: '/api/v1',
  DEFAULT_PAGE_LIMIT: 20,
  MAX_PAGE_LIMIT: 100,
  REFERRAL_CODE_PREFIX: 'JC',
  INVITATION_TTL_DAYS: 7,
  LOCATION_CACHE_TTL_SECONDS: 30,
  NEARBY_PARTNERS_DEFAULT_KM: 10,
  TRANSPORT_TYPES: [
    'walking',
    'running',
    'cycling',
    'driving',
    'metro',
    'bus',
    'train',
    'other',
  ] as const,
  PARTNER_STATUS: ['pending', 'accepted', 'blocked'] as const,
  INVITATION_STATUS: ['sent', 'opened', 'accepted', 'expired'] as const,
  NOTIFICATION_TYPES: [
    'partner_request',
    'partner_accepted',
    'trip_shared',
    'location_shared',
    'achievement',
  ] as const,
  SHARING_DURATIONS_SECONDS: [
    15 * 60,
    30 * 60,
    60 * 60,
    8 * 60 * 60,
  ] as const,
} as const;

export type TransportType = (typeof constants.TRANSPORT_TYPES)[number];
export type PartnerStatus = (typeof constants.PARTNER_STATUS)[number];
export type InvitationStatus = (typeof constants.INVITATION_STATUS)[number];
export type NotificationType = (typeof constants.NOTIFICATION_TYPES)[number];
