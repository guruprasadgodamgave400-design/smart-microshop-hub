import React, { useEffect, useState } from 'react';
import { Bell, Check, Trash2, Loader2 } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { db, type AppNotification } from '../../lib/db';
import { useAuthStore } from '../../store/useAuthStore';

const NotificationCenter: React.FC = () => {
  const { store } = useAuthStore();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadNotifications = async () => {
    if (!store?.id) return;
    setIsLoading(true);
    try {
      const list = await db.notifications
        .where('storeId')
        .equals(store.id)
        .reverse()
        .sortBy('createdAt');
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [store?.id]);

  const unreadCount = items.filter(n => !n.isRead).length;

  const markAllRead = async () => {
    const updated = items.map(n => ({ ...n, isRead: true }));
    for (const n of updated) {
      await db.notifications.update(n.id, { isRead: true });
    }
    setItems(updated);
  };

  const markRead = async (id: string) => {
    await db.notifications.update(id, { isRead: true });
    setItems(items.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const deleteNotif = async (id: string) => {
    await db.notifications.delete(id);
    setItems(items.filter(n => n.id !== id));
  };

  const typeIcon: Record<string, string> = {
    low_stock: '📦', credit_due: '💳', vendor_due: '🏭', expiry: '⏰',
    order: '🛒', sync: '☁️', system: 'ℹ️',
  };

  const filtered = filter === 'all'
    ? items
    : filter === 'unread'
    ? items.filter(n => !n.isRead)
    : items.filter(n => n.type.includes(filter));

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" /> Notifications
            {unreadCount > 0 && <Badge variant="danger" className="text-2xs">{unreadCount}</Badge>}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{unreadCount} unread</p>
        </div>
        <Button size="sm" variant="outline" icon={<Check className="h-3.5 w-3.5" />} onClick={markAllRead}>
          Mark All Read
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'unread', 'credit', 'stock', 'order', 'payment', 'expiry'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${filter === f ? 'bg-primary border-primary text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
            {f}
          </button>
        ))}
      </div>

      <Card variant="elevated" padding="none">
        {isLoading ? (
          <div className="flex flex-col items-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm text-slate-400 font-medium">Loading notifications...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <Bell className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-sm font-medium text-slate-400">
              {items.length === 0 ? 'No notifications yet. Notifications will appear as you use the app.' : 'No notifications in this category.'}
            </p>
          </div>
        ) : (
          filtered.map(notif => (
            <div
              key={notif.id}
              className={`flex items-start gap-4 px-5 py-4 border-b border-slate-50 dark:border-slate-800/50 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-800/20 transition-colors cursor-pointer ${!notif.isRead ? 'bg-primary/[0.02] dark:bg-primary/5' : ''}`}
              onClick={() => markRead(notif.id)}
            >
              <span className="text-xl flex-shrink-0 mt-0.5">{typeIcon[notif.type] || '🔔'}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`text-sm font-bold ${notif.isRead ? 'text-slate-600 dark:text-slate-300' : 'text-slate-800 dark:text-white'}`}>
                    {notif.title}
                  </p>
                  {!notif.isRead && <span className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">{notif.message}</p>
                <p className="text-2xs text-slate-400 font-medium mt-1">
                  {new Date(notif.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}
                </p>
              </div>
              <button
                onClick={e => { e.stopPropagation(); deleteNotif(notif.id); }}
                className="text-slate-300 dark:text-slate-600 hover:text-danger transition-colors flex-shrink-0 p-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </Card>
    </div>
  );
};

export default NotificationCenter;
