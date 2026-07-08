import { create } from 'zustand';
import { db, type AppSettings } from '../lib/db';
import { useAppStore } from './useAppStore';

interface TaxConfig {
  gstEnabled: boolean;
  gstin?: string;
  inclusive: boolean;
}

interface PrinterConfig {
  width: '58mm' | '80mm';
  connection: 'bluetooth' | 'usb' | 'network';
  address?: string;
}

interface SettingsState {
  language: string;
  theme: 'light' | 'dark' | 'system';
  currency: string;
  taxConfig: TaxConfig;
  printerConfig: PrinterConfig;
  notificationPrefs: {
    lowStock: boolean;
    expiryAlerts: boolean;
    creditReminders: boolean;
  };
  isLoading: boolean;

  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setLanguage: (lang: string) => void;
  loadSettings: (storeId: string) => Promise<void>;
  updateSetting: (storeId: string, key: string, value: any) => Promise<void>;
  backupData: () => Promise<string>;
  restoreData: (jsonData: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  language: 'en',
  theme: 'light',
  currency: 'INR',
  taxConfig: { gstEnabled: true, inclusive: true },
  printerConfig: { width: '80mm', connection: 'bluetooth' },
  notificationPrefs: { lowStock: true, expiryAlerts: true, creditReminders: true },
  isLoading: false,

  setTheme: (theme) => {
    set({ theme });
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  setLanguage: (language) => {
    set({ language });
    useAppStore.getState().setLanguage(language);
  },

  loadSettings: async (storeId: string) => {
    set({ isLoading: true });
    try {
      const records = await db.settings
        .where('storeId')
        .equals(storeId)
        .toArray();
      
      const updates: any = {};
      records.forEach(r => {
        updates[r.key] = r.value;
      });

      set({
        language: updates.language || 'en',
        currency: updates.currency || 'INR',
        taxConfig: updates.taxConfig || { gstEnabled: true, inclusive: true },
        printerConfig: updates.printerConfig || { width: '80mm', connection: 'bluetooth' },
        notificationPrefs: updates.notificationPrefs || { lowStock: true, expiryAlerts: true, creditReminders: true },
        isLoading: false
      });

      if (updates.language) {
        useAppStore.getState().setLanguage(updates.language);
      }
    } catch (err) {
      set({ isLoading: false });
      console.error('Failed to load settings:', err);
    }
  },

  updateSetting: async (storeId, key, value) => {
    try {
      const recordId = `set_${key}_${storeId}`;
      const record: AppSettings = {
        id: recordId,
        storeId,
        key,
        value,
        updatedAt: new Date().toISOString()
      };
      
      await db.settings.put(record);
      set({ [key]: value } as any);

      if (key === 'language') {
        useAppStore.getState().setLanguage(value);
      }
    } catch (err) {
      console.error(`Failed to update setting ${key}:`, err);
    }
  },

  backupData: async () => {
    const backup: any = {};
    const tables = [
      'users', 'stores', 'products', 'categories', 'inventoryTransactions',
      'customers', 'customerCredits', 'orders', 'orderItems', 'invoices',
      'payments', 'vendors', 'vendorPayments', 'cashBook', 'expenses', 'settings'
    ];

    for (const tableName of tables) {
      const table = (db as any)[tableName];
      if (table) {
        backup[tableName] = await table.toArray();
      }
    }
    return JSON.stringify(backup, null, 2);
  },

  restoreData: async (jsonData) => {
    set({ isLoading: true });
    try {
      const backup = JSON.parse(jsonData);
      const tables = [
        db.users, db.stores, db.products, db.categories, db.inventoryTransactions,
        db.customers, db.customerCredits, db.orders, db.orderItems, db.invoices,
        db.payments, db.vendors, db.vendorPayments, db.cashBook, db.expenses, db.settings
      ];
      
      await db.transaction('rw', tables, async () => {
        for (const [tableName, records] of Object.entries(backup)) {
          const table = (db as any)[tableName];
          if (table && Array.isArray(records)) {
            await table.clear();
            for (const record of records) {
              await table.put(record);
            }
          }
        }
      });
      set({ isLoading: false });
    } catch (err: any) {
      set({ isLoading: false });
      throw new Error(`Data restoration failed: ${err.message}`);
    }
  }
}));
