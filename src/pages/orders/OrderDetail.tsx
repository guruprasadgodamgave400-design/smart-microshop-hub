import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, CheckCircle, Package, Truck, ShoppingBag, Check,
  XCircle, Loader2, AlertTriangle, User, Phone
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useOrderStore } from '../../store/useOrderStore';
import { useAuthStore } from '../../store/useAuthStore';
import { db, type OrderItem } from '../../lib/db';

const stages = [
  { key: 'pending',   label: 'Order Placed',   icon: <ShoppingBag className="h-4 w-4" /> },
  { key: 'accepted',  label: 'Accepted',        icon: <CheckCircle className="h-4 w-4" /> },
  { key: 'packed',    label: 'Packed & Ready',  icon: <Package className="h-4 w-4" /> },
  { key: 'delivered', label: 'Delivered',       icon: <Truck className="h-4 w-4" /> },
  { key: 'completed', label: 'Completed',       icon: <Check className="h-4 w-4" /> },
];

const statusVariant: Record<string, 'success' | 'warning' | 'danger' | 'primary' | 'neutral'> = {
  pending: 'warning',
  accepted: 'primary',
  packed: 'primary',
  delivered: 'success',
  completed: 'success',
  cancelled: 'danger',
};

const nextStatus: Record<string, string> = {
  pending: 'accepted',
  accepted: 'packed',
  packed: 'delivered',
  delivered: 'completed',
};

const OrderDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { store } = useAuthStore();
  const { orders, loadOrders, updateOrderStatus, cancelOrder, isLoading } = useOrderStore();

  const [items, setItems] = useState<OrderItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Load orders if not already loaded
  useEffect(() => {
    if (store?.id && orders.length === 0) {
      loadOrders(store.id);
    }
  }, [store?.id]);

  const order = orders.find(o => o.id === id);

  // Load order items from IndexedDB when order is known
  useEffect(() => {
    if (!id) return;
    setLoadingItems(true);
    db.orderItems
      .where('orderId')
      .equals(id)
      .toArray()
      .then(list => setItems(list))
      .catch(() => setItems([]))
      .finally(() => setLoadingItems(false));
  }, [id]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setErrorMsg('');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const handleAdvanceStatus = async () => {
    if (!order) return;
    const next = nextStatus[order.status];
    if (!next) return;
    setActionLoading(true);
    try {
      await updateOrderStatus(order.id, next as any);
      showSuccess(`Order status updated to ${next.charAt(0).toUpperCase() + next.slice(1)}`);
    } catch (e: any) {
      showError(e.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!order || !cancelReason.trim()) return;
    setActionLoading(true);
    try {
      await cancelOrder(order.id, cancelReason.trim());
      setCancelDialogOpen(false);
      setCancelReason('');
      showSuccess('Order cancelled. Stock has been restored.');
    } catch (e: any) {
      showError(e.message || 'Failed to cancel order');
    } finally {
      setActionLoading(false);
    }
  };

  // Loading state
  if (isLoading && orders.length === 0) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Order not found fallback
  if (!order) {
    return (
      <div className="space-y-5 max-w-2xl">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/orders')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-xl font-black text-slate-800 dark:text-white">Order Not Found</h1>
        </div>
        <Card variant="elevated" padding="lg" className="text-center py-12">
          <AlertTriangle className="h-10 w-10 text-warning mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">
            Order ID <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">{id}</code> was not found.
          </p>
          <Button className="mt-6" onClick={() => navigate('/orders')}>Back to Orders</Button>
        </Card>
      </div>
    );
  }

  const currentStageIdx = stages.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled';
  const isCompleted = order.status === 'completed';
  const canAdvance = !isCancelled && !isCompleted && !!nextStatus[order.status];
  const canCancel = !isCancelled && !isCompleted;

  const nextLabel = canAdvance
    ? nextStatus[order.status] === 'delivered'
      ? 'Mark as Delivered'
      : `Mark as ${nextStatus[order.status].charAt(0).toUpperCase() + nextStatus[order.status].slice(1)}`
    : isCompleted
    ? 'Order Completed'
    : 'Delivered';

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/orders')} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-black text-slate-800 dark:text-white">{order.orderNumber}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            {new Date(order.createdAt).toLocaleString('en-IN')}
          </p>
        </div>
        <Badge variant={statusVariant[order.status] || 'neutral'}>
          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
        </Badge>
      </div>

      {/* Success/Error toasts */}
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

      {/* Status Pipeline */}
      {!isCancelled && (
        <Card variant="elevated" padding="md">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {stages.map((stage, i) => {
              const isDone = i < currentStageIdx;
              const isCurrent = i === currentStageIdx;
              return (
                <React.Fragment key={stage.key}>
                  <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center border-2 transition-all ${
                      isDone ? 'bg-success border-success text-white' :
                      isCurrent ? 'bg-primary border-primary text-white' :
                      'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400'
                    }`}>
                      {stage.icon}
                    </div>
                    <span className={`text-2xs font-bold whitespace-nowrap ${isCurrent ? 'text-primary' : isDone ? 'text-success' : 'text-slate-400'}`}>
                      {stage.label}
                    </span>
                  </div>
                  {i < stages.length - 1 && (
                    <div className={`h-0.5 flex-1 min-w-6 rounded-full ${i < currentStageIdx ? 'bg-success' : 'bg-slate-200 dark:bg-slate-700'}`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Card>
      )}

      {/* Cancellation Info */}
      {isCancelled && (
        <Card variant="elevated" padding="md" className="border-danger/20 bg-danger/5">
          <div className="flex items-start gap-3">
            <XCircle className="h-5 w-5 text-danger flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-danger">Order Cancelled</p>
              {order.cancellationReason && (
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                  Reason: {order.cancellationReason}
                </p>
              )}
              {order.cancelledAt && (
                <p className="text-xs text-slate-400 font-medium">
                  {new Date(order.cancelledAt).toLocaleString('en-IN')}
                </p>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Order Summary */}
      <Card variant="elevated" padding="md">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-400 font-medium">Payment Method</p>
            <p className="font-bold text-slate-800 dark:text-white capitalize">{order.paymentMethod}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Payment Status</p>
            <Badge variant={order.paymentStatus === 'paid' ? 'success' : 'warning'} className="text-2xs">
              {order.paymentStatus}
            </Badge>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Channel</p>
            <p className="font-bold text-slate-800 dark:text-white capitalize">{order.channel}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Amount</p>
            <p className="font-black text-primary text-base">₹{order.totalAmount.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </Card>

      {/* Order Items */}
      <Card variant="elevated" padding="md">
        <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
          Items {loadingItems ? '' : `(${items.length})`}
        </h3>
        {loadingItems ? (
          <div className="flex justify-center py-6">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </div>
        ) : items.length > 0 ? (
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{item.productName}</p>
                  <p className="text-xs text-slate-400 font-medium">Qty: {item.quantity} × ₹{item.unitPrice.toLocaleString('en-IN')}</p>
                </div>
                <p className="text-sm font-black text-slate-800 dark:text-white">₹{item.total.toLocaleString('en-IN')}</p>
              </div>
            ))}
            <div className="flex justify-between pt-3 border-t border-slate-100 dark:border-slate-700 text-base font-black text-slate-800 dark:text-white">
              <span>Total</span>
              <span>₹{order.totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <Package className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-medium">
              {order.notes ? order.notes : 'No item detail available for this order.'}
            </p>
          </div>
        )}
      </Card>

      {/* Cancel Reason Dialog */}
      {cancelDialogOpen && (
        <Card variant="elevated" padding="md" className="border-danger/30">
          <h3 className="text-sm font-bold text-danger mb-3 flex items-center gap-2">
            <XCircle className="h-4 w-4" /> Confirm Cancellation
          </h3>
          <p className="text-xs text-slate-500 font-medium mb-3">
            Cancelling will restore reserved stock for all items.
          </p>
          <textarea
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
            placeholder="Enter cancellation reason (required)..."
            rows={2}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-800 dark:text-slate-100 resize-none focus:outline-none focus:ring-2 focus:ring-danger/20 focus:border-danger mb-3"
          />
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={() => { setCancelDialogOpen(false); setCancelReason(''); }}>
              Go Back
            </Button>
            <Button
              variant="danger"
              fullWidth
              loading={actionLoading}
              disabled={!cancelReason.trim()}
              onClick={handleCancel}
            >
              Confirm Cancel
            </Button>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      {!cancelDialogOpen && (
        <div className="flex gap-3">
          {canCancel && (
            <Button
              variant="outline"
              fullWidth
              onClick={() => setCancelDialogOpen(true)}
              disabled={actionLoading}
              icon={<XCircle className="h-4 w-4" />}
            >
              Cancel Order
            </Button>
          )}
          {canAdvance && (
            <Button
              fullWidth
              loading={actionLoading}
              onClick={handleAdvanceStatus}
              icon={<Check className="h-4 w-4" />}
            >
              {nextLabel}
            </Button>
          )}
          {(isCompleted || isCancelled) && (
            <Button variant="outline" fullWidth onClick={() => navigate('/orders')}>
              Back to Orders
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderDetail;
