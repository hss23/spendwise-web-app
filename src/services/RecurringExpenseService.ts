
import { v4 as uuidv4 } from 'uuid';

export interface RecurringExpense {
  id: string;
  title: string;
  amount: number;
  category: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  startDate: string;
  nextDueDate: string;
  reminderDays: number;
  paymentMethod: string;
  notes?: string;
  currency?: string;
  originalAmount?: number;
  cardId?: string;
}

// Calculate the next due date based on frequency and start date
export const calculateNextDueDate = (startDate: Date, frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'): Date => {
  const nextDate = new Date(startDate);
  
  switch (frequency) {
    case 'daily':
      nextDate.setDate(nextDate.getDate() + 1);
      break;
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    case 'yearly':
      nextDate.setFullYear(nextDate.getFullYear() + 1);
      break;
  }
  
  return nextDate;
};

// Get all recurring expenses
export const getRecurringExpenses = (): RecurringExpense[] => {
  const savedExpenses = localStorage.getItem('spendwise-recurring-expenses');
  return savedExpenses ? JSON.parse(savedExpenses) : [];
};

// Add a new recurring expense
export const addRecurringExpense = (expense: Omit<RecurringExpense, 'id'>): RecurringExpense[] => {
  const expenses = getRecurringExpenses();
  const newExpense: RecurringExpense = {
    ...expense,
    id: uuidv4()
  };
  
  const updatedExpenses = [...expenses, newExpense];
  localStorage.setItem('spendwise-recurring-expenses', JSON.stringify(updatedExpenses));
  return updatedExpenses;
};

// Delete a recurring expense
export const deleteRecurringExpense = (expenseId: string): RecurringExpense[] => {
  const expenses = getRecurringExpenses();
  const updatedExpenses = expenses.filter(expense => expense.id !== expenseId);
  localStorage.setItem('spendwise-recurring-expenses', JSON.stringify(updatedExpenses));
  return updatedExpenses;
};

// Update a recurring expense
export const updateRecurringExpense = (expenseId: string, updatedData: Partial<RecurringExpense>): RecurringExpense[] => {
  const expenses = getRecurringExpenses();
  const updatedExpenses = expenses.map(expense => 
    expense.id === expenseId ? { ...expense, ...updatedData } : expense
  );
  
  localStorage.setItem('spendwise-recurring-expenses', JSON.stringify(updatedExpenses));
  return updatedExpenses;
};

// Update next due date for all recurring expenses
export const updateNextDueDates = (): RecurringExpense[] => {
  const expenses = getRecurringExpenses();
  const currentDate = new Date();
  let updated = false;
  
  const updatedExpenses = expenses.map(expense => {
    const nextDueDate = new Date(expense.nextDueDate);
    
    // If the next due date has passed
    if (nextDueDate < currentDate) {
      updated = true;
      // Calculate the new next due date based on frequency
      let newNextDueDate;
      
      switch (expense.frequency) {
        case 'daily':
          // For daily, we increment by days until it's in the future
          newNextDueDate = new Date(nextDueDate);
          while (newNextDueDate < currentDate) {
            newNextDueDate.setDate(newNextDueDate.getDate() + 1);
          }
          break;
        case 'weekly':
          // For weekly, we increment by weeks until it's in the future
          newNextDueDate = new Date(nextDueDate);
          while (newNextDueDate < currentDate) {
            newNextDueDate.setDate(newNextDueDate.getDate() + 7);
          }
          break;
        case 'monthly':
          // For monthly, we increment by months until it's in the future
          newNextDueDate = new Date(nextDueDate);
          while (newNextDueDate < currentDate) {
            newNextDueDate.setMonth(newNextDueDate.getMonth() + 1);
          }
          break;
        case 'yearly':
          // For yearly, we increment by years until it's in the future
          newNextDueDate = new Date(nextDueDate);
          while (newNextDueDate < currentDate) {
            newNextDueDate.setFullYear(newNextDueDate.getFullYear() + 1);
          }
          break;
        default:
          newNextDueDate = nextDueDate;
      }
      
      return {
        ...expense,
        nextDueDate: newNextDueDate.toISOString()
      };
    }
    
    return expense;
  });
  
  if (updated) {
    localStorage.setItem('spendwise-recurring-expenses', JSON.stringify(updatedExpenses));
  }
  
  return updatedExpenses;
};

// Get recurring expenses due within a certain number of days
export const getUpcomingRecurringExpenses = (days: number = 7): RecurringExpense[] => {
  const expenses = updateNextDueDates(); // First update any past due dates
  const currentDate = new Date();
  const futureDate = new Date();
  futureDate.setDate(currentDate.getDate() + days);
  
  return expenses.filter(expense => {
    const dueDate = new Date(expense.nextDueDate);
    return dueDate >= currentDate && dueDate <= futureDate;
  });
};

// Alias for compatibility
export const getUpcomingExpenses = getUpcomingRecurringExpenses;

// Function to check due expenses (for compatibility)
export const checkDueExpenses = (): RecurringExpense[] => {
  return updateNextDueDates();
};
