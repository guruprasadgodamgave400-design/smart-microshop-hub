import React from 'react';
import { RefreshCw, Wifi, WifiOff, CheckCircle, Clock, AlertTriangle, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';

const syncItems = [
  { entity: 'Transactions', lastSync: '2026-07-06T11:30:00', count: 47, status: 'synced' },
  { entity: 'Products', lastSync: '2026-07-06T11:28:00', count: 1240, status: 'synced' },
  { entity: 'Customers', lastSync: '2026-07-06T11:25:00', count: 245, status: 'pending' },
  { entity: 'Orders', lastSync: '2026-07-06T11:20:00', count: 82, status: 'synced' },
  { entity: 'Invoices', lastSync: '2026-07-06T11:15:00', count: 312, status: 'conflict' },
];

const SyncDashboard: React.FC = () => {
  const { isOnline, isSyncing, pendingSyncCount } = useAppStore();

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white">Sync Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Offline-first data synchronization status</p>
      </div>

      {/* Connection Status */}
      <Card variant="elevated" padding="md" className={`border-l-4 ${isOnline ? 'border-l-success' : 'border-l-danger'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isOnline
              ? <div className="h-11 w-11 rounded-xl bg-success/10 flex items-center justify-center"><Wifi className="h-5.5 w-5.5 text-success" /></div>
              : <div className="h-11 w-11 rounded-xl bg-danger/10 flex items-center justify-center"><WifiOff className="h-5.5 w-5.5 text-danger" /></div>
            }
            <div>
              <p className="text-base font-bold text-slate-800 dark:text-white">{isOnline ? 'Online' : 'Offline Mode'}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                {isOnline ? 'Connected to cloud · Auto-sync enabled' : 'Local data only · Will sync when connected'}
              </p>
            </div>
          </div>
          <Button size="sm" loading={isSyncing} icon={<RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />}>
            {isSyncing ? 'Syncing...' : 'Sync Now'}
          </Button>
        </div>
      </Card>

      {/* Pending Count */}
      {pendingSyncCount > 0 && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-warning/10 border border-warning/20 rounded-xl">
          <Clock className="h-4.5 w-4.5 text-warning flex-shrink-0" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            <strong>{pendingSyncCount} items</strong> pending sync — will upload when online
          </p>
        </div>
      )}

      {/* Sync Status per Entity */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Entity Sync Status</h3>
        <div className="space-y-3">
          {syncItems.map(item => (
            <div key={item.entity} className="flex items-center gap-4 py-2.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                item.status === 'synced' ? 'bg-success/10' :
                item.status === 'pending' ? 'bg-warning/10' : 'bg-danger/10'
              }`}>
                {item.status === 'synced' ? <CheckCircle className="h-4.5 w-4.5 text-success" /> :
                 item.status === 'pending' ? <Clock className="h-4.5 w-4.5 text-warning" /> :
                 <AlertTriangle className="h-4.5 w-4.5 text-danger" />}
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{item.entity}</p>
                <p className="text-xs text-slate-400 font-medium">
                  {item.count.toLocaleString()} records · Last: {new Date(item.lastSync).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <Badge variant={item.status === 'synced' ? 'success' : item.status === 'pending' ? 'warning' : 'danger'} className="text-2xs capitalize">
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Sync Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Synced Today', value: '2,124', color: 'text-success' },
          { label: 'Conflicts Resolved', value: '3', color: 'text-warning' },
          { label: 'Sync Failures', value: '0', color: 'text-danger' },
        ].map(s => (
          <Card key={s.label} variant="default" padding="sm" className="text-center">
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-400 font-medium mt-0.5">{s.label}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SyncDashboard;
