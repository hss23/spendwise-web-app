import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ExpenseData } from '../../components/ExpenseForm';
import * as expensesApi from '../../api/expenses';
import { useCategoryMap } from './useCategoryMap';

export const expensesQueryKey = ['expenses'] as const;
export const budgetsQueryKey = ['budgets'] as const;

/** All expenses for the signed-in user, newest first. */
export const useExpenses = () => {
  const { data: map, isPending: mapPending } = useCategoryMap();

  const query = useQuery({
    queryKey: expensesQueryKey,
    queryFn: () => expensesApi.fetchExpenses(map),
    // The category map has to resolve first or every category reads as "other".
    enabled: !!map,
  });

  return {
    ...query,
    expenses: query.data ?? [],
    isLoading: mapPending || query.isPending,
  };
};

/**
 * Creating or deleting an expense changes budget spend on the server, so both
 * caches are invalidated together.
 */
const useExpenseMutation = <TArgs>(
  mutationFn: (args: TArgs) => Promise<unknown>,
  errorMessage: string,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: expensesQueryKey });
      queryClient.invalidateQueries({ queryKey: budgetsQueryKey });
    },
    onError: (error: Error) => {
      toast.error(error?.message || errorMessage);
    },
  });
};

export const useAddExpense = () => {
  const { data: map } = useCategoryMap();
  return useExpenseMutation(
    (expense: ExpenseData) => expensesApi.createExpense(expense, map),
    'Could not save that expense.',
  );
};

export const useUpdateExpense = () => {
  const { data: map } = useCategoryMap();
  return useExpenseMutation(
    ({ id, expense }: { id: string; expense: ExpenseData }) =>
      expensesApi.updateExpense(id, expense, map),
    'Could not update that expense.',
  );
};

export const useDeleteExpense = () =>
  useExpenseMutation((id: string) => expensesApi.deleteExpense(id), 'Could not delete that expense.');
