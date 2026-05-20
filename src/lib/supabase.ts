import { createClient } from '@supabase/supabase-js';

// Suas chaves reais do Supabase integradas!
const supabaseUrl = 'https://qjlyahhikiwgiwnettvf.supabase.co';
const supabaseAnonKey = 'sb_publishable_mABRanGpVSiuBn6sUNwF9A_JvvQfBme';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
