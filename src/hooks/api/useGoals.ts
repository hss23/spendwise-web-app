import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as goalsApi from '../../api/goals';
import { SavingsGoal } from '../../services/SavingsGoalService';
import { AuthService } from '../../services/AuthService';

export const goalsQueryKey = ['goals'] as const;

export const useGoals = () => {
  const query = useQuery({
    queryKey: goalsQueryKey,
    queryFn: goalsApi.fetchGoals,
    enabled: AuthService.isAuthenticated(),
  });

  return { ...query, goals: query.data ?? [] };
};

/** The dashboard shows a single headline goal; the first one stands in for it. */
export const useActiveGoal = () => {
  const { goals, isPending } = useGoals();
  return { activeGoal: goals[0], isPending };
};

const useGoalMutation = <TArgs>(
  mutationFn: (args: TArgs) => Promise<unknown>,
  errorMessage: string,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: goalsQueryKey });
    },
    onError: (error: Error) => {
      toast.error(error?.message || errorMessage);
    },
  });
};

export const useAddGoal = () =>
  useGoalMutation(
    (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => goalsApi.createGoal(goal),
    'Could not create that goal.',
  );

export const useUpdateGoal = () =>
  useGoalMutation((goal: SavingsGoal) => goalsApi.updateGoal(goal), 'Could not update that goal.');

export const useDeleteGoal = () =>
  useGoalMutation((id: string) => goalsApi.deleteGoal(id), 'Could not delete that goal.');

/** Takes the new running total and sends the delta the API expects. */
export const useContributeToGoal = () =>
  useGoalMutation(
    ({ goal, newAmount }: { goal: SavingsGoal; newAmount: number }) =>
      goalsApi.contributeToGoal(goal.id, newAmount - goal.currentAmount),
    'Could not update the saved amount.',
  );
