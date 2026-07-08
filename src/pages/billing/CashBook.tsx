import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, TrendingUp, TrendingDown, IndianRupee, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { db, type CashBookEntry } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const CashBook: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const [entries, setEntries] = useState<CashBookEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'income' | 'expense'>('all');

  const loadEntries = async () => {
    if (!store?.id) return;
    setIsLoading(true);
    try {
      const list = await db.cashBook
        .where('storeId')
        .equals(store.id)
        .reverse()
        .sortBy('createdAt');
      setEntries(list);
    } catch {
      setEntries([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadEntries();
  }, [store?.id]);

  const totalIncome = entries.filter(e => e.type === 'income').reduce((a, e) => a + e.amount, 0);
  const totalExpense = entries.filter(e => e.type === 'expense').reduce((a, e) => a + e.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const filtered = activeTab === 'all' ? entries : entries.filter(e => e.type === activeTab);

  // Build last-7-days chart data
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().substring(0, 10);
    const dayEntries = entries.filter(e => e.entryDate === ds);
    return {
      date: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      income: dayEntries.filter(e => e.type === 'income').reduce((a, e) => a + e.amount, 0),
      expense: dayEntries.filter(e => e.type === 'expense').reduce((a, e) => a + e.amount, 0),
    };
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Cash Book</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Income, expenses &amp; daily closing</p>
        </div>
        <div className="flex gap-2.5">
          <Button size="sm" variant="outline" onClick={() => navigate('/expenses')}>Expenses</Button>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/expenses/new')}>Add Entry</Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card variant="elevated" padding="md" className="border-success/20 bg-success/5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-success/20 flex items-center justify-center">
              <ArrowUpRight className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Income</p>
              <p className="text-xl font-black text-success">₹{totalIncome.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md" className="border-danger/20 bg-danger/5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-danger/20 flex items-center justify-center">
              <ArrowDownRight className="h-5 w-5 text-danger" />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Expense</p>
              <p className="text-xl font-black text-danger">₹{totalExpense.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </Card>
        <Card variant="elevated" padding="md" className={`${netBalance >= 0 ? 'border-primary/20 bg-primary/5' : 'border-danger/20 bg-danger/5'}`}>
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${netBalance >= 0 ? 'bg-primary/20' : 'bg-danger/20'}`}>
              <IndianRupee className={`h-5 w-5 ${netBalance >= 0 ? 'text-primary' : 'text-danger'}`} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Net Balance</p>
              <p className={`text-xl font-black ${netBalance >= 0 ? 'text-primary' : 'text-danger'}`}>
                {netBalance >= 0 ? '+' : ''}₹{netBalance.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Weekly Chart */}
      {entries.length > 0 && (
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">7-Day Cash Flow</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={last7Days} barSize={18}>
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip
                formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, '']}
                contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 10, fontSize: 12 }}
              />
              <Bar dataKey="income" fill="#16A34A" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expense" fill="#DC2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><span className="h-2 w-3 rounded-sm bg-success inline-block" />Income</span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"><span className="h-2 w-3 rounded-sm bg-danger inline-block" />Expense</span>
          </div>
        </Card>
      )}

      {/* Tabs + Entries */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['all', 'income', 'expense'] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-primary shadow-sm' : 'text-slate-500 dark:text-slate-400'}`}>
            {tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-slate-400 font-medium">Loading cash book...</p>
        </Card>
      ) : (
        <Card variant="elevated" padding="none">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <IndianRupee className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {entries.length === 0 ? 'No entries yet. Start by creating a bill or adding an expense.' : `No ${activeTab} entries found.`}
              </p>
              {entries.length === 0 && (
                <div className="flex gap-2 mt-4">
                  <Button size="sm" onClick={() => navigate('/billing/new')}>Create Bill</Button>
                  <Button size="sm" variant="outline" onClick={() => navigate('/expenses/new')}>Add Expense</Button>
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-slate-100 dark:border-slate-700 text-xs font-bold text-slate-400 uppercase tracking-wide">
                <div className="col-span-4">Description</div>
                <div className="col-span-3">Category</div>
                <div className="col-span-2 text-center">Method</div>
                <div className="col-span-3 text-right">Amount</div>
              </div>
              {filtered.map(entry => (
                <div key={entry.id} className="grid grid-cols-12 gap-4 px-5 py-4 border-b border-slate-50 dark:border-slate-800/50 last:border-0 items-center hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
                  <div className="col-span-4">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{entry.description}</p>
                    <p className="text-xs text-slate-400 font-medium">{new Date(entry.entryDate || entry.createdAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="col-span-3">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md truncate block">
                      {entry.category}
                    </span>
                  </div>
                  <div className="col-span-2 text-center">
                    <Badge variant="neutral" className="text-2xs capitalize">{entry.paymentMethod?.replace('_', ' ') || 'Cash'}</Badge>
                  </div>
                  <div className="col-span-3 text-right">
                    <p className={`text-base font-black ${entry.type === 'income' ? 'text-success' : 'text-danger'}`}>
                      {entry.type === 'income' ? '+' : '-'}₹{entry.amount.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default CashBook;
