/**
 * Savings-goal types and pure helpers.
 *
 * Goals live in the backend now and are reached through hooks/api/useGoals;
 * what remains here is the shared shape plus progress maths.
 */

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  category?: string;
  createdAt: string;
}

export const calculateRemainingAmount = (goal: SavingsGoal): number => {
  return Math.max(0, goal.targetAmount - goal.currentAmount);
};

export const calculateGoalProgress = (goal: SavingsGoal): number => {
  if (goal.targetAmount <= 0) return 0;
  return Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
};

export const suggestAdjustment = (goal: SavingsGoal): { message: string, amountNeeded: number } => {
  const remaining = calculateRemainingAmount(goal);

  if (remaining <= 0) {
    return {
      message: "Congratulations! You've reached your savings goal.",
      amountNeeded: 0
    };
  }

  // If there's a target date, calculate required savings rate
  if (goal.targetDate) {
    const today = new Date();
    const targetDate = new Date(goal.targetDate);
    const daysRemaining = Math.max(1, Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

    if (daysRemaining <= 0) {
      return {
        message: `You need ${remaining} more to reach your goal, but the target date has passed.`,
        amountNeeded: remaining
      };
    }

    const dailyAmount = remaining / daysRemaining;
    const weeklyAmount = dailyAmount * 7;
    const monthlyAmount = dailyAmount * 30;

    if (daysRemaining > 30) {
      return {
        message: `Save ${monthlyAmount.toFixed(2)} monthly to reach your goal by ${targetDate.toLocaleDateString()}.`,
        amountNeeded: remaining
      };
    } else if (daysRemaining > 7) {
      return {
        message: `Save ${weeklyAmount.toFixed(2)} weekly to reach your goal by ${targetDate.toLocaleDateString()}.`,
        amountNeeded: remaining
      };
    } else {
      return {
        message: `Save ${dailyAmount.toFixed(2)} daily to reach your goal by ${targetDate.toLocaleDateString()}.`,
        amountNeeded: remaining
      };
    }
  }

  return {
    message: `You need ${remaining} more to reach your goal.`,
    amountNeeded: remaining
  };
};
