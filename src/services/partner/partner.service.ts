export const partnerService = {
  list: async (_userId: string, _status?: string) => { throw new Error('Not implemented'); },
  getById: async (_userId: string, _partnerId: string) => { throw new Error('Not implemented'); },
  remove: async (_userId: string, _partnerId: string) => { throw new Error('Not implemented'); },
  toggleShare: async (_userId: string, _partnerId: string, _settings: unknown) => { throw new Error('Not implemented'); },
  nearby: async (_userId: string, _lat: number, _lng: number, _radiusKm: number) => { throw new Error('Not implemented'); },
  accept: async (_userId: string, _requestId: string) => { throw new Error('Not implemented'); },
  reject: async (_userId: string, _requestId: string) => { throw new Error('Not implemented'); },
};
