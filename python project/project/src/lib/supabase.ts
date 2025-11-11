import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string | null;
  amount: number;
  type: 'income' | 'expense';
  description: string;
  date: string;
  merchant: string;
  payment_method: string;
  is_recurring: boolean;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string | null;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
  budget_limit: number | null;
  is_default: boolean;
  created_at: string;
}

export interface AIInsight {
  id: string;
  user_id: string;
  insight_type: 'spending_pattern' | 'saving_opportunity' | 'anomaly' | 'prediction';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  category_id: string | null;
  amount_impact: number | null;
  confidence_score: number | null;
  is_read: boolean;
  created_at: string;
  expires_at: string | null;
}

export interface FinancialGoal {
  id: string;
  user_id: string;
  title: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  category: 'savings' | 'investment' | 'debt_payoff';
  priority: 'high' | 'medium' | 'low';
  is_completed: boolean;
  created_at: string;
  completed_at: string | null;
}

export interface UserProfile {
  id: string;
  full_name: string;
  currency: string;
  monthly_budget: number;
  created_at: string;
  updated_at: string;
}
