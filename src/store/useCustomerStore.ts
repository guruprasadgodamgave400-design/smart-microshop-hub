import { create } from 'zustand';
import { db, type Customer, type CustomerCredit } from '../lib/db';
import { syncEngine } from '../lib/sync';

interface CustomerState {
  customers: Customer[];
  selectedCustomer: Customer | null;
  isLoading: boolean;
  error: string | null;

  loadCustomers: (storeId: string) => Promise<void>;
  addCustomer: (customerData: Omit<Customer, 'id' | 'storeId' | 'outstandingAmount' | 'totalSpent' | 'totalOrders' | 'loyaltyPoints' | 'loyaltyTier' | 'createdAt' | 'updatedAt'>, storeId: string) => Promise<string>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  recordCreditTransaction: (customerId: string, storeId: string, type: 'credit' | 'payment', amount: number, paymentMethod?: 'cash' | 'upi' | 'bank_transfer', notes?: string, invoiceId?: string) => Promise<void>;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  customers: [],
  selectedCustomer: null,
  isLoading: false,
  error: null,

  loadCustomers: async (storeId: string) => {
    set({ isLoading: true });
    try {
      const list = await db.customers
        .where('storeId')
        .equals(storeId)
        .toArray();
      const activeList = list.filter(c => !c._isDeleted);
      set({ customers: activeList, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  addCustomer: async (customerData, storeId) => {
    set({ isLoading: true });
    const customerId = `cust_${Math.random().toString(36).substring(2, 10)}`;
    const now = new Date().toISOString();

    const newCustomer: Customer = {
      ...customerData,
      id: customerId,
      storeId,
      outstandingAmount: 0,
      totalSpent: 0,
      totalOrders: 0,
      loyaltyPoints: 0,
      loyaltyTier: 'bronze',
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
      _lastModified: Date.now()
    };

    try {
      await db.customers.add(newCustomer);
      await syncEngine.enqueue('customers', 'insert', customerId, newCustomer);
      
      const list = get().customers;
      set({ customers: [...list, newCustomer], isLoading: false });
      return customerId;
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  updateCustomer: async (id, updates) => {
    set({ isLoading: true });
    try {
      const customer = await db.customers.get(id);
      if (!customer) throw new Error('Customer not found');

      const updatedCustomer = {
        ...customer,
        ...updates,
        updatedAt: new Date().toISOString(),
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.customers.put(updatedCustomer);
      await syncEngine.enqueue('customers', 'update', id, updatedCustomer);

      const list = get().customers.map(c => c.id === id ? updatedCustomer : c);
      set({ customers: list, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  deleteCustomer: async (id) => {
    set({ isLoading: true });
    try {
      const customer = await db.customers.get(id);
      if (!customer) throw new Error('Customer not found');

      const softDeletedCustomer = {
        ...customer,
        _isDeleted: true,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.customers.put(softDeletedCustomer);
      await syncEngine.enqueue('customers', 'delete', id, softDeletedCustomer);

      const list = get().customers.filter(c => c.id !== id);
      set({ customers: list, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  recordCreditTransaction: async (customerId, storeId, type, amount, paymentMethod, notes, invoiceId) => {
    try {
      const customer = await db.customers.get(customerId);
      if (!customer) throw new Error('Customer not found');

      const now = new Date().toISOString();
      const changeAmount = type === 'credit' ? amount : -amount;
      const updatedOutstanding = customer.outstandingAmount + changeAmount;
      
      // Credit score heuristic calculation
      let newCreditScore = customer.creditScore;
      if (updatedOutstanding > customer.creditLimit) {
        newCreditScore = 'C';
      } else if (updatedOutstanding > customer.creditLimit * 0.8) {
        newCreditScore = 'B';
      } else {
        newCreditScore = 'A';
      }

      const updatedCustomer = {
        ...customer,
        outstandingAmount: updatedOutstanding,
        creditScore: newCreditScore,
        updatedAt: now,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.customers.put(updatedCustomer);
      await syncEngine.enqueue('customers', 'update', customerId, updatedCustomer);

      // Create credit transaction entry
      const creditId = `cred_${Math.random().toString(36).substring(2, 10)}`;
      const newCredit: CustomerCredit = {
        id: creditId,
        storeId,
        customerId,
        type,
        amount,
        balanceAfter: updatedOutstanding,
        paymentMethod,
        invoiceId,
        notes,
        createdBy: localStorage.getItem('auth_user_id') || 'system',
        createdAt: now,
        _syncStatus: 'pending',
        _lastModified: Date.now()
      };

      await db.customerCredits.add(newCredit);
      await syncEngine.enqueue('customerCredits', 'insert', creditId, newCredit);

      // Create cash book entry if it's a payment or a cash expense
      if (type === 'payment' && paymentMethod) {
        const cashId = `cash_${Math.random().toString(36).substring(2, 10)}`;
        const cashEntry = {
          id: cashId,
          storeId,
          type: 'income' as const,
          category: 'Customer Payment',
          amount,
          description: `Credit payment from ${customer.name}`,
          paymentMethod: paymentMethod === 'bank_transfer' ? ('bank_transfer' as const) : paymentMethod,
          referenceType: 'manual' as const,
          referenceId: creditId,
          entryDate: now.substring(0, 10),
          createdBy: localStorage.getItem('auth_user_id') || 'system',
          createdAt: now,
          _syncStatus: 'pending' as const,
          _lastModified: Date.now()
        };
        await db.cashBook.add(cashEntry);
        await syncEngine.enqueue('cashBook', 'insert', cashId, cashEntry);
      }

      // Update state
      const list = get().customers.map(c => c.id === customerId ? updatedCustomer : c);
      set({ customers: list });
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  }
}));
