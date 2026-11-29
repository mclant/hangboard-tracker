import type { SupabaseClient } from '@supabase/supabase-js';
import { queryOptions, type QueryKey } from '@tanstack/react-query';

import { isSupabaseConfigured } from '@/config/env';
import { getSupabase } from '@/lib/supabase';
import type { Database } from '@/types/database';

type SupabaseQuery<TData> = (
  client: SupabaseClient<Database>,
  signal: AbortSignal,
) => PromiseLike<{ data: TData | null; error: unknown }>;

// Future feature queries supply the table/filter and pass signal to .abortSignal().
// No tables or requests are assumed before the real database schema is supplied.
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
