import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Phone, CreditCard, Star, Plus, IndianRupee,
  MessageSquare, TrendingUp, Calendar, Loader2, AlertTriangle, Check, XCircle
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useCustomerStore } from '../../store/useCustomerStore';
import { useAuthStore } from '../../store/useAuthStore';
import { db, type CustomerCredit } from '../../lib/db';

const CustomerProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { store } = useAuthStore();
  const { customers, loadCustomers, recordCreditTransaction } = useCustomerStore();

  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'orders'>('overview');
  const [transactions, setTransactions] = useState<CustomerCredit[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);

  // Payment recording state
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'bank_transfer'>('cash');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (store?.id && customers.length === 0) {
      loadCustomers(store.id);
    }
  }, [store?.id]);

  // Load transaction history from IndexedDB when tab changes
  useEffect(() => {
    if (!id || activeTab !== 'transactions') return;
    setLoadingTx(true);
    db.customerCredits
      .where('customerId')
      .equals(id)
      .reverse()
      .sortBy('createdAt')
      .then(list => setTransactions(list))
      .catch(() => setTransactions([]))
      .finally(() => setLoadingTx(false));
  }, [id, activeTab]);

  const customer = customers.find(c => c.id === id);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const handleRecordPayment = async () => {
    if (!customer || !paymentAmount || Number(paymentAmount) <= 0 || !store?.id) return;
    setPaymentLoading(true);
    try {
      await recordCreditTransaction(
        customer.id,
        store.id,
        'payment',
        Number(paymentAmount),
        paymentMethod,
        paymentNotes || undefined
      );
      setPaymentOpen(false);
      setPaymentAmount('');
      setPaymentNotes('');
      showSuccess(`₹${Number(paymentAmount).toLocaleString('en-IN')} payment recorded successfully`);
      // Refresh transactions if tab is open
      if (activeTab === 'transactions') {
        const list = await db.customerCredits.where('customerId').equals(customer.id).reverse().sortBy('createdAt');
        setTransactions(list);
      }
    } catch (e: any) {
      showError(e.message || 'Failed to record payment');
    } finally {
      setPaymentLoading(false);
    }
  };

  // Loading state
  if (customers.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Not found
  if (!customer) {
    return (
      <div className="space-y-5 max-w-3xl">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/customers')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Customer Not Found</h1>
        </div>
        <Card variant="elevated" padding="lg" className="text-center py-12">
          <AlertTriangle className="h-10 w-10 text-warning mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">Customer with ID <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">{id}</code> was not found.</p>
          <Button className="mt-6" onClick={() => navigate('/customers')}>Back to Customers</Button>
        </Card>
      </div>
    );
  }

  const creditUtil = customer.creditLimit > 0 ? Math.min((customer.outstandingAmount / customer.creditLimit) * 100, 100) : 0;
  const avgOrderValue = customer.totalOrders > 0 ? Math.round(customer.totalSpent / customer.totalOrders) : 0;

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/customers')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Customer Profile</h1>
      </div>

      {/* Toast messages */}
      {successMsg && (
        <div className="bg-success/10 border border-success/20 rounded-xl px-4 py-3 text-sm text-success font-semibold flex items-center gap-2">
          <Check className="h-4 w-4" /> {successMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-danger/10 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger font-semibold flex items-center gap-2">
          <XCircle className="h-4 w-4" /> {errorMsg}
        </div>
      )}

      {/* Profile Card */}
      <Card variant="elevated" padding="md">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-white text-2xl font-black flex-shrink-0">
            {customer.name.charAt(0)}
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="text-xl font-black text-slate-800 dark:text-white">{customer.name}</h2>
              <span className="text-xl">{customer.loyaltyTier === 'gold' ? '👑' : customer.loyaltyTier === 'silver' ? '⭐' : '🥉'}</span>
              {customer.groupTags.map(tag => (
                <Badge key={tag} variant="primary" className="text-2xs">{tag}</Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 font-medium mt-2">
              <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{customer.phone}</span>
              {customer.lastTransactionAt && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />Last: {new Date(customer.lastTransactionAt).toLocaleDateString('en-IN')}
                </span>
              )}
              {customer.email && <span>{customer.email}</span>}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {customer.phone && (
              <Button
                size="sm"
                variant="outline"
                icon={<MessageSquare className="h-3.5 w-3.5" />}
                onClick={() => window.open(`https://wa.me/91${customer.phone}`, '_blank')}
              >
                WhatsApp
              </Button>
            )}
            <Button
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setPaymentOpen(true)}
            >
              Record Payment
            </Button>
          </div>
        </div>
      </Card>

      {/* Payment Dialog */}
      {paymentOpen && (
        <Card variant="elevated" padding="md" className="border-primary/20">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-primary" /> Record Payment from {customer.name}
          </h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Amount (₹) *</label>
              <input
                type="number"
                value={paymentAmount}
                onChange={e => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as any)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300 block mb-1.5">Notes (Optional)</label>
              <input
                type="text"
                value={paymentNotes}
                onChange={e => setPaymentNotes(e.target.value)}
                placeholder="e.g. Paid via PhonePe"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <Button variant="outline" fullWidth onClick={() => { setPaymentOpen(false); setPaymentAmount(''); setPaymentNotes(''); }}>
                Cancel
              </Button>
              <Button
                fullWidth
                loading={paymentLoading}
                disabled={!paymentAmount || Number(paymentAmount) <= 0}
                onClick={handleRecordPayment}
              >
                Record ₹{Number(paymentAmount || 0).toLocaleString('en-IN')}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Outstanding',    value: `₹${customer.outstandingAmount.toLocaleString('en-IN')}`, color: customer.outstandingAmount > 0 ? 'text-danger' : 'text-success', icon: <CreditCard className="h-4 w-4" />, bg: 'bg-danger/10' },
          { label: 'Credit Limit',   value: `₹${customer.creditLimit.toLocaleString('en-IN')}`,        color: 'text-slate-700 dark:text-slate-200',                            icon: <IndianRupee className="h-4 w-4" />, bg: 'bg-slate-100 dark:bg-slate-700' },
          { label: 'Total Spent',    value: `₹${(customer.totalSpent / 1000).toFixed(0)}k`,             color: 'text-primary',                                                   icon: <TrendingUp className="h-4 w-4" />,  bg: 'bg-primary/10' },
          { label: 'Loyalty Points', value: customer.loyaltyPoints.toLocaleString(),                    color: 'text-yellow-600',                                                icon: <Star className="h-4 w-4" />,       bg: 'bg-yellow-100 dark:bg-yellow-900/20' },
        ].map(stat => (
          <Card key={stat.label} variant="default" padding="sm" className="hover:shadow-md transition-shadow">
            <div className={`h-8 w-8 rounded-lg ${stat.bg} flex items-center justify-center text-slate-500 dark:text-slate-400 mb-2`}>{stat.icon}</div>
            <p className={`text-xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Credit Utilization Bar */}
      <Card variant="default" padding="md">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Credit Utilization</p>
          <div className="flex items-center gap-2">
            <Badge variant={customer.creditScore === 'A' ? 'success' : customer.creditScore === 'B' ? 'info' : customer.creditScore === 'C' ? 'warning' : 'danger'}>
              Score: {customer.creditScore}
            </Badge>
            <span className="text-xs font-bold text-slate-500">{Math.round(creditUtil)}%</span>
          </div>
        </div>
        <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${creditUtil > 100 ? 'bg-danger' : creditUtil > 80 ? 'bg-warning' : 'bg-success'}`}
            style={{ width: `${Math.min(creditUtil, 100)}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-xs text-slate-400 font-medium">₹0</span>
          <span className="text-xs text-slate-400 font-medium">₹{customer.creditLimit.toLocaleString('en-IN')} limit</span>
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {(['overview', 'transactions', 'orders'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold capitalize transition-all ${
              activeTab === tab
                ? 'bg-white dark:bg-slate-700 text-primary shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content: Overview */}
      {activeTab === 'overview' && (
        <Card variant="elevated" padding="md">
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Loyalty & Rewards</h3>
          <div className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/10 dark:to-amber-900/10 border border-yellow-200/60 dark:border-yellow-800/30">
            <Star className="h-8 w-8 text-yellow-500" />
            <div>
              <p className="text-2xl font-black text-yellow-600">{customer.loyaltyPoints.toLocaleString()}</p>
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 capitalize">
                {customer.loyaltyTier} Tier · Worth ₹{Math.floor(customer.loyaltyPoints / 10).toLocaleString()}
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-400 font-medium">Total Orders</p>
              <p className="text-xl font-black text-slate-800 dark:text-white">{customer.totalOrders}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-400 font-medium">Avg Order Value</p>
              <p className="text-xl font-black text-slate-800 dark:text-white">
                {avgOrderValue > 0 ? `₹${avgOrderValue.toLocaleString()}` : '—'}
              </p>
            </div>
          </div>
          {customer.address && (
            <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-400 font-medium mb-1">Address</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{customer.address}</p>
            </div>
          )}
          {customer.notes && (
            <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <p className="text-xs text-slate-400 font-medium mb-1">Notes</p>
              <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">{customer.notes}</p>
            </div>
          )}
        </Card>
      )}

      {/* Tab Content: Transactions */}
      {activeTab === 'transactions' && (
        <Card variant="elevated" padding="md">
          {loadingTx ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : transactions.length > 0 ? (
            <div className="space-y-3">
              {transactions.map(tx => (
                <div key={tx.id} className="flex items-center gap-3 py-3 border-b border-slate-50 dark:border-slate-800 last:border-0">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${tx.type === 'payment' ? 'bg-success/10' : 'bg-primary/10'}`}>
                    <IndianRupee className={`h-4 w-4 ${tx.type === 'payment' ? 'text-success' : 'text-primary'}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {tx.type === 'payment' ? 'Payment Received' : 'Credit Extended'}
                      {tx.notes ? ` — ${tx.notes}` : ''}
                    </p>
                    <p className="text-xs text-slate-400 font-medium">
                      {new Date(tx.createdAt).toLocaleDateString('en-IN')} · Balance: ₹{tx.balanceAfter.toLocaleString('en-IN')}
                      {tx.paymentMethod ? ` · ${tx.paymentMethod.replace('_', ' ')}` : ''}
                    </p>
                  </div>
                  <p className={`text-sm font-black ${tx.type === 'payment' ? 'text-success' : 'text-danger'}`}>
                    {tx.type === 'payment' ? '-' : '+'}₹{tx.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <IndianRupee className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-sm text-slate-400 font-medium">No credit transactions yet.</p>
            </div>
          )}
        </Card>
      )}

      {/* Tab Content: Orders */}
      {activeTab === 'orders' && (
        <Card variant="elevated" padding="md" className="flex flex-col items-center py-10 text-center">
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Order history is linked by customer ID.</p>
          <Button size="sm" variant="outline" className="mt-4" onClick={() => navigate('/orders')}>View All Orders</Button>
        </Card>
      )}
    </div>
  );
};

export default CustomerProfile;
