import React from 'react';
import { useParams } from 'react-router-dom';
import { Store, Star, CreditCard, Receipt, IndianRupee, Gift } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

// Self-service customer portal (public-facing, no auth required)
const CustomerPortal: React.FC = () => {
  const { storeId } = useParams();

  const portalData = {
    store: { name: 'Gupta Kirana Store', logo: '', address: 'Sector 7, Dwarka, Delhi', phone: '9876543210' },
    customer: { name: 'Ramesh Kumar', phone: '98XXXXX210', outstanding: 2400, creditLimit: 5000, loyaltyPoints: 1840, tier: 'Gold' },
    invoices: [
      { id: 'INV-4521', date: '2026-07-05', amount: 1840, status: 'paid' },
      { id: 'INV-4519', date: '2026-07-03', amount: 2000, status: 'credit' },
      { id: 'INV-4512', date: '2026-06-28', amount: 2560, status: 'credit' },
    ]
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div className="max-w-md mx-auto space-y-5">
        {/* Store Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-16 w-16 rounded-2xl bg-primary text-white flex items-center justify-center mb-3 shadow-lg shadow-primary/30">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">{portalData.store.name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{portalData.store.address}</p>
        </div>

        {/* Welcome Card */}
        <Card variant="elevated" padding="md" className="bg-gradient-to-br from-primary to-indigo-600 text-white border-none">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center text-xl font-black">
              {portalData.customer.name.charAt(0)}
            </div>
            <div>
              <p className="text-base font-black">{portalData.customer.name}</p>
              <div className="flex items-center gap-2">
                <Star className="h-3.5 w-3.5 text-yellow-300" />
                <span className="text-sm font-semibold text-blue-100">{portalData.customer.tier} Member</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <p className="text-xs font-medium text-blue-200">Outstanding</p>
              <p className="text-xl font-black text-white">₹{portalData.customer.outstanding.toLocaleString()}</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center">
              <p className="text-xs font-medium text-blue-200">Loyalty Points</p>
              <p className="text-xl font-black text-yellow-300">{portalData.customer.loyaltyPoints.toLocaleString()}</p>
            </div>
          </div>
        </Card>

        {/* Credit Utilization */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Credit Used</p>
            <span className="text-xs font-bold text-slate-500">{Math.round((portalData.customer.outstanding / portalData.customer.creditLimit) * 100)}%</span>
          </div>
          <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-warning rounded-full"
              style={{ width: `${(portalData.customer.outstanding / portalData.customer.creditLimit) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-xs text-slate-400">₹{portalData.customer.outstanding.toLocaleString()} used</span>
            <span className="text-xs text-slate-400">₹{portalData.customer.creditLimit.toLocaleString()} limit</span>
          </div>
        </Card>

        {/* Loyalty Rewards */}
        <Card variant="elevated" padding="md" className="border-yellow-200 dark:border-yellow-800/30 bg-yellow-50 dark:bg-yellow-900/10">
          <div className="flex items-center gap-3">
            <Gift className="h-6 w-6 text-yellow-600 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-slate-800 dark:text-white">Your Points: {portalData.customer.loyaltyPoints.toLocaleString()}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Worth ₹{Math.floor(portalData.customer.loyaltyPoints / 10).toLocaleString()} discount</p>
            </div>
            <Button size="sm" className="ml-auto bg-yellow-500 text-white hover:bg-yellow-600 border-none">Redeem</Button>
          </div>
        </Card>

        {/* Recent Invoices */}
        <Card variant="elevated" padding="md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200">Recent Invoices</h2>
            <Receipt className="h-4.5 w-4.5 text-slate-400" />
          </div>
          <div className="space-y-3">
            {portalData.invoices.map(inv => (
              <div key={inv.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{inv.id}</p>
                  <p className="text-xs text-slate-400 font-medium">{new Date(inv.date).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-slate-800 dark:text-white">₹{inv.amount.toLocaleString()}</p>
                  <Badge variant={inv.status === 'paid' ? 'success' : 'warning'} className="text-2xs">{inv.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 font-medium pb-4">
          Powered by Smart Microshop Hub · <a href="tel:+91{portalData.store.phone}" className="text-primary font-bold">Call Store</a>
        </div>
      </div>
    </div>
  );
};

export default CustomerPortal;
