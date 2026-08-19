/**
 * Groups, group expenses (splits) and settlements - the bill-splitting layer.
 * Unlike personal expenses/budgets, these have no localStorage precedent to
 * migrate from; the shapes here mirror the backend directly.
 */
import { api } from '../lib/apiClient';

export interface GroupMember {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export interface ApiGroup {
  _id: string;
  name: string;
  description?: string;
  createdBy: GroupMember | string;
  members: GroupMember[];
  createdAt: string;
}

export type SplitType = 'EQUAL' | 'CUSTOM';

export interface ExpenseSplit {
  user: GroupMember | string;
  amount: number;
}

export interface ApiGroupExpense {
  _id: string;
  group: string;
  description: string;
  amount: number;
  paidBy: GroupMember;
  createdBy: GroupMember;
  date: string;
  splitType: SplitType;
  splits: { user: GroupMember; amount: number }[];
  notes?: string;
}

export interface ApiSettlement {
  _id: string;
  group: string;
  from: GroupMember;
  to: GroupMember;
  amount: number;
  date: string;
  notes?: string;
}

export interface MemberBalance {
  user: GroupMember;
  netAmount: number;
}

export interface SuggestedSettlement {
  from: GroupMember;
  to: GroupMember;
  amount: number;
}

export interface GroupBalances {
  balances: MemberBalance[];
  suggestedSettlements: SuggestedSettlement[];
}

// ---- Groups ----

export const fetchGroups = () => api.get<ApiGroup[]>('/groups');

export const fetchGroup = (id: string) => api.get<ApiGroup>(`/groups/${id}`);

export const createGroup = (input: { name: string; description?: string }) =>
  api.post<ApiGroup>('/groups', input);

export const updateGroup = (id: string, input: { name?: string; description?: string }) =>
  api.patch<ApiGroup>(`/groups/${id}`, input);

export const deleteGroup = (id: string) => api.del<{ deleted: boolean }>(`/groups/${id}`);

export const addMember = (groupId: string, email: string) =>
  api.post<ApiGroup>(`/groups/${groupId}/members`, { email });

export const removeMember = (groupId: string, memberId: string) =>
  api.del<ApiGroup>(`/groups/${groupId}/members/${memberId}`);

// ---- Invite links ----

export interface InvitePreview {
  name: string;
  description?: string;
  memberCount: number;
}

export const createInviteLink = (groupId: string) =>
  api.post<{ token: string }>(`/groups/${groupId}/invite-link`);

/** Public - reachable without a session, so an invitee can see the group first. */
export const fetchInvitePreview = (token: string) =>
  api.get<InvitePreview>(`/group-invites/${token}`);

export const acceptGroupInvite = (token: string) =>
  api.post<{ groupId: string }>(`/group-invites/${token}/accept`);

// ---- Balances ----

export const fetchBalances = (groupId: string) =>
  api.get<GroupBalances>(`/groups/${groupId}/balances`);

// ---- Group expenses ----

export interface GroupExpenseInput {
  description: string;
  amount: number;
  paidBy: string;
  splitType: SplitType;
  splits: { user: string; amount: number }[];
  date?: string;
  notes?: string;
}

export const fetchGroupExpenses = (groupId: string) =>
  api.get<ApiGroupExpense[]>(`/groups/${groupId}/expenses`);

export const createGroupExpense = (groupId: string, input: GroupExpenseInput) =>
  api.post<ApiGroupExpense>(`/groups/${groupId}/expenses`, input);

export const updateGroupExpense = (expenseId: string, input: Partial<GroupExpenseInput>) =>
  api.patch<ApiGroupExpense>(`/groups/expenses/${expenseId}`, input);

export const deleteGroupExpense = (expenseId: string) =>
  api.del<{ deleted: boolean }>(`/groups/expenses/${expenseId}`);

// ---- Settlements ----

export const fetchSettlements = (groupId: string) =>
  api.get<ApiSettlement[]>(`/groups/${groupId}/settlements`);

export const createSettlement = (
  groupId: string,
  input: { to: string; amount: number; notes?: string },
) => api.post<ApiSettlement>(`/groups/${groupId}/settlements`, input);

export const deleteSettlement = (settlementId: string) =>
  api.del<{ deleted: boolean }>(`/groups/settlements/${settlementId}`);

/** Equal-split helper: divide `amount` across `userIds`, correcting rounding
 * remainder onto the first participant so shares always sum exactly. */
export const equalSplit = (
  amount: number,
  userIds: string[],
): { user: string; amount: number }[] => {
  if (userIds.length === 0) return [];
  const share = Math.round((amount / userIds.length) * 100) / 100;
  const splits = userIds.map((user) => ({ user, amount: share }));
  const remainder = Math.round((amount - share * userIds.length) * 100) / 100;
  if (remainder !== 0) {
    splits[0].amount = Math.round((splits[0].amount + remainder) * 100) / 100;
  }
  return splits;
};
