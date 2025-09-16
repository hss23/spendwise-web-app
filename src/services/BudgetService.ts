
// Local storage key
const BUDGETS_STORAGE_KEY = 'spendwise-budgets';
const MONTHLY_BUDGET_KEY = 'spendwise-monthly-budget';
const DEFAULT_MONTHLY_BUDGET = 1500;

export interface Budget {
  id: string;
  category: string;
  amount: number;
}

// Get budgets from local storage
export const getBudgets = (): Budget[] => {
  const budgets = localStorage.getItem(BUDGETS_STORAGE_KEY);
  return budgets ? JSON.parse(budgets) : [];
};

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
  
  return 0; // Return zero instead of DEFAULT_MONTHLY_BUDGET
};

// Get paginated budgets
export const getPaginatedBudgets = (limit?: number): Budget[] => {
  const budgets = getBudgets();
  
  if (!limit) {
    return budgets;
  }
  
  return budgets.slice(0, limit);
};

// Add or update a budget
export const setBudget = (budget: Budget): Budget[] => {
  const budgets = getBudgets();
  // Check if budget for this category already exists
  const existingIndex = budgets.findIndex(b => b.category === budget.category);
  
  if (existingIndex >= 0) {
    // Update existing budget
    budgets[existingIndex] = budget;
  } else {
    // Add new budget
    budgets.push(budget);
  }
  
  localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
  return budgets;
};

// Delete a budget
export const deleteBudget = (id: string): Budget[] => {
  const budgets = getBudgets();
  const updatedBudgets = budgets.filter(budget => budget.id !== id);
  localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(updatedBudgets));
  return updatedBudgets;
};

// Get a specific budget by category
export const getBudgetByCategory = (category: string): Budget | undefined => {
  const budgets = getBudgets();
  return budgets.find(budget => budget.category === category);
};

// Check if spending exceeds budget for a category
export const checkBudgetStatus = (category: string, spent: number): { percentage: number, exceeded: boolean } => {
  const budget = getBudgetByCategory(category);
  
  if (!budget) {
    return { percentage: 0, exceeded: false };
  }
  
  const percentage = Math.round((spent / budget.amount) * 100);
  return {
    percentage,
    exceeded: percentage > 100
  };
};
