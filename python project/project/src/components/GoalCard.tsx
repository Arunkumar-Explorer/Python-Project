import { FinancialGoal } from '../lib/supabase';
import { Target, TrendingUp, CreditCard, Calendar } from 'lucide-react';

interface GoalCardProps {
  goal: FinancialGoal;
}

export default function GoalCard({ goal }: GoalCardProps) {
  const progress = (goal.current_amount / goal.target_amount) * 100;
  const remaining = goal.target_amount - goal.current_amount;
  const daysUntilDeadline = Math.ceil(
    (new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const getCategoryIcon = () => {
    switch (goal.category) {
      case 'savings':
        return <Target className="w-5 h-5" />;
      case 'investment':
        return <TrendingUp className="w-5 h-5" />;
      case 'debt_payoff':
        return <CreditCard className="w-5 h-5" />;
    }
  };

  const getCategoryColor = () => {
    switch (goal.category) {
      case 'savings':
        return { bg: 'bg-blue-50', text: 'text-blue-600', bar: 'bg-blue-600' };
      case 'investment':
        return { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-emerald-600' };
      case 'debt_payoff':
        return { bg: 'bg-purple-50', text: 'text-purple-600', bar: 'bg-purple-600' };
    }
  };

  const colors = getCategoryColor();

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition">
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2 ${colors.bg} rounded-lg ${colors.text}`}>
          {getCategoryIcon()}
        </div>
        <span className={`px-3 py-1 ${colors.bg} ${colors.text} text-xs font-semibold rounded-full uppercase`}>
          {goal.priority}
        </span>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-1">{goal.title}</h3>
      <p className="text-sm text-gray-600 mb-4 capitalize">{goal.category.replace('_', ' ')}</p>

      <div className="space-y-3 mb-4">
        <div>
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="text-gray-600">Progress</span>
            <span className="font-semibold text-gray-900">{progress.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className={`h-full ${colors.bar} rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Current</span>
          <span className="font-semibold text-gray-900">${goal.current_amount.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Target</span>
          <span className="font-semibold text-gray-900">${goal.target_amount.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Remaining</span>
          <span className="font-semibold text-red-600">${remaining.toFixed(2)}</span>
        </div>
      </div>

      <div className={`flex items-center gap-2 ${colors.bg} ${colors.text} p-3 rounded-lg text-sm`}>
        <Calendar className="w-4 h-4" />
        <span className="font-medium">
          {daysUntilDeadline > 0
            ? `${daysUntilDeadline} days remaining`
            : daysUntilDeadline === 0
            ? 'Due today!'
            : 'Overdue'}
        </span>
      </div>
    </div>
  );
}
