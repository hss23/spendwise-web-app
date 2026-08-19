import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as groupsApi from '../../api/groups';
import { GroupExpenseInput } from '../../api/groups';
import { AuthService } from '../../services/AuthService';

export const groupsQueryKey = ['groups'] as const;
export const groupQueryKey = (id: string) => ['groups', id] as const;
export const groupBalancesQueryKey = (id: string) => ['groups', id, 'balances'] as const;
export const groupExpensesQueryKey = (id: string) => ['groups', id, 'expenses'] as const;
export const groupSettlementsQueryKey = (id: string) => ['groups', id, 'settlements'] as const;

// A change to expenses/settlements/membership shifts balances too, so every
// mutation below invalidates the whole group - simpler and safer than
// tracking which specific queries each action could affect.
const invalidateGroup = (queryClient: ReturnType<typeof useQueryClient>, groupId: string) => {
  queryClient.invalidateQueries({ queryKey: groupQueryKey(groupId) });
  queryClient.invalidateQueries({ queryKey: groupBalancesQueryKey(groupId) });
  queryClient.invalidateQueries({ queryKey: groupExpensesQueryKey(groupId) });
  queryClient.invalidateQueries({ queryKey: groupSettlementsQueryKey(groupId) });
  queryClient.invalidateQueries({ queryKey: groupsQueryKey });
};

export const useGroups = () => {
  const query = useQuery({
    queryKey: groupsQueryKey,
    queryFn: groupsApi.fetchGroups,
    enabled: AuthService.isAuthenticated(),
  });
  return { ...query, groups: query.data ?? [] };
};

export const useGroup = (groupId: string | undefined) => {
  const query = useQuery({
    queryKey: groupQueryKey(groupId ?? ''),
    queryFn: () => groupsApi.fetchGroup(groupId as string),
    enabled: !!groupId,
  });
  return { ...query, group: query.data };
};

export const useGroupBalances = (groupId: string | undefined) => {
  const query = useQuery({
    queryKey: groupBalancesQueryKey(groupId ?? ''),
    queryFn: () => groupsApi.fetchBalances(groupId as string),
    enabled: !!groupId,
  });
  return { ...query, balances: query.data };
};

export const useGroupExpenses = (groupId: string | undefined) => {
  const query = useQuery({
    queryKey: groupExpensesQueryKey(groupId ?? ''),
    queryFn: () => groupsApi.fetchGroupExpenses(groupId as string),
    enabled: !!groupId,
  });
  return { ...query, expenses: query.data ?? [] };
};

export const useSettlements = (groupId: string | undefined) => {
  const query = useQuery({
    queryKey: groupSettlementsQueryKey(groupId ?? ''),
    queryFn: () => groupsApi.fetchSettlements(groupId as string),
    enabled: !!groupId,
  });
  return { ...query, settlements: query.data ?? [] };
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; description?: string }) => groupsApi.createGroup(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupsQueryKey }),
    onError: (error: Error) => toast.error(error?.message || 'Could not create that group.'),
  });
};

export const useUpdateGroup = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { name?: string; description?: string }) =>
      groupsApi.updateGroup(groupId, input),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not update that group.'),
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (groupId: string) => groupsApi.deleteGroup(groupId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupsQueryKey }),
    onError: (error: Error) => toast.error(error?.message || 'Could not delete that group.'),
  });
};

export const useAddMember = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => groupsApi.addMember(groupId, email),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not add that member.'),
  });
};

/**
 * Generates (or returns the existing) invite link for a group. No cache
 * invalidation - the token is stable and lives outside the group queries.
 */
export const useCreateInviteLink = (groupId: string) =>
  useMutation({
    mutationFn: () => groupsApi.createInviteLink(groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not create an invite link.'),
  });

export const useRemoveMember = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => groupsApi.removeMember(groupId, memberId),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not remove that member.'),
  });
};

export const useAddGroupExpense = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GroupExpenseInput) => groupsApi.createGroupExpense(groupId, input),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not save that expense.'),
  });
};

export const useDeleteGroupExpense = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (expenseId: string) => groupsApi.deleteGroupExpense(expenseId),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not delete that expense.'),
  });
};

export const useRecordSettlement = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { to: string; amount: number; notes?: string }) =>
      groupsApi.createSettlement(groupId, input),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not record that settlement.'),
  });
};

export const useDeleteSettlement = (groupId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settlementId: string) => groupsApi.deleteSettlement(settlementId),
    onSuccess: () => invalidateGroup(queryClient, groupId),
    onError: (error: Error) => toast.error(error?.message || 'Could not delete that settlement.'),
  });
};
