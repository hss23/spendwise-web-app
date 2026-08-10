/**
 * Bridges the frontend's category slugs ('food', 'transport', ...) and the
 * backend's Category documents, which expenses and budgets reference by id.
 *
 * The mapping is deliberately **1:1**. The backend's ten seeded defaults do not
 * line up with the frontend taxonomy - it has no Housing or Other, and folds
 * Housing/Utilities into a single "Bills & Utilities" - so mapping onto them
 * would be lossy in both directions and would make two frontend budgets collide
 * on one backend category (BudgetsService.create rejects duplicates). Instead we
 * ensure exactly one category per slug, creating any that are missing.
 */
import { api } from './apiClient';

export interface ApiCategory {
  _id: string;
  name: string;
  description?: string;
  type: 'EXPENSE' | 'INCOME';
  color: string;
  icon: string;
  isDefault: boolean;
  isActive: boolean;
}

/** The frontend taxonomy, matching the pickers in ExpenseForm and BudgetForm. */
export const CATEGORY_SLUGS = [
  'food',
  'transport',
  'housing',
  'utilities',
  'entertainment',
  'shopping',
  'health',
  'education',
  'travel',
  // Offered by the recurring-expense form only, not the one-off expense form.
  'bills',
  'other',
] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export const FALLBACK_SLUG: CategorySlug = 'other';

/**
 * Slug -> the backend category it is stored as. Names are chosen to match the
 * backend's own defaults where one exists, so we reuse rather than duplicate.
 */
const SLUG_DEFINITIONS: Record<CategorySlug, { name: string; color: string; icon: string }> = {
  food: { name: 'Food & Dining', color: '#10B981', icon: '🍽️' },
  transport: { name: 'Transportation', color: '#F59E0B', icon: '🚗' },
  housing: { name: 'Housing', color: '#3B82F6', icon: '🏠' },
  utilities: { name: 'Utilities', color: '#6366F1', icon: '💡' },
  entertainment: { name: 'Entertainment', color: '#EC4899', icon: '🎬' },
  shopping: { name: 'Shopping', color: '#8B5CF6', icon: '🛍️' },
  health: { name: 'Healthcare', color: '#EF4444', icon: '⚕️' },
  education: { name: 'Education', color: '#0EA5E9', icon: '📚' },
  travel: { name: 'Travel', color: '#F97316', icon: '✈️' },
  bills: { name: 'Bills & Subscriptions', color: '#8B5CF6', icon: '🧾' },
  other: { name: 'Other', color: '#64748B', icon: '📦' },
};

export interface CategoryMap {
  /** Slug -> category id. */
  idBySlug: Record<string, string>;
  /** Category id -> slug. */
  slugById: Record<string, string>;
}

/**
 * Fetch the user's categories and make sure every slug has one, creating the
 * missing ones. Cache the result with React Query - it changes rarely.
 */
export const loadCategoryMap = async (): Promise<CategoryMap> => {
  const existing = (await api.get<ApiCategory[]>('/categories')) ?? [];
  const byName = new Map(existing.map((category) => [category.name, category]));

  const missing = CATEGORY_SLUGS.filter((slug) => !byName.has(SLUG_DEFINITIONS[slug].name));

  // Created sequentially: CategoriesService rejects duplicate names, and a
  // parallel burst against a fresh account races itself into 400s.
  for (const slug of missing) {
    const definition = SLUG_DEFINITIONS[slug];
    try {
      const created = await api.post<ApiCategory>('/categories', {
        name: definition.name,
        description: definition.name,
        type: 'EXPENSE',
        color: definition.color,
        icon: definition.icon,
      });
      if (created?._id) byName.set(definition.name, created);
    } catch {
      // Most likely a duplicate created by a concurrent tab - re-read below.
    }
  }

  const refreshed = missing.length > 0 ? ((await api.get<ApiCategory[]>('/categories')) ?? []) : existing;

  return buildMap(refreshed);
};

export const buildMap = (categories: ApiCategory[]): CategoryMap => {
  const idByName = new Map(categories.map((category) => [category.name, category._id]));

  const idBySlug: Record<string, string> = {};
  const slugById: Record<string, string> = {};

  for (const slug of CATEGORY_SLUGS) {
    const id = idByName.get(SLUG_DEFINITIONS[slug].name);
    if (!id) continue;
    idBySlug[slug] = id;
    slugById[id] = slug;
  }

  return { idBySlug, slugById };
};

/** Resolve a slug to a category id, falling back to 'other'. */
export const categoryIdForSlug = (map: CategoryMap | undefined, slug: string): string | undefined => {
  if (!map) return undefined;
  return map.idBySlug[slug] ?? map.idBySlug[FALLBACK_SLUG];
};

/** Resolve a category id (or a populated category object) back to a slug. */
export const slugForCategoryId = (
  map: CategoryMap | undefined,
  category: string | { _id?: string } | undefined | null,
): string => {
  if (!category) return FALLBACK_SLUG;
  const id = typeof category === 'string' ? category : category._id;
  if (!id) return FALLBACK_SLUG;
  // Expenses created before the backend existed may still hold a raw slug.
  if (!map) return CATEGORY_SLUGS.includes(id as CategorySlug) ? id : FALLBACK_SLUG;
  return map.slugById[id] ?? (CATEGORY_SLUGS.includes(id as CategorySlug) ? id : FALLBACK_SLUG);
};

/** React Query key for the category map. */
export const categoryMapQueryKey = ['categories', 'map'] as const;
