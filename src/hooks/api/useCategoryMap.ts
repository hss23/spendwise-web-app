import { useQuery } from '@tanstack/react-query';
import { categoryMapQueryKey, loadCategoryMap } from '../../lib/categoryMap';
import { AuthService } from '../../services/AuthService';

/**
 * The slug <-> category-id map every other data hook depends on. It is fetched
 * once per session; categories only change when the user adds one.
 */
export const useCategoryMap = () =>
  useQuery({
    queryKey: categoryMapQueryKey,
    queryFn: loadCategoryMap,
    enabled: AuthService.isAuthenticated(),
    staleTime: Infinity,
    retry: 1,
  });
