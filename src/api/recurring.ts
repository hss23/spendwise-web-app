/**
 * Recurring-expense endpoints plus the adapters between the frontend's
 * RecurringExpense shape and the backend's document.
 */
import { api } from '../lib/apiClient';
import { CategoryMap, categoryIdForSlug, slugForCategoryId } from '../lib/categoryMap';
import { RecurringExpense } from '../services/RecurringExpenseService';

type ApiFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
type ApiPaymentMethod =
  | 'CASH'
  | 'CREDIT_CARD'
  | 'DEBIT_CARD'
  | 'BANK_TRANSFER'
  | 'DIGITAL_WALLET'
  | 'CHECK';

export interface ApiRecurringExpense {
  _id: string;
  title: string;
  amount: number;
  category: string | { _id: string };
  frequency: ApiFrequency;
  startDate: string;
  nextDueDate: string;
  paymentMethod: ApiPaymentMethod;
  isAutoPay?: boolean;
  reminderDaysBefore: number;
  notes?: string;
}

// The UI's lowercase frequency vs the backend enum.
const FREQUENCY_TO_API: Record<RecurringExpense['frequency'], ApiFrequency> = {
  daily: 'DAILY',
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  yearly: 'YEARLY',
};

const FREQUENCY_FROM_API: Record<ApiFrequency, RecurringExpense['frequency']> = {
  DAILY: 'daily',
  WEEKLY: 'weekly',
  MONTHLY: 'monthly',
  YEARLY: 'yearly',
};

// The UI's payment-method ids (see recurring/form/PaymentMethodField) vs the
// backend enum. The UI also offers 'autopay', which the backend models as a
// separate isAutoPay flag rather than a payment method - see toPayload.
const PAYMENT_TO_API: Record<string, ApiPaymentMethod> = {
  cash: 'CASH',
  credit: 'CREDIT_CARD',
  debit: 'DEBIT_CARD',
  digital: 'DIGITAL_WALLET',
  transfer: 'BANK_TRANSFER',
  check: 'CHECK',
  autopay: 'BANK_TRANSFER',
};

const AUTOPAY_ID = 'autopay';

const PAYMENT_FROM_API: Record<ApiPaymentMethod, string> = {
  CASH: 'cash',
  CREDIT_CARD: 'credit',
  DEBIT_CARD: 'debit',
  DIGITAL_WALLET: 'digital',
  BANK_TRANSFER: 'transfer',
  CHECK: 'check',
};

export const toRecurringExpense = (
  expense: ApiRecurringExpense,
  map: CategoryMap | undefined,
): RecurringExpense => ({
  id: expense._id,
  title: expense.title,
  amount: expense.amount,
  category: slugForCategoryId(map, expense.category),
  frequency: FREQUENCY_FROM_API[expense.frequency] ?? 'monthly',
  startDate: expense.startDate,
  nextDueDate: expense.nextDueDate,
  reminderDays: expense.reminderDaysBefore ?? 3,
  paymentMethod: expense.isAutoPay
    ? AUTOPAY_ID
    : PAYMENT_FROM_API[expense.paymentMethod] ?? 'cash',
  notes: expense.notes,
});

/**
 * nextDueDate is deliberately omitted: the API derives it from startDate and
 * frequency, and its ValidationPipe runs with forbidNonWhitelisted, so sending
 * an unknown property is a 400 rather than a silently ignored field.
 */
const toPayload = (expense: Omit<RecurringExpense, 'id'>, map: CategoryMap | undefined) => ({
  title: expense.title,
  amount: expense.amount,
  category: categoryIdForSlug(map, expense.category) ?? expense.category,
  frequency: FREQUENCY_TO_API[expense.frequency] ?? 'MONTHLY',
  startDate: new Date(expense.startDate).toISOString(),
  paymentMethod: PAYMENT_TO_API[expense.paymentMethod] ?? 'CASH',
  isAutoPay: expense.paymentMethod === AUTOPAY_ID,
  reminderDaysBefore: expense.reminderDays ?? 3,
  ...(expense.notes ? { notes: expense.notes } : {}),
});

export const fetchRecurringExpenses = async (
  map: CategoryMap | undefined,
): Promise<RecurringExpense[]> => {
  const expenses = (await api.get<ApiRecurringExpense[]>('/recurring-expenses')) ?? [];
  return expenses.map((expense) => toRecurringExpense(expense, map));
};

/** Server-side "due soon" list, replacing the old client-side calculation. */
export const fetchUpcomingRecurringExpenses = async (
  map: CategoryMap | undefined,
  days = 7,
): Promise<RecurringExpense[]> => {
  const expenses =
    (await api.get<ApiRecurringExpense[]>(`/recurring-expenses/upcoming?days=${days}`)) ?? [];
  return expenses.map((expense) => toRecurringExpense(expense, map));
};

export const createRecurringExpense = async (
  expense: Omit<RecurringExpense, 'id'>,
  map: CategoryMap | undefined,
): Promise<RecurringExpense> => {
  const created = await api.post<ApiRecurringExpense>('/recurring-expenses', toPayload(expense, map));
  return toRecurringExpense(created, map);
};

export const updateRecurringExpense = async (
  id: string,
  expense: Omit<RecurringExpense, 'id'>,
  map: CategoryMap | undefined,
): Promise<RecurringExpense> => {
  const updated = await api.patch<ApiRecurringExpense>(
    `/recurring-expenses/${id}`,
    toPayload(expense, map),
  );
  return toRecurringExpense(updated, map);
};

export const deleteRecurringExpense = async (id: string): Promise<void> => {
  await api.del(`/recurring-expenses/${id}`);
};

/** Materialise a due recurring expense into a real expense, server-side. */
export const processRecurringExpense = async (id: string): Promise<void> => {
  await api.post(`/recurring-expenses/${id}/process`);
};
