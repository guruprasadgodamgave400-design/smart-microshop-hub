import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { db, type CashBookEntry } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const CATEGORY_COLORS: Record<string, string> = {
  'Rent': '#2563EB',
  'Electricity': '#F59E0B',
  'Staff Salary': '#16A34A',
  'Vendor Payments': '#8B5CF6',
  'Transport': '#EC4899',
  'Marketing': '#06B6D4',
  'Maintenance': '#94A3B8',
  'Other': '#64748B',
};

const ExpenseManager: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const [expenses, setExpenses] = useState<CashBookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadExpenses = async () => {
    if (!store?.id) return;
    setIsLoading(true);
    try {
      const list = await db.cashBook
        .where('storeId')
        .equals(store.id)
        .filter(e => e.type === 'expense')
        .reverse()
        .sortBy('createdAt');
      setExpenses(list);
    } catch {
      setExpenses([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [store?.id]);

  const total = expenses.reduce((a, e) => a + e.amount, 0);

  // Group by category
  const categoryMap: Record<string, number> = {};
  for (const e of expenses) {
    categoryMap[e.category] = (categoryMap[e.category] || 0) + e.amount;
  }
  const expenseCategories = Object.entries(categoryMap).map(([name, amount]) => ({
    name,
    amount,
    color: CATEGORY_COLORS[name] || '#64748B',
  })).sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/cashbook')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-xl font-black text-slate-800 dark:text-white">Expense Manager</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {total > 0 ? `₹${total.toLocaleString('en-IN')} total expenses` : 'No expenses recorded yet'}
            </p>
          </div>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/expenses/new')}>
          Add Expense
        </Button>
      </div>

      {isLoading ? (
        <Card variant="elevated" padding="lg" className="flex flex-col items-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-slate-400 font-medium">Loading expenses...</p>
        </Card>
      ) : expenses.length === 0 ? (
        <Card variant="elevated" padding="lg" className="flex flex-col items-center py-16 text-center">
          <p className="text-slate-400 text-4xl mb-4">💰</p>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No expenses recorded yet.</p>
          <Button size="sm" className="mt-4" onClick={() => navigate('/expenses/new')}>Record First Expense</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Donut Chart */}
          <Card variant="elevated" padding="md">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Expense Breakdown</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={expenseCategories} dataKey="amount" cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={2}>
                  {expenseCategories.map((c, i) => <Cell key={i} fill={c.color} />)}
                </Pie>
                <Tooltip
                  formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, '']}
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          {/* Category Breakdown */}
          <Card variant="elevated" padding="md">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">By Category</h3>
            <div className="space-y-3">
              {expenseCategories.map(cat => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                      {cat.name}
                    </span>
                    <span className="text-xs font-black text-slate-800 dark:text-white">₹{cat.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${(cat.amount / total) * 100}%`, background: cat.color }}
                    />
                  </div>
                  <p className="text-2xs text-slate-400 font-medium mt-0.5">
                    {((cat.amount / total) * 100).toFixed(1)}% of total
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Expenses List */}
          <Card variant="elevated" padding="md" className="md:col-span-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Recent Expenses</h3>
            <div className="space-y-2">
              {expenses.slice(0, 20).map(e => (
                <div key={e.id} className="flex items-center gap-4 py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                  <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: (CATEGORY_COLORS[e.category] || '#64748B') + '20' }}>
                    <span className="text-sm">💸</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{e.description || e.category}</p>
                    <p className="text-xs text-slate-400 font-medium">
                      {new Date(e.entryDate || e.createdAt).toLocaleDateString('en-IN')} · {e.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="neutral" className="text-2xs capitalize">{e.paymentMethod?.replace('_', ' ') || 'Cash'}</Badge>
                    <p className="text-sm font-black text-danger">-₹{e.amount.toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

export default ExpenseManager;
