import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as recurringApi from '../../api/recurring';
import { RecurringExpense } from '../../services/RecurringExpenseService';
import { useCategoryMap } from './useCategoryMap';
import { expensesQueryKey } from './useExpenses';

export const recurringQueryKey = ['recurring-expenses'] as const;
export const upcomingRecurringQueryKey = ['recurring-expenses', 'upcoming'] as const;

export const useRecurringExpenses = () => {
  const { data: map, isPending: mapPending } = useCategoryMap();

  const query = useQuery({
    queryKey: recurringQueryKey,
    queryFn: () => recurringApi.fetchRecurringExpenses(map),
    enabled: !!map,
  });

  return {
    ...query,
    recurringExpenses: query.data ?? [],
    isLoading: mapPending || query.isPending,
  };
};

/** Due within the next `days`, computed by the API. */
export const useUpcomingRecurringExpenses = (days = 7) => {
  const { data: map } = useCategoryMap();

  const query = useQuery({
    queryKey: [...upcomingRecurringQueryKey, days],
    queryFn: () => recurringApi.fetchUpcomingRecurringExpenses(map, days),
    enabled: !!map,
  });

  return { ...query, upcoming: query.data ?? [] };
};

const useRecurringMutation = <TArgs>(
  mutationFn: (args: TArgs) => Promise<unknown>,
  errorMessage: string,
  // Processing a recurring expense creates a real expense server-side.
  alsoInvalidateExpenses = false,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: recurringQueryKey });
      if (alsoInvalidateExpenses) {
        queryClient.invalidateQueries({ queryKey: expensesQueryKey });
      }
    },
    onError: (error: Error) => {
      toast.error(error?.message || errorMessage);
    },
  });
};

export const useAddRecurringExpense = () => {
  const { data: map } = useCategoryMap();
  return useRecurringMutation(
    (expense: Omit<RecurringExpense, 'id'>) => recurringApi.createRecurringExpense(expense, map),
    'Could not save that recurring expense.',
  );
};

export const useUpdateRecurringExpense = () => {
  const { data: map } = useCategoryMap();
  return useRecurringMutation(
    ({ id, expense }: { id: string; expense: Omit<RecurringExpense, 'id'> }) =>
      recurringApi.updateRecurringExpense(id, expense, map),
    'Could not update that recurring expense.',
  );
};

export const useDeleteRecurringExpense = () =>
  useRecurringMutation(
    (id: string) => recurringApi.deleteRecurringExpense(id),
    'Could not delete that recurring expense.',
  );

export const useProcessRecurringExpense = () =>
  useRecurringMutation(
    (id: string) => recurringApi.processRecurringExpense(id),
    'Could not record that payment.',
    true,
  );
