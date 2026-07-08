import React, { useEffect, useState } from 'react';
import { Activity, User, Package, ShoppingCart, IndianRupee, Shield, Settings, Loader2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { db, type ActivityLog } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const typeIcons: Record<string, React.ReactElement> = {
  billing:   <IndianRupee className="h-4 w-4 text-primary" />,
  inventory: <Package className="h-4 w-4 text-warning" />,
  customer:  <User className="h-4 w-4 text-success" />,
  system:    <Settings className="h-4 w-4 text-slate-400" />,
  security:  <Shield className="h-4 w-4 text-danger" />,
  order:     <ShoppingCart className="h-4 w-4 text-purple-500" />,
};

const typeBg: Record<string, string> = {
  billing: 'bg-primary/10', inventory: 'bg-warning/10', customer: 'bg-success/10',
  system: 'bg-slate-100 dark:bg-slate-700', security: 'bg-danger/10', order: 'bg-purple-100 dark:bg-purple-900/20',
};

const ActivityLogs: React.FC = () => {
  const { store } = useAuthStore();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadLogs = async () => {
    if (!store?.id) return;
    setIsLoading(true);
    try {
      const list = await db.activityLogs
        .where('storeId')
        .equals(store.id)
        .reverse()
        .sortBy('createdAt');
      setLogs(list.slice(0, 200)); // limit to last 200 entries
    } catch {
      setLogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [store?.id]);

  const filtered = filter === 'all' ? logs : logs.filter(a => a.entityType === filter);

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" /> Activity Logs
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Complete audit trail of all actions in your store</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'billing', 'inventory', 'customer', 'order', 'security', 'system'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${filter === f ? 'bg-primary border-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
            {f}
          </button>
        ))}
      </div>

      <Card variant="elevated" padding="none">
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
            Activity Log — {new Date().toLocaleDateString('en-IN')}
          </p>
          <span className="text-xs font-bold text-slate-400">{filtered.length} events</span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm text-slate-400 font-medium">Loading activity logs...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Activity className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-400">
              {logs.length === 0
                ? 'No activity recorded yet. Actions you perform will appear here.'
                : `No ${filter} activity found.`}
            </p>
          </div>
        ) : (
          filtered.map(activity => (
            <div key={activity.id} className="flex items-start gap-4 px-5 py-4 border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${typeBg[activity.entityType] || typeBg.system}`}>
                {typeIcons[activity.entityType] || <Settings className="h-4 w-4 text-slate-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">{activity.description}</p>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="text-xs text-slate-400 font-medium">{activity.userId}</span>
                  {activity.ipAddress && (
                    <span className="text-2xs text-slate-300 dark:text-slate-600 font-mono">{activity.ipAddress}</span>
                  )}
                  <Badge variant="neutral" className="text-2xs capitalize">{activity.entityType}</Badge>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-slate-400 font-medium">
                  {new Date(activity.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-2xs text-slate-300 dark:text-slate-600 font-medium">
                  {new Date(activity.createdAt).toLocaleDateString('en-IN')}
                </p>
              </div>
            </div>
          ))
        )}
      </Card>
    </div>
  );
};

export default ActivityLogs;
