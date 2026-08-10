/**
 * Expense endpoints plus the adapters between the frontend's ExpenseData shape
 * and the backend's Expense document.
 */
import { api } from '../lib/apiClient';
import { CategoryMap, categoryIdForSlug, slugForCategoryId } from '../lib/categoryMap';
import { ExpenseData } from '../components/ExpenseForm';

/** Shape returned by the API (spendwise-backend expense.schema.ts). */
export interface ApiExpense {
  _id: string;
  amount: number;
  category: string;
  date: string;
  paymentMethod: string;
  notes?: string;
  receipt?: string;
}

export const toExpenseData = (expense: ApiExpense, map: CategoryMap | undefined): ExpenseData => ({
  id: expense._id,
  amount: expense.amount,
  category: slugForCategoryId(map, expense.category),
  date: new Date(expense.date),
  paymentMethod: expense.paymentMethod,
  notes: expense.notes ?? '',
  receiptUrl: expense.receipt,
});

/**
 * The backend has no field for `cardId`, `currency` or `originalAmount`; those
 * stay local (cards are a localStorage-only feature - there is no cards module).
 */
export const toCreatePayload = (expense: ExpenseData, map: CategoryMap | undefined) => ({
  amount: expense.amount,
  category: categoryIdForSlug(map, expense.category) ?? expense.category,
  date: new Date(expense.date).toISOString(),
  paymentMethod: expense.paymentMethod,
  ...(expense.notes ? { notes: expense.notes } : {}),
  ...(expense.receiptUrl ? { receipt: expense.receiptUrl } : {}),
});

export const fetchExpenses = async (map: CategoryMap | undefined): Promise<ExpenseData[]> => {
  const expenses = (await api.get<ApiExpense[]>('/expenses')) ?? [];
  return expenses
    .map((expense) => toExpenseData(expense, map))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
};

export const createExpense = async (
  expense: ExpenseData,
  map: CategoryMap | undefined,
): Promise<ExpenseData> => {
  const created = await api.post<ApiExpense>('/expenses', toCreatePayload(expense, map));
  return toExpenseData(created, map);
};

export const updateExpense = async (
  id: string,
  expense: ExpenseData,
  map: CategoryMap | undefined,
): Promise<ExpenseData> => {
  const updated = await api.patch<ApiExpense>(`/expenses/${id}`, toCreatePayload(expense, map));
  return toExpenseData(updated, map);
};

export const deleteExpense = async (id: string): Promise<void> => {
  await api.del(`/expenses/${id}`);
};
