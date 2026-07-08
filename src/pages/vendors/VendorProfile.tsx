import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Phone, IndianRupee, Plus, Truck } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const VendorProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const vendor = { id, name: 'Amul Co-operative Ltd.', contact: 'Rajesh Mehta', phone: '9876501234', gstNumber: '24AAAAA0000A1Z5', outstandingAmount: 18450, totalPurchased: 280000, paymentTerms: 'Net 30', deliverySchedule: ['Mon', 'Thu'], address: 'Amul House, Dr. V.K. Shah Marg, Mumbai 400001' };

  const purchases = [
    { date: '2026-07-04', invoice: 'INV-2024-08-00892', amount: 18450, status: 'unpaid' },
    { date: '2026-06-20', invoice: 'INV-2024-07-00654', amount: 22100, status: 'paid' },
    { date: '2026-06-05', invoice: 'INV-2024-07-00401', amount: 16800, status: 'paid' },
  ];

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/vendors')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Vendor Profile</h1>
      </div>

      <Card variant="elevated" padding="md">
        <div className="flex gap-4 items-start">
          <div className="h-14 w-14 rounded-2xl bg-slate-800 flex items-center justify-center text-white text-2xl font-black flex-shrink-0">A</div>
          <div className="flex-1">
            <h2 className="text-xl font-black text-slate-800 dark:text-white mb-1">{vendor.name}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{vendor.address}</p>
            <div className="flex flex-wrap gap-3 mt-3">
              <span className="flex items-center gap-1 text-xs text-slate-500 font-medium"><Phone className="h-3.5 w-3.5" />{vendor.phone}</span>
              <span className="flex items-center gap-1 text-xs text-slate-500 font-medium"><Truck className="h-3.5 w-3.5" />{vendor.deliverySchedule.join(', ')}</span>
            </div>
          </div>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>Record Payment</Button>
        </div>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Outstanding', value: `₹${vendor.outstandingAmount.toLocaleString()}`, color: 'text-danger' },
          { label: 'Total Purchased', value: `₹${(vendor.totalPurchased/1000).toFixed(0)}k`, color: 'text-primary' },
          { label: 'Payment Terms', value: vendor.paymentTerms, color: 'text-slate-700 dark:text-slate-200' },
        ].map(s => (
          <Card key={s.label} variant="default" padding="sm">
            <p className="text-xs text-slate-400 font-medium">{s.label}</p>
            <p className={`text-xl font-black mt-1 ${s.color}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">Purchase History</h3>
        <div className="space-y-3">
          {purchases.map((p, i) => (
            <div key={i} className="flex items-center justify-between py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{p.invoice}</p>
                <p className="text-xs text-slate-400 font-medium">{new Date(p.date).toLocaleDateString('en-IN')}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-black text-slate-800 dark:text-white">₹{p.amount.toLocaleString()}</p>
                <Badge variant={p.status === 'paid' ? 'success' : 'warning'} className="text-2xs">{p.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default VendorProfile;
