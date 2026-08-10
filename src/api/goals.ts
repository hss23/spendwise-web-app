/**
 * Savings-goal endpoints plus the adapters between the frontend's SavingsGoal
 * shape and the backend's Goal document.
 */
import { api } from '../lib/apiClient';
import { SavingsGoal } from '../services/SavingsGoalService';

/** Backend GoalCategory enum (spendwise-backend goal.schema.ts). */
const GOAL_CATEGORIES = [
  'VACATION',
  'EMERGENCY_FUND',
  'HOUSE_DOWN_PAYMENT',
  'CAR_PURCHASE',
  'EDUCATION',
  'RETIREMENT',
  'DEBT_PAYOFF',
  'INVESTMENT',
  'OTHER',
] as const;

type GoalCategory = (typeof GOAL_CATEGORIES)[number];

export interface ApiGoal {
  _id: string;
  name: string;
  description?: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  category: GoalCategory;
  status: string;
  createdAt: string;
}

/**
 * The goal form's category ids (see SavingsGoalForm) mapped onto the backend
 * enum. `wedding` and `gadget` have no counterpart and fall through to OTHER.
 */
const UI_TO_API_CATEGORY: Record<string, GoalCategory> = {
  vacation: 'VACATION',
  emergency: 'EMERGENCY_FUND',
  education: 'EDUCATION',
  home: 'HOUSE_DOWN_PAYMENT',
  car: 'CAR_PURCHASE',
  retirement: 'RETIREMENT',
  wedding: 'OTHER',
  gadget: 'OTHER',
  other: 'OTHER',
};

const API_TO_UI_CATEGORY: Record<GoalCategory, string> = {
  VACATION: 'vacation',
  EMERGENCY_FUND: 'emergency',
  EDUCATION: 'education',
  HOUSE_DOWN_PAYMENT: 'home',
  CAR_PURCHASE: 'car',
  RETIREMENT: 'retirement',
  DEBT_PAYOFF: 'other',
  INVESTMENT: 'other',
  OTHER: 'other',
};

const toApiCategory = (category?: string): GoalCategory => {
  if (!category) return 'OTHER';
  const key = category.trim().toLowerCase();
  if (UI_TO_API_CATEGORY[key]) return UI_TO_API_CATEGORY[key];

  // Tolerate a raw enum value round-tripping back in.
  const normalised = category.trim().toUpperCase().replace(/[\s-]+/g, '_');
  return (GOAL_CATEGORIES as readonly string[]).includes(normalised)
    ? (normalised as GoalCategory)
    : 'OTHER';
};

const toDisplayCategory = (category?: GoalCategory): string =>
  category ? API_TO_UI_CATEGORY[category] ?? 'other' : 'other';

export const toSavingsGoal = (goal: ApiGoal): SavingsGoal => ({
  id: goal._id,
  name: goal.name,
  targetAmount: goal.targetAmount,
  currentAmount: goal.currentAmount ?? 0,
  targetDate: goal.deadline,
  category: toDisplayCategory(goal.category),
  createdAt: goal.createdAt,
});

const toCreatePayload = (goal: Omit<SavingsGoal, 'id' | 'createdAt'>) => ({
  name: goal.name,
  targetAmount: goal.targetAmount,
  ...(goal.targetDate ? { deadline: new Date(goal.targetDate).toISOString() } : {}),
  category: toApiCategory(goal.category),
});

export const fetchGoals = async (): Promise<SavingsGoal[]> => {
  const goals = (await api.get<ApiGoal[]>('/goals')) ?? [];
  return goals.map(toSavingsGoal);
};

export const createGoal = async (
  goal: Omit<SavingsGoal, 'id' | 'createdAt'>,
): Promise<SavingsGoal> => {
  const created = await api.post<ApiGoal>('/goals', toCreatePayload(goal));

  // currentAmount is not accepted on create, so seed it with a contribution.
  if (goal.currentAmount > 0) {
    const funded = await api.post<ApiGoal>(`/goals/${created._id}/contribute`, {
      amount: goal.currentAmount,
    });
    return toSavingsGoal(funded);
  }

  return toSavingsGoal(created);
};

export const updateGoal = async (goal: SavingsGoal): Promise<SavingsGoal> => {
  const updated = await api.patch<ApiGoal>(`/goals/${goal.id}`, {
    name: goal.name,
    targetAmount: goal.targetAmount,
    ...(goal.targetDate ? { deadline: new Date(goal.targetDate).toISOString() } : {}),
    category: toApiCategory(goal.category),
  });
  return toSavingsGoal(updated);
};

/**
 * The API exposes contributions as deltas, while the UI edits the running
 * total, so send the difference.
 */
export const contributeToGoal = async (id: string, delta: number): Promise<SavingsGoal> => {
  const updated = await api.post<ApiGoal>(`/goals/${id}/contribute`, { amount: delta });
  return toSavingsGoal(updated);
};

export const deleteGoal = async (id: string): Promise<void> => {
  await api.del(`/goals/${id}`);
};
