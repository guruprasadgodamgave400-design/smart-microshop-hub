import React from 'react';
import { useParams } from 'react-router-dom';
import { Store, Truck, Package, IndianRupee } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const VendorPortal: React.FC = () => {
  const { storeId } = useParams();
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 dark:from-slate-900 dark:to-slate-800 py-8 px-4">
      <div className="max-w-md mx-auto space-y-5">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="h-16 w-16 rounded-2xl bg-slate-800 text-white flex items-center justify-center mb-3 shadow-lg">
            <Store className="h-8 w-8" />
          </div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Vendor Portal</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Gupta Kirana Store</p>
        </div>

        <Card variant="elevated" padding="md" className="bg-gradient-to-br from-slate-800 to-slate-900 text-white border-none">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center font-black text-xl">A</div>
            <div>
              <p className="text-base font-black">Amul Co-operative Ltd.</p>
              <p className="text-xs text-slate-400">Vendor Account</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-400">Pending Orders</p>
              <p className="text-xl font-black text-white">3</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xs text-slate-400">Outstanding</p>
              <p className="text-xl font-black text-white">₹18,450</p>
            </div>
          </div>
        </Card>

        {[
          { label: 'Pending Purchase Orders', icon: <Package className="h-5 w-5 text-primary" />, count: 3, action: 'View Orders' },
          { label: 'Upload Delivery Invoice', icon: <Truck className="h-5 w-5 text-success" />, count: null, action: 'Upload' },
          { label: 'Payment Status', icon: <IndianRupee className="h-5 w-5 text-warning" />, count: null, action: 'View Payments' },
        ].map(item => (
          <Card key={item.label} variant="interactive" padding="md">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0">{item.icon}</div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-800 dark:text-white">{item.label}</p>
                {item.count && <p className="text-xs text-slate-400 font-medium">{item.count} items pending</p>}
              </div>
              <Button size="sm" variant="outline">{item.action}</Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default VendorPortal;
