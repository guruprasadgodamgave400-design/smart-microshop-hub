import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Phone, Users, Loader2, ChevronRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { useCustomerStore } from '../../store/useCustomerStore';
import { useAuthStore } from '../../store/useAuthStore';

const tierColors: Record<string, string> = {
  gold:   'text-yellow-500',
  silver: 'text-slate-400',
  bronze: 'text-amber-700',
};

const tierEmoji: Record<string, string> = {
  gold: '👑', silver: '⭐', bronze: '🥉',
};

const CustomerList: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const { customers, isLoading, loadCustomers } = useCustomerStore();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'credit' | 'overdue'>('all');

  useEffect(() => {
    if (store?.id) {
      loadCustomers(store.id);
    }
  }, [store?.id]);

  const filtered = customers.filter(c => {
    const matchSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search);
    if (filter === 'credit')  return matchSearch && c.outstandingAmount > 0;
    if (filter === 'overdue') return matchSearch && c.outstandingAmount > c.creditLimit;
    return matchSearch;
  });

  const totalOutstanding = customers.reduce((a, c) => a + c.outstandingAmount, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Customers</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            {customers.length} registered · ₹{totalOutstanding.toLocaleString('en-IN')} outstanding credit
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" icon={<Users className="h-3.5 w-3.5" />} onClick={() => navigate('/customers/groups')}>
            Groups
          </Button>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/customers/new')}>
            Add Customer
          </Button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Credit Due',      value: `₹${totalOutstanding.toLocaleString('en-IN')}`,                         color: 'text-danger',  bg: 'bg-danger/10' },
          { label: 'Customers with Credit', value: customers.filter(c => c.outstandingAmount > 0).length.toString(),         color: 'text-warning', bg: 'bg-warning/10' },
          { label: 'Overdue Limits',        value: customers.filter(c => c.outstandingAmount > c.creditLimit).length.toString(), color: 'text-danger',  bg: 'bg-danger/10' },
        ].map(s => (
          <Card key={s.label} variant="default" padding="sm">
            <p className="text-xs text-slate-400 font-medium">{s.label}</p>
            <p className={`text-xl font-black mt-1 ${s.color}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="sm:max-w-xs w-full">
          <Input
            placeholder="Search name or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            icon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'credit', 'overdue'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${
                filter === f
                  ? 'bg-primary border-primary text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f === 'credit' ? 'Has Credit' : f}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {isLoading && customers.length === 0 && (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-slate-400 font-medium">Loading customers...</p>
        </Card>
      )}

      {/* Customer List */}
      {!isLoading && (
        <div className="space-y-2">
          {filtered.map(customer => (
            <Card key={customer.id} variant="interactive" padding="md" onClick={() => navigate(`/customers/${customer.id}`)}>
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-full bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center flex-shrink-0 font-black text-primary text-base">
                  {customer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{customer.name}</p>
                    <span className={`text-sm ${tierColors[customer.loyaltyTier] || ''}`}>
                      {tierEmoji[customer.loyaltyTier] || ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                      <Phone className="h-3 w-3" /> {customer.phone}
                    </span>
                    {customer.groupTags.map(tag => (
                      <span key={tag} className="text-2xs font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded-md">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className={`text-base font-black ${customer.outstandingAmount > 0 ? 'text-danger' : 'text-success'}`}>
                    {customer.outstandingAmount > 0 ? `₹${customer.outstandingAmount.toLocaleString('en-IN')}` : 'Clear'}
                  </p>
                  <div className="flex items-center gap-1.5 justify-end mt-0.5">
                    <span className="text-2xs text-slate-400 font-medium">Limit: ₹{customer.creditLimit.toLocaleString()}</span>
                    {customer.outstandingAmount > customer.creditLimit && (
                      <Badge variant="danger" className="text-2xs">Exceeded</Badge>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}

          {filtered.length === 0 && !isLoading && (
            <Card variant="default" padding="lg" className="flex flex-col items-center py-12 text-center">
              <Users className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {customers.length === 0
                  ? 'No customers yet. Add your first customer.'
                  : 'No customers match your filter.'}
              </p>
              {customers.length === 0 && (
                <Button size="sm" className="mt-4" onClick={() => navigate('/customers/new')}>
                  Add First Customer
                </Button>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerList;
