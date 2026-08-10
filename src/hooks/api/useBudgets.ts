import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as budgetsApi from '../../api/budgets';
import { Budget } from '../../services/BudgetService';
import { useCategoryMap } from './useCategoryMap';
import { budgetsQueryKey } from './useExpenses';

export { budgetsQueryKey };

/** All active budgets for the signed-in user. */
export const useBudgets = () => {
  const { data: map, isPending: mapPending } = useCategoryMap();

  const query = useQuery({
    queryKey: budgetsQueryKey,
    queryFn: () => budgetsApi.fetchBudgets(map),
    enabled: !!map,
  });

  return {
    ...query,
    budgets: query.data ?? [],
    isLoading: mapPending || query.isPending,
  };
};

/**
 * Budgets are one-per-category in the UI, so this covers both create and
 * update - the API module resolves which by looking for an existing budget.
 */
export const useSaveBudget = () => {
  const queryClient = useQueryClient();
  const { data: map } = useCategoryMap();

  return useMutation({
    mutationFn: (budget: Budget) => {
      const existing = queryClient.getQueryData<Budget[]>(budgetsQueryKey) ?? [];
      return budgetsApi.saveBudget(budget, map, existing);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetsQueryKey });
    },
    onError: (error: Error) => {
      toast.error(error?.message || 'Could not save that budget.');
    },
  });
};

export const useDeleteBudget = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => budgetsApi.deleteBudget(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: budgetsQueryKey });
    },
    onError: (error: Error) => {
      toast.error(error?.message || 'Could not delete that budget.');
    },
  });
};
