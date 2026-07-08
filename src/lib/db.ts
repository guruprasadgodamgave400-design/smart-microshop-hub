import Dexie, { type Table } from 'dexie';

// --- Interfaces mirroring PostgreSQL and offline sync metadata ---

export interface User {
  id: string;
  phone: string;
  name: string;
  email?: string;
  preferredLanguage: string;
  isActive: boolean;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Store {
  id: string;
  userId: string;
  name: string;
  ownerName?: string;
  phone: string;
  email?: string;
  gstNumber?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  businessCategory: string;
  logoUrl?: string;
  currency: string;
  taxInclusive: boolean;
  onboardingComplete: boolean;
  subscriptionTier: string;
  createdAt: string;
}

export interface Product {
  id: string;
  storeId: string;
  categoryId?: string;
  vendorId?: string;
  name: string;
  description?: string;
  barcode?: string;
  sku?: string;
  unit: string;
  purchasePrice: number;
  sellingPrice: number;
  mrp?: number;
  gstRate: number;
  hsnCode?: string;
  currentStock: number;
  minStock: number;
  maxStock?: number;
  expiryDate?: string;
  batchNumber?: string;
  lotNumber?: string;
  images: string[];
  tags: string[];
  isActive: boolean;
  lastSoldAt?: string;
  createdAt: string;
  updatedAt: string;
  
  // Sync metadata
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
  _serverVersion?: number;
  _isDeleted?: boolean;
}

export interface Category {
  id: string;
  storeId: string;
  name: string;
  icon?: string;
  color?: string;
  parentId?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface InventoryTransaction {
  id: string;
  storeId: string;
  productId: string;
  type: 'sale' | 'purchase' | 'return' | 'adjustment' | 'waste';
  quantity: number;
  unitPrice: number;
  referenceType?: 'order' | 'invoice' | 'manual';
  referenceId?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface Customer {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  avatarUrl?: string;
  creditLimit: number;
  outstandingAmount: number;
  totalSpent: number;
  totalOrders: number;
  creditScore: 'A' | 'B' | 'C' | 'D';
  loyaltyPoints: number;
  loyaltyTier: 'bronze' | 'silver' | 'gold';
  groupTags: string[];
  notes?: string;
  lastTransactionAt?: string;
  createdAt: string;
  updatedAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
  _serverVersion?: number;
  _isDeleted?: boolean;
}

export interface CustomerCredit {
  id: string;
  storeId: string;
  customerId: string;
  type: 'credit' | 'payment';
  amount: number;
  balanceAfter: number;
  paymentMethod?: 'cash' | 'upi' | 'bank_transfer';
  invoiceId?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface Order {
  id: string;
  storeId: string;
  customerId?: string;
  orderNumber: string;
  channel: 'walkin' | 'whatsapp' | 'sms' | 'qr' | 'online';
  status: 'pending' | 'accepted' | 'packed' | 'delivered' | 'completed' | 'cancelled';
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'credit' | 'upi' | 'mixed';
  paymentStatus: 'pending' | 'paid' | 'partial' | 'refunded';
  notes?: string;
  scheduledAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
  _serverVersion?: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  taxPercent: number;
  total: number;
  returnedQty: number;
}

export interface Invoice {
  id: string;
  storeId: string;
  orderId?: string;
  customerId?: string;
  invoiceNumber: string;
  type: 'sale' | 'return' | 'credit_note';
  subtotal: number;
  discountAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'credit' | 'upi' | 'mixed';
  paymentStatus: 'paid' | 'partial' | 'unpaid';
  notes?: string;
  receiptUrl?: string;
  originalInvoiceId?: string;
  createdBy: string;
  createdAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface Payment {
  id: string;
  storeId: string;
  invoiceId: string;
  amount: number;
  method: 'cash' | 'upi' | 'card' | 'bank_transfer';
  referenceNumber?: string;
  receivedAt: string;
  createdBy: string;
}

export interface Vendor {
  id: string;
  storeId: string;
  name: string;
  contactPerson?: string;
  phone: string;
  email?: string;
  gstNumber?: string;
  address?: string;
  paymentTerms?: string;
  deliverySchedule?: string[];
  outstandingAmount: number;
  totalPurchased: number;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface VendorPayment {
  id: string;
  storeId: string;
  vendorId: string;
  amount: number;
  method: 'cash' | 'upi' | 'bank' | 'cheque';
  referenceNumber?: string;
  invoiceReference?: string;
  notes?: string;
  paidAt: string;
  createdBy: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface CashBookEntry {
  id: string;
  storeId: string;
  type: 'income' | 'expense' | 'withdrawal' | 'deposit';
  category: string;
  amount: number;
  description?: string;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'card';
  referenceType?: 'invoice' | 'order' | 'manual';
  referenceId?: string;
  receiptImageUrl?: string;
  entryDate: string;
  createdBy: string;
  createdAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface Expense {
  id: string;
  storeId: string;
  cashBookId: string;
  category: string;
  amount: number;
  description?: string;
  isRecurring: boolean;
  recurrencePattern?: 'daily' | 'weekly' | 'monthly';
  receiptUrl?: string;
  expenseDate: string;
  createdAt: string;
  
  _syncStatus?: 'synced' | 'pending' | 'conflict';
  _lastModified?: number;
}

export interface OCRResult {
  id: string;
  storeId: string;
  vendorId?: string;
  imageUrl: string;
  status: 'processing' | 'review' | 'confirmed' | 'failed';
  extractedData: any;
  confidenceScores: any;
  vendorName?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  gstNumber?: string;
  totalAmount?: number;
  lineItems?: any[];
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  
  _syncStatus?: 'synced' | 'pending';
}

export interface AppNotification {
  id: string;
  storeId: string;
  userId: string;
  type: 'low_stock' | 'credit_due' | 'vendor_due' | 'expiry' | 'order' | 'sync' | 'system';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  storeId: string;
  userId: string;
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  metadata?: any;
  ipAddress?: string;
  createdAt: string;
}

export interface AppSettings {
  id: string;
  storeId: string;
  key: string;
  value: any;
  updatedAt: string;
}

export interface SyncQueueItem {
  id?: number;
  table: string;
  action: 'insert' | 'update' | 'delete';
  localId: string;
  data: any;
  timestamp: number;
  status: 'pending' | 'syncing' | 'failed';
  attempts: number;
  error?: string;
}

export interface SyncConflict {
  id?: number;
  table: string;
  localId: string;
  localData: any;
  serverData: any;
  resolved: boolean;
  createdAt: number;
}

// --- Dexie Database Class ---

export class SmartMicroshopDatabase extends Dexie {
  users!: Table<User, string>;
  stores!: Table<Store, string>;
  products!: Table<Product, string>;
  categories!: Table<Category, string>;
  inventoryTransactions!: Table<InventoryTransaction, string>;
  customers!: Table<Customer, string>;
  customerCredits!: Table<CustomerCredit, string>;
  orders!: Table<Order, string>;
  orderItems!: Table<OrderItem, string>;
  invoices!: Table<Invoice, string>;
  payments!: Table<Payment, string>;
  vendors!: Table<Vendor, string>;
  vendorPayments!: Table<VendorPayment, string>;
  cashBook!: Table<CashBookEntry, string>;
  expenses!: Table<Expense, string>;
  ocrResults!: Table<OCRResult, string>;
  notifications!: Table<AppNotification, string>;
  activityLogs!: Table<ActivityLog, string>;
  settings!: Table<AppSettings, string>;
  
  // Offline sync tables
  syncQueue!: Table<SyncQueueItem, number>;
  syncConflicts!: Table<SyncConflict, number>;

  constructor() {
    super('SmartMicroshopDB');
    
    this.version(1).stores({
      users: 'id, phone, name',
      stores: 'id, userId, name',
      products: 'id, storeId, categoryId, vendorId, barcode, sku, expiryDate, name, currentStock, _syncStatus',
      categories: 'id, storeId, parentId',
      inventoryTransactions: 'id, storeId, productId, type, createdAt',
      customers: 'id, storeId, phone, name, outstandingAmount, _syncStatus',
      customerCredits: 'id, storeId, customerId, type, createdAt',
      orders: 'id, storeId, customerId, status, createdAt',
      orderItems: 'id, orderId, productId',
      invoices: 'id, storeId, customerId, invoiceNumber, type, createdAt',
      payments: 'id, storeId, invoiceId',
      vendors: 'id, storeId, phone, name',
      vendorPayments: 'id, storeId, vendorId, paidAt',
      cashBook: 'id, storeId, type, entryDate, category',
      expenses: 'id, storeId, category, expenseDate',
      ocrResults: 'id, storeId, status',
      notifications: 'id, storeId, userId, type, isRead, createdAt',
      activityLogs: 'id, storeId, userId, action, createdAt',
      settings: 'id, storeId, key',
      syncQueue: '++id, table, action, localId, status, timestamp',
      syncConflicts: '++id, table, localId, resolved'
    });
  }
}

export const db = new SmartMicroshopDatabase();
