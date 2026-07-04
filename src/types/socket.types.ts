import type { GeoJsonPoint } from './trip.types.js';

export interface LocationUpdatePayload {
  lat: number;
  lng: number;
  speed?: number;
  accuracy?: number;
  timestamp: number;
}

export interface ShareLocationPayload {
  partnerId: string;
  durationSeconds: number;
}

export interface GroupSharePayload {
  groupId: string;
  durationSeconds: number;
}

export interface PartnerLocationEvent {
  userId: string;
  location: GeoJsonPoint;
  speed?: number;
  timestamp: number;
}

export const SOCKET_EVENTS = {
  CLIENT: {
    TRACK_START: 'track:start',
    TRACK_LOCATION: 'track:location',
    TRACK_PAUSE: 'track:pause',
    TRACK_RESUME: 'track:resume',
    TRACK_STOP: 'track:stop',
    SHARE_START: 'share:start',
    SHARE_STOP: 'share:stop',
    SHARE_GROUP: 'share:group',
    SHARE_GROUP_STOP: 'share:group:stop',
    LOCATION_REQUEST: 'location:request',
  },
  SERVER: {
    TRACK_ACK: 'track:ack',
    PARTNER_LOCATION: 'partner:location',
    PARTNER_STARTED: 'partner:started',
    PARTNER_STOPPED: 'partner:stopped',
    GROUP_LOCATION: 'group:location',
    TRIP_SHARED: 'trip:shared',
    NOTIFICATION_PUSH: 'notification:push',
  },
} as const;
