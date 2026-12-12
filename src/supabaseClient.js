import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://yvlgtkjstfbmpazfnogz.supabase.co';
const supabaseAnonKey = 'sb_publishable_n2C23y7P5FN-EL7JItVKDA_91P-afAm';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);