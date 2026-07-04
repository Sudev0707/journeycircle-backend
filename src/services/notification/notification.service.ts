export const notificationService = {
  list: async (_userId: string, _page: number, _limit: number) => { throw new Error('Not implemented'); },
  markRead: async (_userId: string, _notificationId: string) => { throw new Error('Not implemented'); },
  markAllRead: async (_userId: string) => { throw new Error('Not implemented'); },
  delete: async (_userId: string, _notificationId: string) => { throw new Error('Not implemented'); },
  create: async (_payload: unknown) => { throw new Error('Not implemented'); },
};
