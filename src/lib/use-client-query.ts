import { useHydrated } from '@tanstack/react-router';
import { useQuery, type QueryKey, type UseQueryOptions } from '@tanstack/react-query';

/**
 * useQuery for data the server render did not have. A fast answer can arrive before React has hydrated the
 * page, and the first client render would then differ from the server HTML; so the result is held back until
 * hydration is done.
 */
export function useClientQuery<TData, TKey extends QueryKey>(options: UseQueryOptions<TData, Error, TData, TKey>) {
  const hydrated = useHydrated();
  const { data, isLoading, isError } = useQuery(options);
  return hydrated ? { data, isLoading, isError } : { data: undefined, isLoading: true, isError: false };
}
