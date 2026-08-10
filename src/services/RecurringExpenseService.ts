/**
 * Recurring-expense types and pure helpers.
 *
 * Recurring expenses live in the backend now and are reached through
 * hooks/api/useRecurringExpenses. The "which are due soon" and "roll the next
 * due date forward" logic moved server-side (GET /recurring-expenses/upcoming
 * and POST /recurring-expenses/:id/process), so only the shape and the
 * next-due-date calculation used by the form remain here.
 */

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
export const calculateNextDueDate = (
  startDate: Date,
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly',
): Date => {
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
