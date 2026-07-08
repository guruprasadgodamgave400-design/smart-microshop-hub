import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, ShoppingCart, Clock, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { useOrderStore } from '../../store/useOrderStore';
import { useAuthStore } from '../../store/useAuthStore';

const statusConfig: Record<string, { label: string; variant: 'warning' | 'primary' | 'success' | 'danger' | 'neutral' }> = {
  pending:   { label: 'Pending',   variant: 'warning' },
  accepted:  { label: 'Accepted',  variant: 'primary' },
  packed:    { label: 'Packed',    variant: 'primary' },
  delivered: { label: 'Delivered', variant: 'success' },
  completed: { label: 'Completed', variant: 'success' },
  cancelled: { label: 'Cancelled', variant: 'danger' },
};

const channelConfig: Record<string, string> = {
  walkin:   '🏪',
  whatsapp: '💬',
  online:   '🌐',
  sms:      '📱',
  qr:       '📷',
};

const OrderList: React.FC = () => {
  const navigate = useNavigate();
  const { store } = useAuthStore();
  const { orders, isLoading, loadOrders } = useOrderStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    if (store?.id) {
      loadOrders(store.id);
    }
  }, [store?.id]);

  const filtered = orders.filter(o => {
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      (o.notes || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const statusFilters = ['all', 'pending', 'accepted', 'packed', 'delivered', 'completed'];

  const summaryCards = [
    { label: 'Pending',    value: orders.filter(o => o.status === 'pending').length,                         color: 'text-warning', bg: 'bg-warning/10' },
    { label: 'Processing', value: orders.filter(o => ['accepted', 'packed'].includes(o.status)).length,       color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Delivered',  value: orders.filter(o => o.status === 'delivered').length,                        color: 'text-success', bg: 'bg-success/10' },
    { label: 'Cancelled',  value: orders.filter(o => o.status === 'cancelled').length,                        color: 'text-danger',  bg: 'bg-danger/10' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Orders</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            {orders.length} total · {orders.filter(o => o.status === 'pending').length} pending
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" icon={<Clock className="h-3.5 w-3.5" />} onClick={() => navigate('/orders/calendar')}>
            Calendar
          </Button>
          <Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => navigate('/orders/new')}>
            New Order
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-3">
        {summaryCards.map(s => (
          <div key={s.label} className={`${s.bg} rounded-xl p-3 text-center`}>
            <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search + Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="sm:max-w-xs w-full">
          <Input
            placeholder="Search orders..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            icon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {statusFilters.map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold capitalize border transition-all ${
                statusFilter === s
                  ? 'bg-primary border-primary text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {isLoading && orders.length === 0 && (
        <Card variant="default" padding="lg" className="flex flex-col items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
          <p className="text-sm text-slate-400 font-medium">Loading orders...</p>
        </Card>
      )}

      {/* Order List */}
      {!isLoading && (
        <div className="space-y-2">
          {filtered.map(order => (
            <Card
              key={order.id}
              variant="interactive"
              padding="md"
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <div className="flex items-center gap-4">
                <div className="text-xl flex-shrink-0">{channelConfig[order.channel] || '🛒'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-black text-slate-700 dark:text-slate-200">{order.orderNumber}</p>
                    <Badge variant={statusConfig[order.status]?.variant || 'neutral'} className="text-2xs">
                      {statusConfig[order.status]?.label || order.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate">
                    {order.channel === 'walkin' ? 'Walk-in' : order.channel} ·{' '}
                    {new Date(order.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    {order.notes ? ` · ${order.notes.substring(0, 30)}` : ''}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-base font-black text-slate-800 dark:text-white">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </p>
                  <ChevronRight className="h-4 w-4 text-slate-300 dark:text-slate-600 ml-auto mt-0.5" />
                </div>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && !isLoading && (
            <Card variant="default" padding="lg" className="flex flex-col items-center py-12 text-center">
              <ShoppingCart className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                {orders.length === 0
                  ? 'No orders yet. Create your first order from the Invoice Generator.'
                  : 'No orders match your filter.'}
              </p>
              {orders.length === 0 && (
                <Button size="sm" className="mt-4" onClick={() => navigate('/billing/new')}>
                  Create First Order
                </Button>
              )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderList;
