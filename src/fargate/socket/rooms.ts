export const SOCKET_ROOMS = {
  user: (userId: string) => `user:${userId}`,
  partner: (userId: string, partnerId: string) => `partner:${userId}:${partnerId}`,
  group: (groupId: string) => `group:${groupId}`,
} as const;
