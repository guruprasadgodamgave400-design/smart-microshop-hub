import { create } from 'zustand';
import { db, type Order, type OrderItem, type Invoice, type CashBookEntry } from '../lib/db';
import { syncEngine } from '../lib/sync';

interface OrderState {
  orders: Order[];
  isLoading: boolean;
  error: string | null;

  loadOrders: (storeId: string) => Promise<void>;
  createOrder: (orderData: Omit<Order, 'id' | 'storeId' | 'orderNumber' | 'status' | 'createdAt' | 'updatedAt' | 'createdBy'>, items: Omit<OrderItem, 'id' | 'orderId'>[], storeId: string) => Promise<string>;
  updateOrderStatus: (orderId: string, status: Order['status'], notes?: string) => Promise<void>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  orders: [],
  isLoading: false,
  error: null,

  loadOrders: async (storeId: string) => {
    set({ isLoading: true });
    try {
      const list = await db.orders
        .where('storeId')
        .equals(storeId)
        .toArray();
      set({ orders: list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  createOrder: async (orderData, items, storeId) => {
    set({ isLoading: true });
    const orderId = `ord_${Math.random().toString(36).substring(2, 10)}`;
    const now = new Date().toISOString();
    const orderNumber = `ORD-${Date.now().toString().substring(6)}`;

    const newOrder: Order = {
      ...orderData,
      id: orderId,
      storeId,
      orderNumber,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
      createdBy: localStorage.getItem('auth_user_id') || 'system',
      _syncStatus: 'pending',
      _lastModified: Date.now()
    };

    try {
      // Add Order
      await db.orders.add(newOrder);
      await syncEngine.enqueue('orders', 'insert', orderId, newOrder);

      // Add Items
      for (const item of items) {
        const itemId = `item_${Math.random().toString(36).substring(2, 10)}`;
        const newItem: OrderItem = {
          ...item,
          id: itemId,
          orderId
        };
        await db.orderItems.add(newItem);
        
        // Reserve stock
        const product = await db.products.get(item.productId);
        if (product) {
          const updatedStock = product.currentStock - item.quantity;
          await db.products.update(item.productId, { currentStock: updatedStock });
          
          // Log inventory transaction
          const txnId = `txn_${Math.random().toString(36).substring(2, 10)}`;
          const tx = {
            id: txnId,
            storeId,
            productId: item.productId,
            type: 'sale' as const,
            quantity: -item.quantity,
            unitPrice: item.unitPrice,
            referenceType: 'order' as const,
            referenceId: orderId,
            notes: `Reserved for ${orderNumber}`,
            createdBy: localStorage.getItem('auth_user_id') || 'system',
            createdAt: now,
            _syncStatus: 'pending' as const,
            _lastModified: Date.now()
          };
          await db.inventoryTransactions.add(tx);
          await syncEngine.enqueue('inventoryTransactions', 'insert', txnId, tx);
        }
      }

      // If order is completed or direct sale
      if (orderData.paymentStatus === 'paid' || orderData.paymentMethod === 'cash' || orderData.paymentMethod === 'upi') {
        const invoiceId = `inv_${Math.random().toString(36).substring(2, 10)}`;
        const invoiceNumber = `INV-${Date.now().toString().substring(6)}`;
        
        const invoice: Invoice = {
          id: invoiceId,
          storeId,
          orderId,
          customerId: orderData.customerId,
          invoiceNumber,
          type: 'sale',
          subtotal: orderData.subtotal,
          discountAmount: orderData.discountAmount,
          cgstAmount: orderData.taxAmount / 2,
          sgstAmount: orderData.taxAmount / 2,
          igstAmount: 0,
          totalAmount: orderData.totalAmount,
          paymentMethod: orderData.paymentMethod,
          paymentStatus: 'paid',
          createdBy: localStorage.getItem('auth_user_id') || 'system',
          createdAt: now,
          _syncStatus: 'pending',
          _lastModified: Date.now()
        };
        await db.invoices.add(invoice);
        await syncEngine.enqueue('invoices', 'insert', invoiceId, invoice);

        // Record customer stats
        if (orderData.customerId) {
          const customer = await db.customers.get(orderData.customerId);
          if (customer) {
            await db.customers.update(orderData.customerId, {
              totalSpent: customer.totalSpent + orderData.totalAmount,
              totalOrders: customer.totalOrders + 1,
              lastTransactionAt: now
            });
          }
        }

        // Record cash book entry
        const cashId = `cash_${Math.random().toString(36).substring(2, 10)}`;
        const pm: CashBookEntry['paymentMethod'] = orderData.paymentMethod === 'upi' ? 'upi' : 'cash';
        const cashEntry: CashBookEntry = {
          id: cashId,
          storeId,
          type: 'income',
          category: 'Sales Revenue',
          amount: orderData.totalAmount,
          description: `Sale ${invoiceNumber}`,
          paymentMethod: pm,
          referenceType: 'invoice',
          referenceId: invoiceId,
          entryDate: now.substring(0, 10),
          createdBy: localStorage.getItem('auth_user_id') || 'system',
          createdAt: now,
          _syncStatus: 'pending',
          _lastModified: Date.now()
        };
        await db.cashBook.add(cashEntry);
        await syncEngine.enqueue('cashBook', 'insert', cashId, cashEntry);
      }

      const list = get().orders;
      set({ orders: [newOrder, ...list], isLoading: false });
      return orderId;
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  updateOrderStatus: async (orderId, status) => {
    set({ isLoading: true });
    try {
      const order = await db.orders.get(orderId);
      if (!order) throw new Error('Order not found');

      const now = new Date().toISOString();
      const updatedOrder = {
        ...order,
        status,
        updatedAt: now,
        completedAt: status === 'completed' ? now : order.completedAt,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.orders.put(updatedOrder);
      await syncEngine.enqueue('orders', 'update', orderId, updatedOrder);

      const list = get().orders.map(o => o.id === orderId ? updatedOrder : o);
      set({ orders: list, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  cancelOrder: async (orderId, reason) => {
    set({ isLoading: true });
    try {
      const order = await db.orders.get(orderId);
      if (!order) throw new Error('Order not found');

      const now = new Date().toISOString();
      const updatedOrder = {
        ...order,
        status: 'cancelled' as const,
        cancelledAt: now,
        cancellationReason: reason,
        updatedAt: now,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.orders.put(updatedOrder);
      await syncEngine.enqueue('orders', 'update', orderId, updatedOrder);

      // Release reserved stock
      const items = await db.orderItems.where('orderId').equals(orderId).toArray();
      for (const item of items) {
        const product = await db.products.get(item.productId);
        if (product) {
          const restoredStock = product.currentStock + item.quantity;
          await db.products.update(item.productId, { currentStock: restoredStock });

          const txnId = `txn_${Math.random().toString(36).substring(2, 10)}`;
          const tx = {
            id: txnId,
            storeId: order.storeId,
            productId: item.productId,
            type: 'adjustment' as const,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            notes: `Cancelled order ${order.orderNumber} stock release`,
            createdBy: localStorage.getItem('auth_user_id') || 'system',
            createdAt: now,
            _syncStatus: 'pending' as const,
            _lastModified: Date.now()
          };
          await db.inventoryTransactions.add(tx);
          await syncEngine.enqueue('inventoryTransactions', 'insert', txnId, tx);
        }
      }

      const list = get().orders.map(o => o.id === orderId ? updatedOrder : o);
      set({ orders: list, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  }
}));
