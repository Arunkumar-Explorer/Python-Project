import { AIInsight } from '../lib/supabase';
import { TrendingUp, PiggyBank, AlertTriangle, Target } from 'lucide-react';

interface InsightCardProps {
  insight: AIInsight;
}

export default function InsightCard({ insight }: InsightCardProps) {
  const getInsightIcon = () => {
    switch (insight.insight_type) {
      case 'spending_pattern':
        return <TrendingUp className="w-5 h-5" />;
      case 'saving_opportunity':
        return <PiggyBank className="w-5 h-5" />;
      case 'anomaly':
        return <AlertTriangle className="w-5 h-5" />;
      case 'prediction':
        return <Target className="w-5 h-5" />;
      default:
        return <TrendingUp className="w-5 h-5" />;
    }
  };

  const getPriorityStyles = () => {
    switch (insight.priority) {
      case 'high':
        return {
          border: 'border-red-200',
          bg: 'bg-red-50',
          text: 'text-red-600',
          badge: 'bg-red-100 text-red-700',
        };
      case 'medium':
        return {
          border: 'border-yellow-200',
          bg: 'bg-yellow-50',
          text: 'text-yellow-600',
          badge: 'bg-yellow-100 text-yellow-700',
        };
      case 'low':
        return {
          border: 'border-emerald-200',
          bg: 'bg-emerald-50',
          text: 'text-emerald-600',
          badge: 'bg-emerald-100 text-emerald-700',
        };
    }
  };

  const styles = getPriorityStyles();

  return (
    <div className={`${styles.bg} ${styles.border} border rounded-xl p-6 hover:shadow-md transition`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2 ${styles.bg} rounded-lg ${styles.text}`}>
          {getInsightIcon()}
        </div>
        <span className={`px-3 py-1 ${styles.badge} text-xs font-semibold rounded-full uppercase`}>
          {insight.priority}
        </span>
      </div>

      <h3 className="text-lg font-bold text-gray-900 mb-2">{insight.title}</h3>
      <p className="text-gray-700 text-sm mb-4 leading-relaxed">{insight.description}</p>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        {insight.amount_impact !== null && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Impact</p>
            <p className="font-semibold text-gray-900">${Math.abs(insight.amount_impact).toFixed(2)}</p>
          </div>
        )}
        {insight.confidence_score !== null && (
          <div>
            <p className="text-xs text-gray-500 mb-1">Confidence</p>
            <p className="font-semibold text-gray-900">{(insight.confidence_score * 100).toFixed(0)}%</p>
          </div>
        )}
      </div>
    </div>
  );
}
