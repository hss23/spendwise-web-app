/**
 * Budget endpoints plus the adapters between the frontend's Budget shape
 * ({ id, category, amount }) and the backend's much wider Budget document.
 */
import { api } from '../lib/apiClient';
import { CategoryMap, categoryIdForSlug, slugForCategoryId } from '../lib/categoryMap';
import { Budget } from '../services/BudgetService';
import { getCategoryName } from '../utils/categoryUtils';

/** Shape returned by the API (spendwise-backend budget.schema.ts). */
export interface ApiBudget {
  _id: string;
  name: string;
  amount: number;
  spent: number;
  // Populated by BudgetsService.findAll, a raw id elsewhere.
  category: string | { _id: string; name: string };
  period: string;
  startDate: string;
  endDate: string;
  status: string;
  isActive: boolean;
}

export const toBudget = (budget: ApiBudget, map: CategoryMap | undefined): Budget => ({
  id: budget._id,
  category: slugForCategoryId(map, budget.category),
  amount: budget.amount,
});

/** Current calendar month, matching the frontend's monthly-budget semantics. */
const currentMonthRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
  return { startDate: start.toISOString(), endDate: end.toISOString() };
};

/**
 * The backend requires name/period/startDate/endDate, none of which the
 * frontend collects. Name is derived from the category (respecting any custom
 * rename the user set in Settings), and the period defaults to the current month.
 */
export const toCreatePayload = (budget: Budget, map: CategoryMap | undefined) => ({
  name: `${getCategoryName(budget.category)} budget`,
  category: categoryIdForSlug(map, budget.category) ?? budget.category,
  amount: budget.amount,
  period: 'MONTHLY',
  ...currentMonthRange(),
});

export const fetchBudgets = async (map: CategoryMap | undefined): Promise<Budget[]> => {
  const budgets = (await api.get<ApiBudget[]>('/budgets')) ?? [];
  return budgets.map((budget) => toBudget(budget, map));
};

/**
 * The frontend treats budgets as one-per-category and calls this for both
 * create and update, so resolve to an existing budget first. The backend
 * rejects a second active budget for the same category and period.
 */
export const saveBudget = async (
  budget: Budget,
  map: CategoryMap | undefined,
  existing: Budget[],
): Promise<Budget> => {
  const match = existing.find((candidate) => candidate.category === budget.category);

  if (match) {
    const updated = await api.patch<ApiBudget>(`/budgets/${match.id}`, { amount: budget.amount });
    return toBudget(updated, map);
  }

  const created = await api.post<ApiBudget>('/budgets', toCreatePayload(budget, map));
  return toBudget(created, map);
};

export const deleteBudget = async (id: string): Promise<void> => {
  await api.del(`/budgets/${id}`);
};
