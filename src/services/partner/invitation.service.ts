export const invitationService = {
  send: async (_senderId: string, _email: string, _message?: string) => { throw new Error('Not implemented'); },
  listPending: async (_userId: string) => { throw new Error('Not implemented'); },
  acceptByCode: async (_userId: string, _code: string) => { throw new Error('Not implemented'); },
  generateReferralLink: (code: string) => `https://journeycircle.app/join/${code}`,
};
