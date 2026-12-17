import { isAuthSessionMissingError } from '@supabase/supabase-js';

import { getSupabase } from '@/lib/supabase';

export async function getCurrentUser() {
  const { data, error } = await getSupabase().auth.getUser();
  if (!error) return data.user;
  if (isAuthSessionMissingError(error)) return null;

  switch (error.code) {
    case 'bad_jwt':
    case 'session_not_found':
    case 'session_expired':
    case 'refresh_token_not_found':
    case 'refresh_token_already_used':
    case 'user_not_found':
    case 'user_banned':
      return null;
    default:
      throw error;
  }
}
