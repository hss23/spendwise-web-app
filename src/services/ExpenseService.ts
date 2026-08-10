/**
 * Pure computation over a list of expenses.
 *
 * Expenses now live in the backend and are fetched through hooks/api/useExpenses.
 * Everything here takes the expense array as an argument instead of reading
 * localStorage, which keeps these helpers testable and free of side effects.
 */
import { ExpenseData } from '../components/ExpenseForm';
import { Budget } from './BudgetService';
import { RecurringExpense } from './RecurringExpenseService';
import { getCards } from './CardService';

// Convert recurring expense to regular expense
export const convertRecurringToExpense = (recurringExpense: RecurringExpense): ExpenseData => {
  const cards = getCards();
  const defaultCard = cards.find(card => card.isDefault);

  return {
    id: Date.now().toString(),
    amount: recurringExpense.amount,
    category: recurringExpense.category,
    date: new Date(recurringExpense.nextDueDate),
    paymentMethod: recurringExpense.paymentMethod,
    notes: `${recurringExpense.title} - ${recurringExpense.notes || 'Recurring expense'}`,
    cardId: (recurringExpense.paymentMethod === 'credit' || recurringExpense.paymentMethod === 'debit')
      ? defaultCard?.id
      : undefined
  };
};

// Search expenses by keyword
export const searchExpenses = (expenses: ExpenseData[], query: string): ExpenseData[] => {
  if (!query) return expenses;

  const lowerQuery = query.toLowerCase();

  return expenses.filter(expense =>
    (expense.notes && expense.notes.toLowerCase().includes(lowerQuery)) ||
    expense.category.toLowerCase().includes(lowerQuery)
  );
};

// Filter expenses by date range
export const filterExpensesByDateRange = (
  expenses: ExpenseData[],
  startDate?: Date,
  endDate?: Date,
): ExpenseData[] => {
  if (!startDate && !endDate) return expenses;

  return expenses.filter(expense => {
    const expenseDate = new Date(expense.date);

    if (startDate && endDate) {
      return expenseDate >= startDate && expenseDate <= endDate;
    } else if (startDate) {
      return expenseDate >= startDate;
    } else if (endDate) {
      return expenseDate <= endDate;
    }

    return true;
  });
};

// Filter expenses by category
export const filterExpensesByCategory = (expenses: ExpenseData[], category: string): ExpenseData[] => {
  if (!category) return expenses;
  return expenses.filter(expense => expense.category === category);
};

// Filter expenses by amount range
export const filterExpensesByAmount = (
  expenses: ExpenseData[],
  minAmount?: number,
  maxAmount?: number,
): ExpenseData[] => {
  if (minAmount === undefined && maxAmount === undefined) return expenses;

  return expenses.filter(expense => {
    if (minAmount !== undefined && maxAmount !== undefined) {
      return expense.amount >= minAmount && expense.amount <= maxAmount;
    } else if (minAmount !== undefined) {
      return expense.amount >= minAmount;
    } else if (maxAmount !== undefined) {
      return expense.amount <= maxAmount;
    }

    return true;
  });
};

// Calculate total spent per category
export const getSpendingByCategory = (expenses: ExpenseData[]): Record<string, number> => {
  const spendingByCategory: Record<string, number> = {};

  expenses.forEach(expense => {
    spendingByCategory[expense.category] = (spendingByCategory[expense.category] || 0) + expense.amount;
  });

  return spendingByCategory;
};

// Get spending by card
export const getSpendingByCard = (expenses: ExpenseData[]): Record<string, number> => {
  const spendingByCard: Record<string, number> = {};

  expenses.forEach(expense => {
    if (expense.cardId) {
      spendingByCard[expense.cardId] = (spendingByCard[expense.cardId] || 0) + expense.amount;
    }
  });

  return spendingByCard;
};

// Check budget status for all categories
export const checkAllBudgets = (
  expenses: ExpenseData[],
  budgets: Budget[],
): {
  category: string;
  spent: number;
  budget: number;
  percentage: number;
  exceeded: boolean;
}[] => {
  const spendingByCategory = getSpendingByCategory(expenses);
  const budgetStatuses = [];

  for (const [category, spent] of Object.entries(spendingByCategory)) {
    const budget = budgets.find(item => item.category === category);
    if (budget) {
      const percentage = Math.round((spent / budget.amount) * 100);
      budgetStatuses.push({
        category,
        spent,
        budget: budget.amount,
        percentage,
        exceeded: percentage > 100
      });
    }
  }

  // Sort by percentage (highest first)
  return budgetStatuses.sort((a, b) => b.percentage - a.percentage);
};

// Map category IDs to colors and names for the spending chart
const categoryColors: Record<string, string> = {
  food: '#10B981',      // Green
  transport: '#F59E0B',  // Amber
  housing: '#3B82F6',    // Blue
  utilities: '#6366F1',  // Indigo
  entertainment: '#EC4899', // Pink
  shopping: '#8B5CF6',   // Purple
  health: '#EF4444',     // Red
  education: '#0EA5E9',  // Sky
  travel: '#F97316',     // Orange
  bills: '#8B5CF6',      // Purple
  other: '#64748B',      // Gray
};

const categoryNames: Record<string, string> = {
  food: 'Food & Dining',
  transport: 'Transportation',
  housing: 'Housing',
  utilities: 'Utilities',
  entertainment: 'Entertainment',
  shopping: 'Shopping',
  health: 'Healthcare',
  education: 'Education',
  travel: 'Travel',
  bills: 'Bills & Subscriptions',
  other: 'Other',
};

// Build the spending-by-category chart data
export const updateSpendingData = (expenses: ExpenseData[]) => {
  const spendingByCategory = getSpendingByCategory(expenses);

  return Object.entries(spendingByCategory).map(([category, value]) => ({
    name: categoryNames[category] || category,
    value,
    color: categoryColors[category] || '#64748B',
  }));
};

// Define month names array to use throughout the service
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Get monthly expense trends
export const getMonthlyTrends = (
  expenses: ExpenseData[],
  period: 'lastSixMonths' | 'thisYear' | 'lastYear' = 'lastSixMonths',
) => {
  const currentDate = new Date();

  let startDate: Date;
  let monthsToShow: number;

  if (period === 'lastSixMonths') {
    // Last 6 months
    startDate = new Date(currentDate);
    startDate.setMonth(currentDate.getMonth() - 5);
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    monthsToShow = 6;
  } else if (period === 'thisYear') {
    // This year
    startDate = new Date(currentDate.getFullYear(), 0, 1);
    monthsToShow = 12;
  } else {
    // Last year
    startDate = new Date(currentDate.getFullYear() - 1, 0, 1);
    monthsToShow = 12;
  }

  // Initialize result array
  const monthlyTotals: { month: string; total: number; }[] = [];

  // Generate months
  for (let i = 0; i < monthsToShow; i++) {
    const month = new Date(startDate);
    month.setMonth(startDate.getMonth() + i);
    const monthName = monthNames[month.getMonth()];
    const yearSuffix = month.getFullYear() !== currentDate.getFullYear() ? `'${month.getFullYear().toString().substr(2)}` : '';
    monthlyTotals.push({
      month: `${monthName}${yearSuffix}`,
      total: 0
    });
  }

  // Filter expenses within the date range
  const filteredExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= startDate && expenseDate <= currentDate;
  });

  // No data means no chart - callers render an empty state.
  if (filteredExpenses.length === 0) {
    return [];
  }

  // Group expenses by month
  filteredExpenses.forEach(expense => {
    const expenseDate = new Date(expense.date);
    const expenseMonth = expenseDate.getMonth();
    const expenseYear = expenseDate.getFullYear();

    const monthIndex = monthlyTotals.findIndex(item => {
      const [monthStr, yearStr] = item.month.split("'");
      const month = monthNames.indexOf(monthStr);
      const year = yearStr ? parseInt(`20${yearStr}`) : currentDate.getFullYear();

      return month === expenseMonth && year === expenseYear;
    });

    if (monthIndex !== -1) {
      monthlyTotals[monthIndex].total += expense.amount;
    }
  });

  return monthlyTotals;
};

// Get category comparison data
export const getCategoryComparison = (
  expenses: ExpenseData[],
  period: 'currentVsPrevious' | 'yearVsYear' = 'currentVsPrevious',
) => {
  const currentDate = new Date();

  // Determine time periods to compare
  let currentPeriodStart: Date;
  const currentPeriodEnd: Date = new Date(currentDate);
  let previousPeriodStart: Date;
  let previousPeriodEnd: Date;

  if (period === 'currentVsPrevious') {
    // Current month vs previous month
    currentPeriodStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    previousPeriodEnd = new Date(currentPeriodStart);
    previousPeriodEnd.setDate(previousPeriodEnd.getDate() - 1);
    previousPeriodStart = new Date(previousPeriodEnd.getFullYear(), previousPeriodEnd.getMonth(), 1);
  } else {
    // Current year vs previous year
    currentPeriodStart = new Date(currentDate.getFullYear(), 0, 1);
    previousPeriodStart = new Date(currentDate.getFullYear() - 1, 0, 1);
    previousPeriodEnd = new Date(currentDate.getFullYear() - 1, 11, 31);
  }

  const currentSpendingByCategory = getSpendingByCategory(
    filterExpensesByDateRange(expenses, currentPeriodStart, currentPeriodEnd),
  );
  const previousSpendingByCategory = getSpendingByCategory(
    filterExpensesByDateRange(expenses, previousPeriodStart, previousPeriodEnd),
  );

  // Combine data for comparison
  const categories = new Set([
    ...Object.keys(currentSpendingByCategory),
    ...Object.keys(previousSpendingByCategory)
  ]);

  const comparisonData = Array.from(categories).map(category => {
    const current = currentSpendingByCategory[category] || 0;
    const previous = previousSpendingByCategory[category] || 0;
    const percentChange = previous === 0
      ? current > 0 ? 100 : 0
      : Math.round(((current - previous) / previous) * 100);

    return {
      category: categoryNames[category] || category,
      current,
      previous,
      percentChange
    };
  });

  // Sort by current spending (highest first)
  comparisonData.sort((a, b) => b.current - a.current);

  // Return top 5 categories
  return comparisonData.slice(0, 5);
};

/**
 * Savings summary for the current month.
 *
 * Income is not tracked anywhere yet - neither the UI nor the backend has an
 * income model - so it is read from the optional `spendwise-monthly-income` key
 * a user can set, and reported as 0 when unset. This used to invent an income
 * figure from the expense total, which produced convincing but fictional
 * savings numbers.
 */
export const getSavingsData = (expenses: ExpenseData[]) => {
  const currentDate = new Date();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);

  const currentMonthExpenses = filterExpensesByDateRange(expenses, firstDayOfMonth, currentDate);
  const totalExpenses = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);

  const storedIncome = parseFloat(localStorage.getItem('spendwise-monthly-income') || '0');
  const income = Number.isFinite(storedIncome) && storedIncome > 0 ? storedIncome : 0;

  const savings = income > 0 ? income - totalExpenses : 0;
  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  return {
    income: Math.round(income),
    expenses: Math.round(totalExpenses),
    savings: Math.round(savings),
    savingsRate,
    hasIncome: income > 0,
  };
};
