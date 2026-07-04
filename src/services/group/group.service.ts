export const groupService = {
  create: async (_userId: string, _data: unknown) => { throw new Error('Not implemented'); },
  list: async (_userId: string) => { throw new Error('Not implemented'); },
  getById: async (_userId: string, _groupId: string) => { throw new Error('Not implemented'); },
  update: async (_userId: string, _groupId: string, _data: unknown) => { throw new Error('Not implemented'); },
  delete: async (_userId: string, _groupId: string) => { throw new Error('Not implemented'); },
  addMember: async (_userId: string, _groupId: string, _memberEmail: string) => { throw new Error('Not implemented'); },
  removeMember: async (_userId: string, _groupId: string, _memberUserId: string) => { throw new Error('Not implemented'); },
  startLocationShare: async (_userId: string, _groupId: string, _durationSeconds: number) => { throw new Error('Not implemented'); },
  stopLocationShare: async (_userId: string, _groupId: string) => { throw new Error('Not implemented'); },
};
