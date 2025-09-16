
import { v4 as uuidv4 } from 'uuid';

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate?: string;
  category?: string;
  createdAt: string;
}

const STORAGE_KEY = 'spendwise-savings-goals';

export const getSavingsGoals = (): SavingsGoal[] => {
  const goalsData = localStorage.getItem(STORAGE_KEY);
  if (!goalsData) return [];
  
  try {
    return JSON.parse(goalsData);
  } catch (error) {
    console.error('Error parsing savings goals data:', error);
    return [];
  }
};

export const getSavingsGoal = (id: string): SavingsGoal | undefined => {
  const goals = getSavingsGoals();
  return goals.find(goal => goal.id === id);
};

export const getActiveSavingsGoal = (): SavingsGoal | undefined => {
  const goals = getSavingsGoals();
  
  // Return the first goal for now
  // In a more complex app, we could have an "isActive" flag on the goal
  return goals.length > 0 ? goals[0] : undefined;
};

export const addSavingsGoal = (goal: Omit<SavingsGoal, 'id' | 'createdAt'>): SavingsGoal[] => {
  const newGoal: SavingsGoal = {
    ...goal,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  
  const goals = getSavingsGoals();
  const updatedGoals = [...goals, newGoal];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  
  return updatedGoals;
};

export const updateSavingsGoal = (updatedGoal: SavingsGoal): SavingsGoal[] => {
  const goals = getSavingsGoals();
  const updatedGoals = goals.map(goal => 
    goal.id === updatedGoal.id ? updatedGoal : goal
  );
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  return updatedGoals;
};

export const updateSavingsGoalAmount = (id: string, amount: number): SavingsGoal | undefined => {
  const goals = getSavingsGoals();
  const goalIndex = goals.findIndex(goal => goal.id === id);
  
  if (goalIndex === -1) return undefined;
  
  const updatedGoal = {
    ...goals[goalIndex],
    currentAmount: amount
  };
  
  goals[goalIndex] = updatedGoal;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
  
  return updatedGoal;
};

export const deleteSavingsGoal = (id: string): SavingsGoal[] => {
  const goals = getSavingsGoals();
  const updatedGoals = goals.filter(goal => goal.id !== id);
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedGoals));
  return updatedGoals;
};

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
