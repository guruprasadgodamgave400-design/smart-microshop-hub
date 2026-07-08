import { create } from 'zustand';
import { db, type Product, type Category } from '../lib/db';
import { syncEngine } from '../lib/sync';

interface InventoryState {
  products: Product[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;

  loadProducts: (storeId: string) => Promise<void>;
  loadCategories: (storeId: string) => Promise<void>;
  addProduct: (product: Omit<Product, 'id' | 'storeId' | 'currentStock' | 'createdAt' | 'updatedAt'>, storeId: string, initialStock?: number) => Promise<string>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  addCategory: (name: string, storeId: string, parentId?: string, icon?: string, color?: string) => Promise<string>;
  adjustStock: (productId: string, quantity: number, type: 'adjustment' | 'purchase' | 'sale' | 'waste', notes?: string) => Promise<void>;
}

export const useInventoryStore = create<InventoryState>((set, get) => ({
  products: [],
  categories: [],
  isLoading: false,
  error: null,

  loadProducts: async (storeId: string) => {
    set({ isLoading: true });
    try {
      const products = await db.products
        .where('storeId')
        .equals(storeId)
        .toArray();
      // Filter out soft deleted
      const activeProducts = products.filter(p => !p._isDeleted);
      set({ products: activeProducts, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  loadCategories: async (storeId: string) => {
    try {
      const categories = await db.categories
        .where('storeId')
        .equals(storeId)
        .toArray();
      set({ categories });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  addProduct: async (productData, storeId, initialStock = 0) => {
    set({ isLoading: true });
    const productId = `prod_${Math.random().toString(36).substring(2, 10)}`;
    const now = new Date().toISOString();
    
    const newProduct: Product = {
      ...productData,
      id: productId,
      storeId,
      currentStock: initialStock,
      isActive: true,
      images: productData.images || [],
      tags: productData.tags || [],
      createdAt: now,
      updatedAt: now,
      _syncStatus: 'pending',
      _lastModified: Date.now()
    };

    try {
      await db.products.add(newProduct);
      
      // If there is initial stock, create a transaction record
      if (initialStock > 0) {
        const transactionId = `txn_${Math.random().toString(36).substring(2, 10)}`;
        const tx = {
          id: transactionId,
          storeId,
          productId,
          type: 'adjustment' as const,
          quantity: initialStock,
          unitPrice: productData.purchasePrice,
          notes: 'Initial stock setup',
          createdBy: localStorage.getItem('auth_user_id') || 'system',
          createdAt: now,
          _syncStatus: 'pending' as const,
          _lastModified: Date.now()
        };
        await db.inventoryTransactions.add(tx);
        await syncEngine.enqueue('inventoryTransactions', 'insert', transactionId, tx);
      }

      await syncEngine.enqueue('products', 'insert', productId, newProduct);
      
      // Reload products list in state
      const currentProducts = get().products;
      set({ products: [...currentProducts, newProduct], isLoading: false });
      return productId;
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  updateProduct: async (id, updates) => {
    set({ isLoading: true });
    try {
      const product = await db.products.get(id);
      if (!product) throw new Error('Product not found');

      const updatedProduct = {
        ...product,
        ...updates,
        updatedAt: new Date().toISOString(),
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.products.put(updatedProduct);
      await syncEngine.enqueue('products', 'update', id, updatedProduct);

      // Update state
      const updatedProducts = get().products.map(p => p.id === id ? updatedProduct : p);
      set({ products: updatedProducts, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  deleteProduct: async (id) => {
    set({ isLoading: true });
    try {
      const product = await db.products.get(id);
      if (!product) throw new Error('Product not found');

      // Soft delete for offline sync
      const softDeletedProduct = {
        ...product,
        _isDeleted: true,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.products.put(softDeletedProduct);
      await syncEngine.enqueue('products', 'delete', id, softDeletedProduct);

      // Update state
      const remainingProducts = get().products.filter(p => p.id !== id);
      set({ products: remainingProducts, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
      throw err;
    }
  },

  addCategory: async (name, storeId, parentId, icon, color) => {
    const categoryId = `cat_${Math.random().toString(36).substring(2, 10)}`;
    const newCategory: Category = {
      id: categoryId,
      storeId,
      name,
      parentId,
      icon: icon || 'Folder',
      color: color || '#64748b',
      sortOrder: get().categories.length,
      isActive: true,
      createdAt: new Date().toISOString()
    };

    try {
      await db.categories.add(newCategory);
      await syncEngine.enqueue('categories', 'insert', categoryId, newCategory);
      
      const currentCategories = get().categories;
      set({ categories: [...currentCategories, newCategory] });
      return categoryId;
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  },

  adjustStock: async (productId, quantity, type, notes) => {
    try {
      const product = await db.products.get(productId);
      if (!product) throw new Error('Product not found');

      const now = new Date().toISOString();
      const updatedStock = product.currentStock + quantity;
      
      const updatedProduct = {
        ...product,
        currentStock: updatedStock,
        updatedAt: now,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };

      await db.products.put(updatedProduct);
      await syncEngine.enqueue('products', 'update', productId, updatedProduct);

      const transactionId = `txn_${Math.random().toString(36).substring(2, 10)}`;
      const tx = {
        id: transactionId,
        storeId: product.storeId,
        productId,
        type,
        quantity,
        unitPrice: type === 'purchase' ? product.purchasePrice : product.sellingPrice,
        notes,
        createdBy: localStorage.getItem('auth_user_id') || 'system',
        createdAt: now,
        _syncStatus: 'pending' as const,
        _lastModified: Date.now()
      };
      await db.inventoryTransactions.add(tx);
      await syncEngine.enqueue('inventoryTransactions', 'insert', transactionId, tx);

      // Update state
      const updatedProducts = get().products.map(p => p.id === productId ? updatedProduct : p);
      set({ products: updatedProducts });
    } catch (err: any) {
      set({ error: err.message });
      throw err;
    }
  }
}));
