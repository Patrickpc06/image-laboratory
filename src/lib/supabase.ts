const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Só cria o client se tiver URL real
let supabase: any = {
  auth: {
    signUp: async () => ({ data: null, error: { message: 'Supabase não configurado' } }),
    signInWithPassword: async () => ({ data: null, error: { message: 'Supabase não configurado' } }),
    signOut: async () => {},
  },
  from: () => ({
    select: () => ({ eq: () => ({ single: async () => ({ data: null, error: null }) }) }),
    insert: async () => ({ error: null }),
    upsert: async () => ({ error: null }),
  }),
  rpc: async () => ({ error: null }),
};

if (supabaseUrl && supabaseUrl !== 'your_supabase_url_here') {
  try {
    const { createClient } = await import('@supabase/supabase-js');
    supabase = createClient(supabaseUrl, supabaseAnonKey);
  } catch (e) {
    console.warn('Supabase não disponível, usando modo offline');
  }
}

export { supabase };

export const TRIAL_KEY = 'il_trial_used';
export function isTrialUsed(): boolean {
  return localStorage.getItem(TRIAL_KEY) === '1';
}
export function markTrialUsed(): void {
  localStorage.setItem(TRIAL_KEY, '1');
}