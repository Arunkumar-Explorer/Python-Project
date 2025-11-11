import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Transaction, Category, AIInsight, FinancialGoal } from '../lib/supabase';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PiggyBank,
  LogOut,
  Plus,
  Sparkles,
  Target,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import TransactionForm from './TransactionForm';
import InsightCard from './InsightCard';
import TransactionList from './TransactionList';
import CategoryChart from './CategoryChart';
import GoalCard from './GoalCard';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const [txRes, catRes, insightRes, goalRes] = await Promise.all([
        supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user!.id)
          .order('date', { ascending: false })
          .limit(50),
        supabase.from('categories').select('*').or(`user_id.eq.${user!.id},is_default.eq.true`),
        supabase
          .from('ai_insights')
          .select('*')
          .eq('user_id', user!.id)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('financial_goals')
          .select('*')
          .eq('user_id', user!.id)
          .eq('is_completed', false)
          .order('deadline', { ascending: true }),
      ]);

      if (txRes.data) setTransactions(txRes.data);
      if (catRes.data) setCategories(catRes.data);
      if (insightRes.data) setInsights(insightRes.data);
      if (goalRes.data) setGoals(goalRes.data);

      await fetchAnalytics();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-spending-trends?period=30`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAnalyticsData(data);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const generateInsights = async () => {
    try {
      const session = await supabase.auth.getSession();
      const token = session.data.session?.access_token;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-ai-insights`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        await loadData();
      }
    } catch (error) {
      console.error('Error generating insights:', error);
    }
  };

  const handleTransactionAdded = () => {
    setShowTransactionForm(false);
    loadData();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your financial data...</p>
        </div>
      </div>
    );
  }

  const totalIncome = analyticsData?.summary.totalIncome || 0;
  const totalExpense = analyticsData?.summary.totalExpense || 0;
  const netCashFlow = analyticsData?.summary.netCashFlow || 0;
  const savingsRate = analyticsData?.summary.savingsRate || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-8 h-8 text-emerald-600" />
              <span className="text-xl font-bold text-gray-900">Smart Finance</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={generateInsights}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition"
              >
                <Sparkles className="w-4 h-4" />
                Generate Insights
              </button>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Financial Overview</h1>
          <p className="text-gray-600">Track your spending, income, and financial goals</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Income</span>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">${totalIncome.toFixed(2)}</p>
            <p className="text-sm text-emerald-600 mt-1">Last 30 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Total Expenses</span>
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">${totalExpense.toFixed(2)}</p>
            <p className="text-sm text-red-600 mt-1">Last 30 days</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Net Cash Flow</span>
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
            <p className={`text-3xl font-bold ${netCashFlow >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              ${Math.abs(netCashFlow).toFixed(2)}
            </p>
            <p className="text-sm text-gray-500 mt-1">{netCashFlow >= 0 ? 'Surplus' : 'Deficit'}</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Savings Rate</span>
              <PiggyBank className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{savingsRate.toFixed(1)}%</p>
            <p className="text-sm text-gray-500 mt-1">Of total income</p>
          </div>
        </div>

        {insights.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-emerald-600" />
                AI Insights
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {insights.slice(0, 4).map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </div>
        )}

        {goals.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Target className="w-6 h-6 text-blue-600" />
                Financial Goals
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Recent Transactions</h2>
              <button
                onClick={() => setShowTransactionForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition font-medium"
              >
                <Plus className="w-4 h-4" />
                Add Transaction
              </button>
            </div>
            <TransactionList transactions={transactions} categories={categories} onRefresh={loadData} />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Spending by Category</h2>
            <CategoryChart data={analyticsData?.categoryBreakdown || []} />
          </div>
        </div>
      </main>

      {showTransactionForm && (
        <TransactionForm
          categories={categories}
          onClose={() => setShowTransactionForm(false)}
          onSuccess={handleTransactionAdded}
        />
      )}
    </div>
  );
}
