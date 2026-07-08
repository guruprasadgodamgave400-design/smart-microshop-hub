import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Truck, IndianRupee, Calendar, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { db, type Vendor } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const VendorList: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();

  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState('');

  const loadVendors = async () => {
    if (!store?.id) return;
    setIsLoading(true);
    try {
      const list = await db.vendors
        .where('storeId')
        .equals(store.id)
        .filter(v => v.isActive)
        .toArray();
      setVendors(list.sort((a, b) => a.name.localeCompare(b.name)));
    } catch {
      setVendors([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, [store?.id]);

  const totalDue = vendors.reduce((a, v) => a + v.outstandingAmount, 0);
  const filtered = vendors.filter(v =>
    v.name.toLowerCase().includes(search.toLowerCase()) ||
    (v.contactPerson || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Vendors</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            {vendors.length} vendors · ₹{(totalDue / 1000).toFixed(0)}k due
          </p>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/vendors/new')}>
          Add Vendor
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Payable',  value: `₹${totalDue.toLocaleString('en-IN')}`,           icon: <IndianRupee className="h-4 w-4 text-danger" />,  bg: 'bg-danger/5 border-danger/20' },
          { label: 'Active Vendors', value: vendors.filter(v => v.isActive).length.toString(),  icon: <Truck className="h-4 w-4 text-success" />,       bg: 'bg-success/5 border-success/20' },
          { label: 'Due Accounts',   value: vendors.filter(v => v.outstandingAmount > 0).length.toString(), icon: <AlertTriangle className="h-4 w-4 text-warning" />, bg: 'bg-warning/5 border-warning/20' },
        ].map(s => (
          <div key={s.label} className={`flex items-center gap-3 p-4 rounded-xl border ${s.bg}`}>
            {s.icon}
            <div>
              <p className="text-lg font-black text-slate-800 dark:text-white">{s.value}</p>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="max-w-sm">
        <Input placeholder="Search vendors..." value={search} onChange={e => setSearch(e.target.value)} icon={<Search className="h-4 w-4" />} />
      </div>

      {/* Loading */}
      {isLoading && vendors.length === 0 && (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-slate-400 font-medium">Loading vendors...</p>
        </Card>
      )}

      {/* Vendor List */}
      {!isLoading && (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <Card variant="default" padding="lg" className="flex flex-col items-center py-16 text-center">
              <Truck className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {vendors.length === 0 ? 'No vendors yet. Add your first vendor.' : 'No vendors match your search.'}
              </p>
              {vendors.length === 0 && (
                <Button size="sm" className="mt-4" onClick={() => navigate('/vendors/new')}>Add First Vendor</Button>
              )}
            </Card>
          ) : (
            filtered.map(vendor => (
              <Card key={vendor.id} variant="interactive" padding="md" onClick={() => navigate(`/vendors/${vendor.id}`)}>
                <div className="flex items-center gap-4">
                  <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-white font-black text-base flex-shrink-0">
                    {vendor.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{vendor.name}</p>
                      {vendor.outstandingAmount > 20000 && <Badge variant="danger" className="text-2xs">High Due</Badge>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-0.5">
                      {vendor.contactPerson && <span className="text-xs text-slate-400 font-medium">{vendor.contactPerson}</span>}
                      {vendor.phone && <span className="text-xs text-slate-400 font-medium">{vendor.phone}</span>}
                      {vendor.paymentTerms && (
                        <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                          <Calendar className="h-3 w-3" />{vendor.paymentTerms}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`text-base font-black ${vendor.outstandingAmount > 0 ? 'text-danger' : 'text-success'}`}>
                      {vendor.outstandingAmount > 0 ? `₹${vendor.outstandingAmount.toLocaleString('en-IN')}` : 'Clear'}
                    </p>
                    <p className="text-xs text-slate-400 font-medium">
                      Purchased: ₹{(vendor.totalPurchased / 1000).toFixed(0)}k
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default VendorList;
