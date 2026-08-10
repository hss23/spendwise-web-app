/**
 * Per-category budgets now live in the backend and are reached through
 * hooks/api/useBudgets. What remains here is the overall monthly budget total,
 * which has no backend equivalent and stays in localStorage.
 */

const MONTHLY_BUDGET_KEY = 'spendwise-monthly-budget';
const DEFAULT_MONTHLY_BUDGET = 1500;

export interface Budget {
  id: string;
  category: string;
  amount: number;
}

// Get monthly budget
export const getMonthlyBudget = (): number => {
  const budget = localStorage.getItem(MONTHLY_BUDGET_KEY);
  return budget ? parseFloat(budget) : DEFAULT_MONTHLY_BUDGET; // Default to 1500 if not set
};

// Set monthly budget
export const setMonthlyBudget = (amount: number): void => {
  localStorage.setItem(MONTHLY_BUDGET_KEY, amount.toString());

  // Dispatch event to notify components of budget changes
  const event = new CustomEvent('budget-updated');
  window.dispatchEvent(event);
};

// Reset monthly budget to zero
export const resetMonthlyBudget = (): number => {
  // Set to zero instead of removing
  localStorage.setItem(MONTHLY_BUDGET_KEY, '0');

  // Dispatch event to notify components of budget changes
  const event = new CustomEvent('budget-updated');
  window.dispatchEvent(event);

  return 0;
};

// Get a specific budget by category
export const getBudgetByCategory = (budgets: Budget[], category: string): Budget | undefined =>
  budgets.find(budget => budget.category === category);

// Check if spending exceeds budget for a category
export const checkBudgetStatus = (
  budgets: Budget[],
  category: string,
  spent: number,
): { percentage: number, exceeded: boolean } => {
  const budget = getBudgetByCategory(budgets, category);

  if (!budget) {
    return { percentage: 0, exceeded: false };
  }

  const percentage = Math.round((spent / budget.amount) * 100);
  return {
    percentage,
    exceeded: percentage > 100
  };
};
