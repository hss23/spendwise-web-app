import { ExpenseData } from '../components/ExpenseForm';
import { getBudgetByCategory, checkBudgetStatus } from './BudgetService';
import { RecurringExpense } from './RecurringExpenseService';
import { getCards } from './CardService';

// Local storage key
const EXPENSES_STORAGE_KEY = 'spendwise-expenses';

// Get expenses from local storage
export const getExpenses = (): ExpenseData[] => {
  const expenses = localStorage.getItem(EXPENSES_STORAGE_KEY);
  return expenses ? JSON.parse(expenses) : [];
};

// Add a new expense
export const addExpense = (expense: ExpenseData): ExpenseData[] => {
  const expenses = getExpenses();
  const updatedExpenses = [expense, ...expenses];
  localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updatedExpenses));
  return updatedExpenses;
};

// Delete an expense
export const deleteExpense = (id: string): ExpenseData[] => {
  const expenses = getExpenses();
  const updatedExpenses = expenses.filter(expense => expense.id !== id);
  localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(updatedExpenses));
  return updatedExpenses;
};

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
export const searchExpenses = (query: string): ExpenseData[] => {
  if (!query) return getExpenses();
  
  const expenses = getExpenses();
  const lowerQuery = query.toLowerCase();
  
  return expenses.filter(expense => 
    (expense.notes && expense.notes.toLowerCase().includes(lowerQuery)) ||
    expense.category.toLowerCase().includes(lowerQuery)
  );
};

// Filter expenses by date range
export const filterExpensesByDateRange = (startDate?: Date, endDate?: Date): ExpenseData[] => {
  const expenses = getExpenses();
  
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
export const filterExpensesByCategory = (category: string): ExpenseData[] => {
  if (!category) return getExpenses();
  
  const expenses = getExpenses();
  return expenses.filter(expense => expense.category === category);
};

// Filter expenses by amount range
export const filterExpensesByAmount = (minAmount?: number, maxAmount?: number): ExpenseData[] => {
  const expenses = getExpenses();
  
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
export const getSpendingByCategory = (): Record<string, number> => {
  const expenses = getExpenses();
  const spendingByCategory: Record<string, number> = {};
  
  expenses.forEach(expense => {
    if (spendingByCategory[expense.category]) {
      spendingByCategory[expense.category] += expense.amount;
    } else {
      spendingByCategory[expense.category] = expense.amount;
    }
  });
  
  return spendingByCategory;
};

// Get spending by card
export const getSpendingByCard = (): Record<string, number> => {
  const expenses = getExpenses();
  const spendingByCard: Record<string, number> = {};
  
  expenses.forEach(expense => {
    if (expense.cardId) {
      if (spendingByCard[expense.cardId]) {
        spendingByCard[expense.cardId] += expense.amount;
      } else {
        spendingByCard[expense.cardId] = expense.amount;
      }
    }
  });
  
  return spendingByCard;
};

// Check budget status for all categories
export const checkAllBudgets = (): {
  category: string;
  spent: number;
  budget: number;
  percentage: number;
  exceeded: boolean;
}[] => {
  const spendingByCategory = getSpendingByCategory();
  const budgetStatuses = [];
  
  for (const [category, spent] of Object.entries(spendingByCategory)) {
    const budget = getBudgetByCategory(category);
    if (budget) {
      const { percentage, exceeded } = checkBudgetStatus(category, spent);
      budgetStatuses.push({
        category,
        spent,
        budget: budget.amount,
        percentage,
        exceeded
      });
    }
  }
  
  // Sort by percentage (highest first)
  return budgetStatuses.sort((a, b) => b.percentage - a.percentage);
};

// Update spending data in local storage with new spending data
export const updateSpendingData = () => {
  // Create spending data by category
  const spendingByCategory = getSpendingByCategory();
  
  // Map category IDs to colors and names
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
  
  // Convert to array format needed for the chart
  const spendingData = Object.entries(spendingByCategory).map(([category, value]) => ({
    name: categoryNames[category] || category,
    value,
    color: categoryColors[category] || '#64748B',
  }));
  
  return spendingData;
};

// Define month names array to use throughout the service
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Get monthly expense trends
export const getMonthlyTrends = (period: 'lastSixMonths' | 'thisYear' | 'lastYear' = 'lastSixMonths') => {
  const expenses = getExpenses();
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
  
  // Generate mock data if no real data exists (for demo purposes)
  if (filteredExpenses.length === 0) {
    return generateMockMonthlyTrends(monthlyTotals);
  }
  
  return monthlyTotals;
};

// Get category comparison data
export const getCategoryComparison = (period: 'currentVsPrevious' | 'yearVsYear' = 'currentVsPrevious') => {
  const expenses = getExpenses();
  const currentDate = new Date();
  
  // Determine time periods to compare
  let currentPeriodStart: Date;
  let currentPeriodEnd: Date = new Date(currentDate);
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
  
  // Filter expenses for current period
  const currentPeriodExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= currentPeriodStart && expenseDate <= currentPeriodEnd;
  });
  
  // Filter expenses for previous period
  const previousPeriodExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= previousPeriodStart && expenseDate <= previousPeriodEnd;
  });
  
  // Calculate spending by category for current period
  const currentSpendingByCategory: Record<string, number> = {};
  currentPeriodExpenses.forEach(expense => {
    if (currentSpendingByCategory[expense.category]) {
      currentSpendingByCategory[expense.category] += expense.amount;
    } else {
      currentSpendingByCategory[expense.category] = expense.amount;
    }
  });
  
  // Calculate spending by category for previous period
  const previousSpendingByCategory: Record<string, number> = {};
  previousPeriodExpenses.forEach(expense => {
    if (previousSpendingByCategory[expense.category]) {
      previousSpendingByCategory[expense.category] += expense.amount;
    } else {
      previousSpendingByCategory[expense.category] = expense.amount;
    }
  });
  
  // Map category IDs to names
  const categoryNames: Record<string, string> = {
    food: 'Food',
    transport: 'Transport',
    housing: 'Housing',
    utilities: 'Utilities',
    entertainment: 'Entertainment',
    shopping: 'Shopping',
    health: 'Health',
    education: 'Education',
    travel: 'Travel',
    bills: 'Bills',
    other: 'Other',
  };
  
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
  
  // Generate mock data if no real data exists (for demo purposes)
  if (comparisonData.length === 0) {
    return generateMockCategoryComparison();
  }
  
  // Return top 5 categories
  return comparisonData.slice(0, 5);
};

// Get savings summary data
export const getSavingsData = () => {
  // For a real app, you would calculate this based on income and expenses
  // Here we'll use a combination of real expenses and simulated income
  
  const expenses = getExpenses();
  const currentDate = new Date();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  
  // Calculate total expenses for the current month
  const currentMonthExpenses = expenses.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate >= firstDayOfMonth && expenseDate <= currentDate;
  });
  
  const totalExpenses = currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  
  // Generate a simulated income based on expenses (for demo purposes)
  // In a real app, you would get this from the user's income data
  const simulatedIncome = totalExpenses > 0 
    ? totalExpenses * (1 + Math.random() * 0.5 + 0.2) // Income is 20-70% more than expenses
    : 5000; // Default income if no expenses
  
  const savings = simulatedIncome - totalExpenses;
  const savingsRate = Math.round((savings / simulatedIncome) * 100);
  
  return {
    income: Math.round(simulatedIncome),
    expenses: Math.round(totalExpenses),
    savings: Math.round(savings),
    savingsRate
  };
};

// Mock data generators (for demo purposes when no real data exists)
const generateMockMonthlyTrends = (monthlyTotals: { month: string; total: number; }[]) => {
  // Start with a base value
  let baseValue = 1500 + Math.random() * 500;
  
  // Generate realistic-looking data
  return monthlyTotals.map((item, index) => {
    // Add some randomness but keep a trend
    const randomFactor = 0.85 + Math.random() * 0.3; // 0.85 to 1.15
    baseValue = baseValue * randomFactor;
    
    // Add seasonal variation
    const monthNumber = monthNames.indexOf(item.month.split("'")[0]);
    const seasonalFactor = 1 + (Math.sin(monthNumber / 12 * Math.PI * 2) * 0.1);
    
    return {
      month: item.month,
      total: Math.round(baseValue * seasonalFactor)
    };
  });
};

const generateMockCategoryComparison = () => {
  const categories = ['Food', 'Transport', 'Housing', 'Entertainment', 'Shopping'];
  
  return categories.map(category => {
    const current = Math.round(500 + Math.random() * 1000);
    const previous = Math.round(current * (0.7 + Math.random() * 0.6)); // 70% to 130% of current
    const percentChange = Math.round(((current - previous) / previous) * 100);
    
    return {
      category,
      current,
      previous,
      percentChange
    };
  });
};
