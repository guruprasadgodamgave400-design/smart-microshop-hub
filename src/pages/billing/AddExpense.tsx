import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, IndianRupee, Save, FileText } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { db, type CashBookEntry } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';
import { syncEngine } from '../../lib/sync';

const categories = ['Rent', 'Electricity', 'Staff Salary', 'Vendor Payments', 'Transport', 'Marketing', 'Maintenance', 'Other'];

const AddExpense: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const [category, setCategory] = useState('Electricity');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [method, setMethod] = useState<'cash' | 'upi' | 'bank_transfer'>('cash');
  const [isRecurring, setIsRecurring] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;
    if (!store?.id) { setError('Store not set up. Please complete onboarding.'); return; }
    setIsSaving(true);
    setError('');
    try {
      const now = new Date().toISOString();
      const entryId = `cash_${Math.random().toString(36).substring(2, 10)}`;
      const entry: CashBookEntry = {
        id: entryId,
        storeId: store.id,
        type: 'expense',
        category,
        amount: Number(amount),
        description: description.trim() || category,
        paymentMethod: method,
        entryDate: now.substring(0, 10),
        createdBy: localStorage.getItem('auth_user_id') || 'system',
        createdAt: now,
        _syncStatus: 'pending',
        _lastModified: Date.now(),
      };
      await db.cashBook.add(entry);
      await syncEngine.enqueue('cashBook', 'insert', entryId, entry);
      navigate('/expenses');
    } catch (err: any) {
      setError(err.message || 'Failed to save expense. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/expenses')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Record Expense</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Log store operational costs</p>
        </div>
      </div>

      <Card variant="elevated" padding="md">
        {error && (
          <div className="bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold mb-4">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
              Category *
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <Input
            label="Amount (₹) *"
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            icon={<IndianRupee className="h-4 w-4" />}
            required
            autoFocus
          />

          <Input
            label="Description / Notes"
            placeholder="e.g. Monthly electricity bill for June"
            value={description}
            onChange={e => setDescription(e.target.value)}
            icon={<FileText className="h-4 w-4" />}
          />

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wide mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['cash', 'upi', 'bank_transfer'] as const).map(m => (
                <button
                  type="button"
                  key={m}
                  onClick={() => setMethod(m)}
                  className={`py-2.5 rounded-xl text-xs font-bold border-2 capitalize transition-all ${method === m ? 'border-primary bg-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}
                >
                  {m === 'bank_transfer' ? 'Bank' : m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
            <div>
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Recurring Expense</p>
              <p className="text-xs text-slate-400 font-medium">Auto-log this expense monthly</p>
            </div>
            <button
              type="button"
              onClick={() => setIsRecurring(!isRecurring)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isRecurring ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isRecurring ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="pt-3 flex gap-3">
            <Button type="button" variant="outline" fullWidth onClick={() => navigate('/expenses')}>
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isSaving} icon={<Save className="h-4 w-4" />}>
              Save Expense
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddExpense;
