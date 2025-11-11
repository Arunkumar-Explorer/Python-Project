import { Transaction, Category } from '../lib/supabase';
import { ArrowUpCircle, ArrowDownCircle, Calendar, CreditCard } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onRefresh: () => void;
}

export default function TransactionList({ transactions, categories }: TransactionListProps) {
  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'Uncategorized';
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || 'Unknown';
  };

  const getCategoryColor = (categoryId: string | null) => {
    if (!categoryId) return '#6B7280';
    const category = categories.find((c) => c.id === categoryId);
    return category?.color || '#6B7280';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (transactions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CreditCard className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No transactions yet</h3>
        <p className="text-gray-600">Start tracking your finances by adding your first transaction</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="divide-y divide-gray-200">
        {transactions.map((transaction) => (
          <div
            key={transaction.id}
            className="p-4 hover:bg-gray-50 transition flex items-center justify-between"
          >
            <div className="flex items-center gap-4 flex-1">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${getCategoryColor(transaction.category_id)}20` }}
              >
                {transaction.type === 'income' ? (
                  <ArrowUpCircle
                    className="w-6 h-6"
                    style={{ color: getCategoryColor(transaction.category_id) }}
                  />
                ) : (
                  <ArrowDownCircle
                    className="w-6 h-6"
                    style={{ color: getCategoryColor(transaction.category_id) }}
                  />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-gray-900 truncate">{transaction.description}</p>
                  <span
                    className="px-2 py-1 text-xs font-medium rounded-full"
                    style={{
                      backgroundColor: `${getCategoryColor(transaction.category_id)}20`,
                      color: getCategoryColor(transaction.category_id),
                    }}
                  >
                    {getCategoryName(transaction.category_id)}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  {transaction.merchant && <span>{transaction.merchant}</span>}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(transaction.date)}
                  </span>
                  {transaction.is_recurring && (
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                      Recurring
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <p
                className={`text-lg font-bold ${
                  transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                }`}
              >
                {transaction.type === 'income' ? '+' : '-'}${Number(transaction.amount).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 capitalize">{transaction.payment_method.replace('_', ' ')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
