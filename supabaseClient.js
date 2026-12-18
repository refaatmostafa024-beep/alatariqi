import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://slvepxryzfobweomogns.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_JSAuH1bGpChlJLPQ8kUJHw_uZRMacEo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
