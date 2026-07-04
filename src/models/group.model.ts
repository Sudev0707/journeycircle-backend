export type GroupRole = 'admin' | 'member';

export interface GroupMember {
  userId: string;
  role: GroupRole;
  joinedAt: Date;
}

export interface IGroup {
  name: string;
  description?: string;
  createdBy: string;
  members: GroupMember[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const GroupModel = {
  modelName: 'Group',
  indexes: [{ 'members.userId': 1 }],
} as const;
