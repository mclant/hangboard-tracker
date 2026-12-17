import { toLocalDateKey } from '@/lib/local-date';
import { supabaseQueryOptions } from '@/lib/supabase-query';
import type { Database } from '@/types/database';

export type SessionLog = Pick<
  Database['public']['Tables']['SessionLogs']['Row'],
  'id' | 'created_at' | 'workout_date' | 'edge_size_mm' | 'sets'
>;
export type WorkoutSet = { weight_kg: number; reps: number };

export const sessionLogColumns = 'id, created_at, workout_date, edge_size_mm, sets';

export function getSessionLogDate(log: SessionLog) {
  return log.workout_date ?? toLocalDateKey(new Date(log.created_at));
}

export function getWorkoutSets(sets: SessionLog['sets']): WorkoutSet[] {
  if (!Array.isArray(sets)) return [];

  return sets.flatMap((set) => {
    if (!set || typeof set !== 'object' || Array.isArray(set)) return [];
    const { weight_kg, reps } = set;
    return typeof weight_kg === 'number' && typeof reps === 'number' ? [{ weight_kg, reps }] : [];
  });
}

export const sessionLogsQueryKey = (userId: string | null) => ['session-logs', userId] as const;

export function sessionLogsQueryOptions(userId: string | null) {
  const options = supabaseQueryOptions(sessionLogsQueryKey(userId), async (client, signal) => {
    const logs: SessionLog[] = [];
    if (!userId) return { data: logs, error: null };

    for (let cursor: string | undefined; ; ) {
      const query = client
        .from('SessionLogs')
        .select(sessionLogColumns)
        .eq('user_id', userId)
        .order('id')
        .limit(1000)
        .abortSignal(signal);
      const { data, error } = await (cursor ? query.gt('id', cursor) : query);
      if (error) return { data: null, error };

      const lastLog = data.at(-1);
      if (!lastLog) return { data: logs, error: null };
      logs.push(...data);
      cursor = lastLog.id;
    }
  });

  return { ...options, enabled: options.enabled && userId !== null };
}
