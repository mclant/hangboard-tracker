import type { SupabaseClient } from '@supabase/supabase-js';
import { queryOptions, type QueryKey } from '@tanstack/react-query';

import { isSupabaseConfigured } from '@/config/env';
import { getSupabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type SupabaseQuery<TData> = (
  client: SupabaseClient<Database>,
  signal: AbortSignal,
) => PromiseLike<{ data: TData | null; error: unknown }>;

// Queries pass the signal to .abortSignal() so TanStack Query can cancel requests.
export function supabaseQueryOptions<TData>(queryKey: QueryKey, query: SupabaseQuery<TData>) {
  return queryOptions({
    queryKey,
    enabled: isSupabaseConfigured,
    queryFn: async ({ signal }) => {
      const { data, error } = await query(getSupabase(), signal);
      if (error) throw error;
      return data;
    },
  });
}
