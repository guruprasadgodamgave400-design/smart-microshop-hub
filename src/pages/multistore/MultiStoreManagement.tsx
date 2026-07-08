import React, { useState } from 'react';
import { Store, Plus, TrendingUp, Package, Users, IndianRupee, ChevronRight, Globe, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const stores = [
  {
    id: 's1', name: 'Gupta Kirana Store — Main', location: 'Sector 7, Dwarka, Delhi', isActive: true, isPrimary: true,
    stats: { revenue: 395000, orders: 1842, customers: 245, inventory: 1240 }
  },
  {
    id: 's2', name: 'Gupta Kirana Store — Branch 1', location: 'Sector 12, Dwarka, Delhi', isActive: true, isPrimary: false,
    stats: { revenue: 210000, orders: 980, customers: 148, inventory: 820 }
  },
  {
    id: 's3', name: 'New Store (Setup in Progress)', location: 'Rohini, Delhi', isActive: false, isPrimary: false,
    stats: { revenue: 0, orders: 0, customers: 0, inventory: 0 }
  }
];

const MultiStoreManagement: React.FC = () => {
  const [selectedStore, setSelectedStore] = useState(stores[0]);

  const totalRevenue = stores.filter(s => s.isActive).reduce((a, s) => a + s.stats.revenue, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-primary" /> Multi-Store Management
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{stores.filter(s => s.isActive).length} active stores · ₹{(totalRevenue/100000).toFixed(2)}L combined revenue</p>
        </div>
        <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />}>Add Store</Button>
      </div>

      {/* Cross-Store Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Combined Revenue', value: `₹${(totalRevenue/1000).toFixed(0)}k`, icon: <IndianRupee className="h-5 w-5 text-primary" />, bg: 'bg-primary/10' },
          { label: 'Total Orders', value: stores.reduce((a, s) => a + s.stats.orders, 0).toString(), icon: <Package className="h-5 w-5 text-success" />, bg: 'bg-success/10' },
          { label: 'Total Customers', value: stores.reduce((a, s) => a + s.stats.customers, 0).toString(), icon: <Users className="h-5 w-5 text-warning" />, bg: 'bg-warning/10' },
          { label: 'Active Stores', value: stores.filter(s => s.isActive).length.toString(), icon: <Store className="h-5 w-5 text-purple-500" />, bg: 'bg-purple-100 dark:bg-purple-900/20' },
        ].map(s => (
          <Card key={s.label} variant="elevated" padding="md">
            <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>{s.icon}</div>
            <p className="text-xl font-black text-slate-800 dark:text-white">{s.value}</p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>

      {/* Store Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {stores.map(store => (
          <Card key={store.id} variant={selectedStore.id === store.id ? 'glass' : 'elevated'} padding="md"
            className={`cursor-pointer transition-all ${selectedStore.id === store.id ? 'border-primary/40 bg-primary/5 dark:bg-primary/10' : ''} ${!store.isActive ? 'opacity-60' : ''}`}
            onClick={() => setSelectedStore(store)}>
            <div className="flex items-start gap-3 mb-4">
              <div className={`h-12 w-12 rounded-xl flex items-center justify-center flex-shrink-0 ${store.isPrimary ? 'bg-primary text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'}`}>
                <Store className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{store.name}</p>
                  {store.isPrimary && <Badge variant="primary" className="text-2xs flex-shrink-0">Primary</Badge>}
                </div>
                <p className="text-xs text-slate-400 font-medium">{store.location}</p>
                {!store.isActive && <Badge variant="danger" className="text-2xs mt-1">Inactive</Badge>}
              </div>
            </div>

            {store.isActive ? (
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Revenue', value: `₹${(store.stats.revenue/1000).toFixed(0)}k` },
                  { label: 'Orders', value: store.stats.orders.toLocaleString() },
                  { label: 'Customers', value: store.stats.customers.toString() },
                  { label: 'Products', value: store.stats.inventory.toString() },
                ].map(stat => (
                  <div key={stat.label} className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-2.5 text-center">
                    <p className="text-sm font-black text-slate-700 dark:text-slate-200">{stat.value}</p>
                    <p className="text-2xs font-medium text-slate-400">{stat.label}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <Plus className="h-4 w-4 text-primary" />
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Continue setup to activate</p>
              </div>
            )}

            {store.isActive && (
              <Button size="sm" variant="ghost" fullWidth className="mt-3 text-xs" icon={<ChevronRight className="h-3.5 w-3.5" />}>
                Switch to this store
              </Button>
            )}
          </Card>
        ))}

        {/* Add Store Card */}
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 hover:border-primary/40 hover:bg-primary/5 dark:hover:bg-primary/10 transition-all cursor-pointer group">
          <div className="h-14 w-14 rounded-xl bg-slate-100 dark:bg-slate-700 group-hover:bg-primary/10 flex items-center justify-center transition-colors">
            <Plus className="h-7 w-7 text-slate-400 group-hover:text-primary transition-colors" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-600 dark:text-slate-300">Add New Store</p>
            <p className="text-xs text-slate-400 font-medium mt-1">Manage multiple locations from one hub</p>
          </div>
        </div>
      </div>

      {/* Cross-Store Settings */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Cross-Store Settings</h3>
        <div className="space-y-3">
          {[
            { label: 'Shared Customer Database', desc: 'Customers & credit data shared across stores', active: true },
            { label: 'Shared Product Catalog', desc: 'Sync products and pricing across stores', active: true },
            { label: 'Consolidated Reporting', desc: 'View combined analytics for all stores', active: false },
          ].map(setting => (
            <div key={setting.label} className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{setting.label}</p>
                <p className="text-xs text-slate-400 font-medium">{setting.desc}</p>
              </div>
              <button type="button"
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${setting.active ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}>
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${setting.active ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default MultiStoreManagement;
