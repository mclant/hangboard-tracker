import { useMutation, useQueryClient } from '@tanstack/react-query';

import { sessionLogColumns, sessionLogsQueryKey, type SessionLog, type WorkoutSet } from '@/lib/session-logs';
import { getSupabase } from '@/lib/supabase';

type WorkoutDetails = {
  workout_date: string;
  edge_size_mm: number;
  sets: WorkoutSet[];
};

type SessionLogChange =
  | { action: 'create'; workout: WorkoutDetails }
  | { action: 'update'; id: string; workout: WorkoutDetails }
  | { action: 'delete'; id: string };

export function useSessionLogMutation(userId: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    networkMode: 'always',
    mutationFn: async (change: SessionLogChange) => {
      if (!userId) throw new Error('Sign in to manage your workout logs.');

      const logs = getSupabase().from('SessionLogs');

      if (change.action === 'delete') {
        const { error } = await logs.delete().eq('id', change.id).eq('user_id', userId).select('id').single();
        if (error) throw error;
        return null;
      }

      const request = change.action === 'update'
        ? logs.update(change.workout).eq('id', change.id).eq('user_id', userId)
        : logs.insert({ ...change.workout, user_id: userId });
      const { data, error } = await request.select(sessionLogColumns).single();
      if (error) throw error;
      return data;
    },
    onSuccess: async (updatedLog, change) => {
      const queryKey = sessionLogsQueryKey(userId);
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<SessionLog[]>(queryKey, (logs) => {
        if (!logs) return logs;
        if (change.action === 'delete') return logs.filter(({ id }) => id !== change.id);
        if (!updatedLog) return logs;
        return [...logs.filter(({ id }) => id !== updatedLog.id), updatedLog];
      });
      void queryClient.invalidateQueries({ queryKey });
    },
  });
}
